import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
  {
    customer: {
      name: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true
      },
      phone: {
        type: String,
        required: true
      }
    },

    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true
    },

    productId: {
      type: String,
      required: true
    },

    productName: {
      type: String,
      required: true
    },

    issueType: {
      type: String,
      enum: [
        "Repair",
        "Damage",
        "Malfunction",
        "Replacement",
        "Other"
      ],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: [
        "Requested",
        "In Progress",
        "Resolved",
        "Rejected"
      ],
      default: "Requested"
    },

    adminNotes: {
      type: String,
      default: ""
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Maintenance = mongoose.model(
  "Maintenance",
  maintenanceSchema
);

export default Maintenance;