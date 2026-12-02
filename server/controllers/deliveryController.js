import Delivery from "../models/Delivery.js";
import Order from "../models/Order.js";

// CREATE DELIVERY RECORD
export const createDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    const existingDelivery = await Delivery.findOne({ orderId });

    if (existingDelivery) {
      return res.status(400).json({
        message: "Delivery record already exists."
      });
    }

    const delivery = await Delivery.create({
      orderId: order._id,
      customer: {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone
      },
      deliveryAddress: `${order.customer.address}, ${order.customer.city}, ${order.customer.pincode}`,
      deliveryDate: order.deliveryDate,
      deliveryStatus: "Pending"
    });

    res.status(201).json({
      message: "Delivery record created successfully.",
      delivery
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// CUSTOMER VIEWS OWN DELIVERIES
export const getMyDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find({
      "customer.email": req.user.email
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: deliveries.length,
      deliveries
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN VIEWS ALL DELIVERIES
export const getAllDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: deliveries.length,
      deliveries
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN UPDATES DELIVERY AND PICKUP
export const updateDelivery = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      deliveryDate,
      deliveryStatus,
      trackingNumber,
      pickupDate,
      pickupStatus,
      assignedStaff,
      adminNotes
    } = req.body;

    const delivery = await Delivery.findById(id);

    if (!delivery) {
      return res.status(404).json({
        message: "Delivery record not found."
      });
    }

    if (deliveryDate !== undefined) {
      delivery.deliveryDate = deliveryDate || null;
    }

    if (deliveryStatus !== undefined) {
      delivery.deliveryStatus = deliveryStatus;
    }

    if (trackingNumber !== undefined) {
      delivery.trackingNumber = trackingNumber;
    }

    if (pickupDate !== undefined) {
      delivery.pickupDate = pickupDate || null;
    }

    if (pickupStatus !== undefined) {
      delivery.pickupStatus = pickupStatus;
    }

    if (assignedStaff !== undefined) {
      delivery.assignedStaff = assignedStaff;
    }

    if (adminNotes !== undefined) {
      delivery.adminNotes = adminNotes;
    }

    await delivery.save();

    res.status(200).json({
      message: "Delivery information updated successfully.",
      delivery
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};