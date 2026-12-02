import "dotenv/config";

import Razorpay from "razorpay";
import crypto from "crypto";

import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

// RAZORPAY CONFIGURATION
if (
  !process.env.RAZORPAY_KEY_ID ||
  !process.env.RAZORPAY_KEY_SECRET
) {
  throw new Error("Razorpay credentials missing. Check server/.env");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});


// ======================================
// VALIDATE ORDER DATA
// ======================================

const validateOrderData = async (orderData, user) => {
  const { customer, products, deliveryDate } = orderData || {};

  if (
    !customer?.name ||
    !customer?.phone ||
    !customer?.address ||
    !customer?.city ||
    !customer?.pincode ||
    !Array.isArray(products) ||
    products.length === 0 ||
    !deliveryDate
  ) {
    throw new Error("Please provide all required order details.");
  }

  if (!/^[0-9]{10}$/.test(String(customer.phone))) {
    throw new Error("Please enter a valid 10-digit phone number.");
  }

  if (!/^[0-9]{6}$/.test(String(customer.pincode))) {
    throw new Error("Please enter a valid 6-digit PIN code.");
  }

  const parsedDeliveryDate = new Date(deliveryDate);

  if (
    Number.isNaN(parsedDeliveryDate.getTime()) ||
    parsedDeliveryDate < new Date(new Date().setHours(0, 0, 0, 0))
  ) {
    throw new Error("Please select a valid delivery date.");
  }

  const userRecord = await User.findById(user.id);

  if (!userRecord) {
    throw new Error("User not found. Please login again.");
  }

  const verifiedProducts = [];

  let totalRent = 0;
  let totalDeposit = 0;

  for (const item of products) {
    const productId = String(item.productId || "");
    const tenure = Number(item.tenure);

    if (
      !mongoose.isValidObjectId(productId) ||
      !Number.isInteger(tenure) ||
      tenure < 1 ||
      tenure > 24
    ) {
      throw new Error("Invalid product or rental tenure.");
    }

    const dbProduct = await Product.findById(productId);

    if (!dbProduct) {
      throw new Error("A selected product no longer exists.");
    }

    if (tenure < Number(dbProduct.minimumTenure || 1)) {
      throw new Error(
        `Minimum rental tenure for ${dbProduct.name} is ${dbProduct.minimumTenure} months.`
      );
    }

    if (
      !dbProduct.isAvailable ||
      Number(dbProduct.availableQuantity) < 1
    ) {
      throw new Error(`${dbProduct.name} is currently unavailable.`);
    }

    const price = Number(dbProduct.monthlyRent);
    const deposit = Number(dbProduct.securityDeposit || 0);

    totalRent += price * tenure;
    totalDeposit += deposit;

    verifiedProducts.push({
      productId: String(dbProduct._id),
      name: dbProduct.name,
      category: dbProduct.category,
      image: dbProduct.image || "",
      price,
      deposit,
      tenure,
      rentalStartDate: null,
      rentalEndDate: null,
      returnStatus: "Not Requested",
      depositRefundStatus: "Pending",
      depositRefundAmount: 0
    });
  }

  return {
    customer: {
      name: customer.name.trim(),
      email: userRecord.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      pincode: customer.pincode
    },

    products: verifiedProducts,
    deliveryDate: parsedDeliveryDate,
    totalRent,
    totalDeposit,
    totalAmount: totalRent + totalDeposit
  };
};


// ======================================
// RESERVE INVENTORY AFTER PAYMENT
// ======================================

const reserveInventory = async (products) => {
  const reservedIds = [];

  try {
    for (const item of products) {
      const product = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isAvailable: true,
          availableQuantity: { $gte: 1 }
        },
        {
          $inc: { availableQuantity: -1 }
        },
        {
          new: true
        }
      );

      if (!product) {
        throw new Error(
          `${item.name} is no longer available.`
        );
      }

      reservedIds.push(item.productId);

      if (product.availableQuantity === 0) {
        product.isAvailable = false;
        await product.save();
      }
    }

    return reservedIds;

  } catch (error) {
    await restoreInventory(reservedIds);
    throw error;
  }
};


// ======================================
// RESTORE INVENTORY
// ======================================

const restoreInventory = async (productIds) => {
  for (const productId of productIds) {
    const product = await Product.findByIdAndUpdate(
      productId,
      {
        $inc: { availableQuantity: 1 }
      },
      {
        new: true
      }
    );

    if (product && product.availableQuantity > 0) {
      product.isAvailable = true;
      await product.save();
    }
  }
};


