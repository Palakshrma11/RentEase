import mongoose from "mongoose";

const serviceAreaSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: true,
      trim: true
    },

    state: {
      type: String,
      required: true,
      trim: true
    },

    pincode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code."]
    },

    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const ServiceArea = mongoose.model(
  "ServiceArea",
  serviceAreaSchema
);

export default ServiceArea;