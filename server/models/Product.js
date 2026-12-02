import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

   monthlyRent: {
  type: Number,
  required: true,
  min: 0
},

securityDeposit: {
  type: Number,
  required: true,
  min: 0
},

minimumTenure: {
  type: Number,
  default: 1,
  min: 1
},

 image: {
      type: String,
      default: ""
    },

availableQuantity: {
  type: Number,
  default: 1,
  min: 0
},
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;