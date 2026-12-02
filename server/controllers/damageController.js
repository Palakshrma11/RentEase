import Damage from "../models/Damage.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

// ==========================================
// CUSTOMER: REPORT PRODUCT DAMAGE
// ==========================================

export const createDamageReport = async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    const { damageType, description } = req.body;

    if (!orderId || !productId || !damageType || !description?.trim()) {
      return res.status(400).json({
        message: "Please provide all required details."
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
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
        message: "This order does not belong to your account."
      });
    }

    const product = order.products.find(
      (item) => String(item.productId) === String(productId)
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found in this order."
      });
    }

    if (!product.rentalStartDate || product.returnStatus === "Returned") {
      return res.status(400).json({
        message: "Damage reports are available only for active rentals."
      });
    }

    const damage = await Damage.create({
      orderId,
      productId,
      productName: product.name,

      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      },

      damageType,
      description: description.trim()
    });

    return res.status(201).json({
      message: "Damage report submitted successfully!",
      damage
    });

  } catch (error) {
    console.error("Create Damage Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// CUSTOMER: VIEW OWN DAMAGE REPORTS
// ==========================================

export const getMyDamageReports = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const reports = await Damage.find({
      "customer.email": user.email
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: reports.length,
      reports
    });

  } catch (error) {
    console.error("Get Damage Reports Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// ADMIN: VIEW ALL DAMAGE REPORTS
// ==========================================

export const getAllDamageReports = async (req, res) => {
  try {
    const reports = await Damage.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: reports.length,
      reports
    });

  } catch (error) {
    console.error("Get All Damage Reports Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// ADMIN: UPDATE DAMAGE REPORT
// ==========================================

export const updateDamageReport = async (req, res) => {
  try {
    const { status, repairCost, adminNotes } = req.body;

    const allowedStatuses = [
      "Reported",
      "Under Inspection",
      "Repairing",
      "Repaired",
      "Unusable"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid damage status."
      });
    }

    if (
      repairCost !== undefined &&
      (!Number.isFinite(Number(repairCost)) || Number(repairCost) < 0)
    ) {
      return res.status(400).json({
        message: "Repair cost must be a valid non-negative number."
      });
    }

    const damage = await Damage.findById(req.params.id);

    if (!damage) {
      return res.status(404).json({
        message: "Damage report not found."
      });
    }

    damage.status = status;

    if (repairCost !== undefined) {
      damage.repairCost = Number(repairCost);
    }

    if (adminNotes !== undefined) {
      damage.adminNotes = adminNotes;
    }

    await damage.save();

    return res.status(200).json({
      message: "Damage report updated successfully!",
      damage
    });

  } catch (error) {
    console.error("Update Damage Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};