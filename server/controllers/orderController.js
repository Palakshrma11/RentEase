import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

// HELPER: Calculate rental end date
const calculateEndDate = (startDate, months) => {
  const endDate = new Date(startDate);
  const originalDay = endDate.getDate();

  endDate.setDate(1);
  endDate.setMonth(endDate.getMonth() + Number(months));

  const lastDay = new Date(
    endDate.getFullYear(),
    endDate.getMonth() + 1,
    0
  ).getDate();

  endDate.setDate(Math.min(originalDay, lastDay));

  return endDate;
};


// HELPER: Restore reserved inventory
const restoreInventory = async (productIds) => {
  for (const productId of productIds) {
    await Product.findByIdAndUpdate(productId, {
      $inc: { availableQuantity: 1 },
      $set: { isAvailable: true }
    });
  }
};


// CREATE COD RENTAL ORDER
export const createOrder = async (req, res) => {
  const reservedProducts = [];

  try {
    const {
      customer,
      products,
      deliveryDate,
      payment
    } = req.body;

    if (
      !customer?.name ||
      !customer?.phone ||
      !customer?.address ||
      !customer?.city ||
      !customer?.pincode ||
      !Array.isArray(products) ||
      products.length === 0 ||
      !deliveryDate ||
      payment !== "Cash on Delivery"
    ) {
      return res.status(400).json({
        message: "Invalid or incomplete order details."
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found. Please login again."
      });
    }

    const parsedDeliveryDate = new Date(deliveryDate);

    if (
      Number.isNaN(parsedDeliveryDate.getTime()) ||
      parsedDeliveryDate < new Date(new Date().setHours(0, 0, 0, 0))
    ) {
      return res.status(400).json({
        message: "Please select a valid delivery date."
      });
    }

    let totalRent = 0;
    let totalDeposit = 0;

    const verifiedProducts = [];

    // VERIFY PRODUCTS AND RESERVE STOCK
    for (const item of products) {
      const productId = String(item.productId || "");
      const tenure = Number(item.tenure);

      if (
        !mongoose.isValidObjectId(productId) ||
        !Number.isInteger(tenure) ||
        tenure < 1
      ) {
        throw new Error("Invalid product or rental tenure.");
      }

      const dbProduct = await Product.findById(productId);

      if (!dbProduct) {
        throw new Error("A selected product no longer exists.");
      }

      if (tenure < Number(dbProduct.minimumTenure || 1)) {
        throw new Error(
          `${dbProduct.name} requires a minimum rental of ${dbProduct.minimumTenure} months.`
        );
      }

      // Atomically reserve one unit
      const reserved = await Product.findOneAndUpdate(
        {
          _id: productId,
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

      if (!reserved) {
        throw new Error(
          `${dbProduct.name} is currently out of stock.`
        );
      }

      reservedProducts.push(productId);

      // Calculate price using database values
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

    const totalAmount = totalRent + totalDeposit;

    // CREATE ORDER
    const order = await Order.create({
      customer: {
        name: customer.name.trim(),
        email: user.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        pincode: customer.pincode
      },

      products: verifiedProducts,
      deliveryDate: parsedDeliveryDate,
      payment: "Cash on Delivery",
      totalRent,
      totalDeposit,
      totalAmount,
      status: "Order Placed"
    });

    res.status(201).json({
      success: true,
      message: "Rental order placed successfully!",
      order
    });

  } catch (error) {
    // Restore inventory if order creation fails
    try {
      await restoreInventory(reservedProducts);
    } catch (restoreError) {
      console.error(
        "Inventory restoration error:",
        restoreError.message
      );
    }

    console.error("Create Order Error:", error);

    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// CUSTOMER: GET PERSONAL ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const orders = await Order.find({
      "customer.email": user.email
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Order Placed",
      "Confirmed",
      "Out for Delivery",
      "Delivered",
      "Rental Active",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status. Returns must be managed through the return management page."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({
        message: "Cancelled orders cannot be updated."
      });
    }

    if (status === "Cancelled") {
      return res.status(400).json({
        message: "Use the dedicated cancellation workflow to cancel an order and restore inventory."
      });
    }

    // START RENTAL
    if (status === "Rental Active") {
      const rentalStartDate = new Date();

      order.products.forEach((product) => {
        if (!product.rentalStartDate) {
          product.rentalStartDate = rentalStartDate;

          product.rentalEndDate = calculateEndDate(
            rentalStartDate,
            product.tenure || 1
          );
        }
      });
    }

    order.status = status;

    await order.save();

    res.status(200).json({
      message: "Order status updated successfully!",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CUSTOMER: REQUEST PRODUCT RETURN
export const requestReturn = async (req, res) => {
  try {
    const { orderId, productId } = req.params;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      "customer.email": user.email
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    const product = order.products.id(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found in this order."
      });
    }

    if (!product.rentalStartDate) {
      return res.status(400).json({
        message: "This rental has not started yet."
      });
    }

    if (product.returnStatus !== "Not Requested") {
      return res.status(400).json({
        message: "A return request already exists."
      });
    }

    product.returnStatus = "Requested";
    product.returnRequestedAt = new Date();

    await order.save();

    res.status(200).json({
      message: "Return request submitted successfully!",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: MANAGE PRODUCT RETURN AND REFUND
export const manageReturn = async (req, res) => {
  try {
    const { orderId, productId } = req.params;

    const {
      returnStatus,
      depositRefundStatus,
      depositRefundAmount
    } = req.body;

    const allowedReturnStatuses = [
      "Approved",
      "Rejected",
      "Returned"
    ];

    const allowedRefundStatuses = [
      "Pending",
      "Processing",
      "Refunded",
      "Partially Refunded",
      "Not Applicable"
    ];

    if (
      returnStatus &&
      !allowedReturnStatuses.includes(returnStatus)
    ) {
      return res.status(400).json({
        message: "Invalid return status."
      });
    }

    if (
      depositRefundStatus &&
      !allowedRefundStatuses.includes(depositRefundStatus)
    ) {
      return res.status(400).json({
        message: "Invalid refund status."
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    const product = order.products.id(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    // APPROVE RETURN
    if (returnStatus === "Approved") {
      if (product.returnStatus !== "Requested") {
        return res.status(400).json({
          message: "Only requested returns can be approved."
        });
      }

      product.returnStatus = "Approved";
    }

    // REJECT RETURN
    if (returnStatus === "Rejected") {
      if (product.returnStatus !== "Requested") {
        return res.status(400).json({
          message: "Only requested returns can be rejected."
        });
      }

      product.returnStatus = "Rejected";
    }

    // COMPLETE RETURN
    if (returnStatus === "Returned") {
      if (product.returnStatus !== "Approved") {
        return res.status(400).json({
          message: "Approve the return before marking it returned."
        });
      }

      const inventoryProduct = await Product.findById(
        product.productId
      );

      if (!inventoryProduct) {
        return res.status(404).json({
          message: "Product not found in inventory."
        });
      }

      // Update return status first
      product.returnStatus = "Returned";
      product.returnedAt = new Date();

      await order.save();

      // Restore one returned unit
      await Product.findByIdAndUpdate(product.productId, {
        $inc: { availableQuantity: 1 },
        $set: { isAvailable: true }
      });

      return res.status(200).json({
        message: "Product return completed successfully!",
        order
      });
    }

    // REFUND STATUS
    if (depositRefundStatus) {
      if (product.returnStatus !== "Returned") {
        return res.status(400).json({
          message: "Product must be returned before processing refund."
        });
      }

      product.depositRefundStatus = depositRefundStatus;
    }

    // REFUND AMOUNT
    if (depositRefundAmount !== undefined) {
      const amount = Number(depositRefundAmount);

      if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > Number(product.deposit || 0)
      ) {
        return res.status(400).json({
          message: "Invalid refund amount."
        });
      }

      product.depositRefundAmount = amount;
    }

    await order.save();

    res.status(200).json({
      message: "Return updated successfully!",
      order
    });

  } catch (error) {
    console.error("Manage Return Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: REPORTS AND ANALYTICS
export const getReports = async (req, res) => {
  try {
    const orders = await Order.find();

    const validOrders = orders.filter(
      (order) => order.status !== "Cancelled"
    );

    const totalRevenue = validOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0),
      0
    );

    const totalRent = validOrders.reduce(
      (sum, order) => sum + Number(order.totalRent || 0),
      0
    );

    const totalDeposits = validOrders.reduce(
      (sum, order) => sum + Number(order.totalDeposit || 0),
      0
    );

    const activeRentals = orders.filter(
      (order) => order.status === "Rental Active"
    ).length;

    const cancelledOrders = orders.filter(
      (order) => order.status === "Cancelled"
    ).length;

    const returnedOrders = orders.filter(
      (order) =>
        order.products.length > 0 &&
        order.products.every(
          (product) => product.returnStatus === "Returned"
        )
    ).length;

    const totalCustomers = await User.countDocuments({
      role: "customer"
    });

    const currentYear = new Date().getFullYear();

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" },
          createdAt: {
            $gte: new Date(currentYear, 0, 1),
            $lt: new Date(currentYear + 1, 0, 1)
          }
        }
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const topProducts = await Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" }
        }
      },
      {
        $unwind: "$products"
      },
      {
        $group: {
          _id: "$products.name",
          totalRentals: { $sum: 1 },
          revenue: {
            $sum: {
              $multiply: [
                { $ifNull: ["$products.price", 0] },
                { $ifNull: ["$products.tenure", 1] }
              ]
            }
          }
        }
      },
      {
        $sort: {
          totalRentals: -1
        }
      },
      {
        $limit: 5
      }
    ]);

    let totalRefundAmount = 0;
    let pendingRefunds = 0;

    orders.forEach((order) => {
      order.products.forEach((product) => {
        totalRefundAmount += Number(
          product.depositRefundAmount || 0
        );

        if (
          product.depositRefundStatus === "Pending" &&
          product.returnStatus === "Returned"
        ) {
          pendingRefunds++;
        }
      });
    });

    res.status(200).json({
      summary: {
        totalOrders: orders.length,
        totalRevenue,
        totalRent,
        totalDeposits,
        totalCustomers,
        activeRentals,
        cancelledOrders,
        returnedOrders,
        totalRefundAmount,
        pendingRefunds
      },
      monthlyRevenue,
      topProducts
    });

  } catch (error) {
    console.error("Reports Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};