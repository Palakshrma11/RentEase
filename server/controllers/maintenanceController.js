import Maintenance from "../models/Maintenance.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

// ==========================================
// CUSTOMER: CREATE MAINTENANCE REQUEST
// ==========================================

export const createMaintenanceRequest = async (req, res) => {
  try {
    // Get IDs from URL parameters
    const { orderId, productId } = req.params;

    // Get issue details from request body
    const { issueType, description } = req.body;

    // Validate required fields
    if (
      !orderId ||
      !productId ||
      !issueType ||
      !description?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all required details."
      });
    }

    // Find logged-in customer
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    // Find customer's order
    const order = await Order.findOne({
      _id: orderId,
      "customer.email": user.email
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    // Find product using catalog product ID
    const product = order.products.find(
      (item) => String(item.productId) === String(productId)
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found in this order."
      });
    }

    // Check whether rental is active
    if (
      !product.rentalStartDate ||
      product.returnStatus === "Returned"
    ) {
      return res.status(400).json({
        message: "Maintenance is available only for active rentals."
      });
    }

    // Check for an existing active maintenance request
    const existingRequest = await Maintenance.findOne({
      orderId,
      productId,
      status: {
        $in: ["Requested", "In Progress"]
      }
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "An active maintenance request already exists for this product."
      });
    }

    // Create maintenance request
    const request = await Maintenance.create({
      customer: {
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      orderId,
      productId,
      productName: product.name,
      issueType,
      description: description.trim(),
      status: "Requested"
    });

    return res.status(201).json({
      message: "Maintenance request submitted successfully!",
      request
    });

  } catch (error) {
    console.error("Create Maintenance Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// CUSTOMER: VIEW OWN MAINTENANCE REQUESTS
// ==========================================

export const getMyMaintenanceRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const requests = await Maintenance.find({
      "customer.email": user.email
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get My Maintenance Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// ADMIN: VIEW ALL MAINTENANCE REQUESTS
// ==========================================

export const getAllMaintenanceRequests = async (req, res) => {
  try {
    const requests = await Maintenance.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get All Maintenance Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// ADMIN: UPDATE MAINTENANCE STATUS
// ==========================================

export const updateMaintenanceStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const allowedStatuses = [
      "In Progress",
      "Resolved",
      "Rejected"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid maintenance status."
      });
    }

    const request = await Maintenance.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Maintenance request not found."
      });
    }

    // Update status
    request.status = status;

    if (adminNotes !== undefined) {
      request.adminNotes = adminNotes;
    }

    if (status === "Resolved") {
      request.resolvedAt = new Date();
    }

    await request.save();

    return res.status(200).json({
      message: "Maintenance request updated successfully!",
      request
    });

  } catch (error) {
    console.error("Update Maintenance Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};