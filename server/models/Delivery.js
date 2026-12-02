import mongoose from "mongoose";

const deliverySchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true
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

    deliveryAddress: {
      type: String,
      required: true
    },

    deliveryDate: {
      type: Date,
      default: null
    },

    deliveryStatus: {
      type: String,
      enum: [
        "Pending",
        "Scheduled",
        "Dispatched",
        "Out for Delivery",
        "Delivered",
        "Failed",
        "Cancelled"
      ],
      default: "Pending"
    },

    trackingNumber: {
      type: String,
      default: ""
    },

    pickupDate: {
      type: Date,
      default: null
    },

    pickupStatus: {
      type: String,
      enum: [
        "Not Scheduled",
        "Scheduled",
        "Pickup Assigned",
        "Picked Up",
        "Failed",
        "Cancelled"
      ],
      default: "Not Scheduled"
    },

    assignedStaff: {
      type: String,
      default: ""
    },

    adminNotes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;