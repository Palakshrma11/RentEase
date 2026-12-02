import mongoose from "mongoose";

const disputeSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true
    },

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

    disputeType: {
      type: String,
      enum: [
        "Payment Issue",
        "Delivery Issue",
        "Product Quality",
        "Security Deposit",
        "Refund Issue",
        "Rental Issue",
        "Other"
      ],
      required: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: [
        "Open",
        "Under Review",
        "In Progress",
        "Resolved",
        "Rejected"
      ],
      default: "Open"
    },

    adminResponse: {
      type: String,
      default: ""
    },

    resolutionNotes: {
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

const Dispute = mongoose.model("Dispute", disputeSchema);

export default Dispute;