import Dispute from "../models/Dispute.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

// =====================================
// CREATE CUSTOMER DISPUTE
// =====================================

export const createDispute = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { disputeType, subject, description } = req.body;

    if (!disputeType || !subject || !description) {
      return res.status(400).json({
        message: "Please fill all required fields."
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (
      order.customer.email.toLowerCase() !==
      user.email.toLowerCase()
    ) {
      return res.status(403).json({
        message: "You cannot raise a dispute for this order."
      });
    }

    const dispute = await Dispute.create({
      orderId,
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      disputeType,
      subject: subject.trim(),
      description: description.trim()
    });

    res.status(201).json({
      message: "Dispute submitted successfully!",
      dispute
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// =====================================
// GET CUSTOMER DISPUTES
// =====================================

export const getMyDisputes = async (req, res) => {
  try {
    const disputes = await Dispute.find({
      "customer.email": req.user.email
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: disputes.length,
      disputes
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// =====================================
// GET ALL DISPUTES - ADMIN
// =====================================

export const getAllDisputes = async (req, res) => {
  try {
    const disputes = await Dispute.find()
      .populate("orderId", "status totalAmount")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: disputes.length,
      disputes
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// =====================================
// UPDATE DISPUTE - ADMIN
// =====================================

export const updateDispute = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      status,
      adminResponse,
      resolutionNotes
    } = req.body;

    const dispute = await Dispute.findById(id);

    if (!dispute) {
      return res.status(404).json({
        message: "Dispute not found."
      });
    }

    const allowedStatuses = [
      "Open",
      "Under Review",
      "In Progress",
      "Resolved",
      "Rejected"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid dispute status."
      });
    }

    if (status) {
      dispute.status = status;
    }

    if (adminResponse !== undefined) {
      dispute.adminResponse = adminResponse;
    }

    if (resolutionNotes !== undefined) {
      dispute.resolutionNotes = resolutionNotes;
    }

    if (status === "Resolved") {
      dispute.resolvedAt = new Date();
    } else if (status && status !== "Resolved") {
      dispute.resolvedAt = null;
    }

    await dispute.save();

    res.status(200).json({
      message: "Dispute updated successfully!",
      dispute
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};