// ======================================
// CREATE RAZORPAY PAYMENT ORDER
// ======================================

export const createPaymentOrder = async (req, res) => {
  try {
    const { orderData } = req.body;

    if (!orderData) {
      return res.status(400).json({
        success: false,
        message: "Order details are required."
      });
    }

    const verifiedOrder = await validateOrderData(
      orderData,
      req.user
    );

    if (verifiedOrder.totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount."
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(verifiedOrder.totalAmount * 100),
      currency: "INR",
      receipt: `rentease_${Date.now()}`,
      notes: {
        userId: String(req.user.id)
      }
    });

    return res.status(200).json({
      success: true,
      message: "Payment order created successfully!",
      key: process.env.RAZORPAY_KEY_ID,
      order: razorpayOrder
    });

  } catch (error) {
    console.error("Create Payment Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create payment order."
    });
  }
};


// ======================================
// VERIFY PAYMENT AND CREATE RENTAL ORDER
// ======================================

export const verifyPayment = async (req, res) => {
  let reservedIds = [];

  let paymentCaptured = false;
  let paymentAmount = 0;

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !orderData
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are missing."
      });
    }

    // CHECK DUPLICATE PAYMENT
    // PREVENT DUPLICATE PAYMENT
const existingOrder = await Order.findOne({
  paymentId: razorpay_payment_id
});

if (existingOrder) {
  const userRecord = await User.findById(req.user.id);

  if (
    !userRecord ||
    existingOrder.customer.email.toLowerCase() !==
      userRecord.email.toLowerCase()
  ) {
    return res.status(403).json({
      success: false,
      message: "Payment does not belong to this user."
    });
  }

  return res.status(200).json({
    success: true,
    message: "Payment was already processed.",
    order: existingOrder
  });
}

    // VERIFY SIGNATURE
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const generated = Buffer.from(generatedSignature, "hex");

    if (
      received.length !== generated.length ||
      !crypto.timingSafeEqual(received, generated)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed."
      });
    }

    // FETCH RAZORPAY ORDER
    const razorpayOrder = await razorpay.orders.fetch(
      razorpay_order_id
    );

    if (
      String(razorpayOrder.notes?.userId) !==
      String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Payment order does not belong to this user."
      });
    }

    // FETCH ACTUAL PAYMENT
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not successfully captured."
      });
    }

    paymentCaptured = true;
    paymentAmount = Number(razorpayPayment.amount);

    // VERIFY ORDER DATA AGAINST DATABASE
    const verifiedOrder = await validateOrderData(
      orderData,
      req.user
    );

    const expectedAmount = Math.round(
      verifiedOrder.totalAmount * 100
    );

    if (
      Number(razorpayPayment.amount) !== expectedAmount ||
      Number(razorpayOrder.amount) !== expectedAmount ||
      razorpayPayment.currency !== "INR"
    ) {
      throw new Error("Payment amount does not match the order.");
    }

    // RESERVE INVENTORY
    reservedIds = await reserveInventory(
      verifiedOrder.products
    );

    // CREATE DATABASE ORDER
    const rentalOrder = await Order.create({
      ...verifiedOrder,
      payment: "Razorpay",
      paymentId: razorpay_payment_id,
      paymentOrderId: razorpay_order_id,
      status: "Order Placed"
    });

    return res.status(201).json({
      success: true,
      message: "Payment verified and rental order created successfully!",
      order: rentalOrder
    });

  } catch (error) {
    console.error("Payment Verification Error:", error);

    // RESTORE RESERVED INVENTORY
    if (reservedIds.length > 0) {
      try {
        await restoreInventory(reservedIds);
      } catch (restoreError) {
        console.error(
          "Inventory Restoration Error:",
          restoreError.message
        );
      }
    }

    // ATTEMPT REFUND IF PAYMENT WAS CAPTURED BUT ORDER FAILED
    if (paymentCaptured) {
      try {
        await razorpay.payments.refund(
          req.body.razorpay_payment_id,
          {
            amount: paymentAmount
          }
        );

        console.log("Automatic refund initiated successfully.");

      } catch (refundError) {
        console.error(
          "Automatic Refund Failed. Manual refund required:",
          refundError.message
        );
      }
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Payment verification failed."
    });
  }
};
