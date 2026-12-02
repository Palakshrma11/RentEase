import mongoose from "mongoose";

const damageSchema = new mongoose.Schema(
  {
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

    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true }
    },

    damageType: {
      type: String,
      enum: [
        "Physical Damage",
        "Electrical Damage",
        "Water Damage",
        "Broken Parts",
        "Other"
      ],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    repairCost: {
  type: Number,
  default: 0,
  min: 0
},

    status: {
      type: String,
      enum: [
        "Reported",
        "Under Inspection",
        "Repairing",
        "Repaired",
        "Unusable"
      ],
      default: "Reported"
    },

    adminNotes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Damage = mongoose.model("Damage", damageSchema);

export default Damage;