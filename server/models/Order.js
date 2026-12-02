import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customer: {
      name: {
        type: String,
        required: true,
        trim: true
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
      },
      phone: {
        type: String,
        required: true
      },
      address: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      pincode: {
        type: String,
        required: true
      }
    },

    products: [
      {
        productId: {
          type: String,
          required: true
        },
        name: {
          type: String,
          required: true
        },
        category: String,
        image: String,

        price: {
          type: Number,
          required: true,
          min: 0
        },

        deposit: {
          type: Number,
          default: 0,
          min: 0
        },

        tenure: {
          type: Number,
          required: true,
          min: 1
        },

        // Rental lifecycle
        rentalStartDate: {
          type: Date,
          default: null
        },

        rentalEndDate: {
          type: Date,
          default: null
        },

        // Return management
        returnStatus: {
          type: String,
          enum: [
            "Not Requested",
            "Requested",
            "Approved",
            "Rejected",
            "Returned"
          ],
          default: "Not Requested"
        },

        returnRequestedAt: {
          type: Date,
          default: null
        },

        returnedAt: {
          type: Date,
          default: null
        },

        // Security deposit refund
        depositRefundStatus: {
          type: String,
          enum: [
            "Pending",
            "Processing",
            "Refunded",
            "Partially Refunded",
            "Not Applicable"
          ],
          default: "Pending"
        },

        depositRefundAmount: {
          type: Number,
          default: 0,
          min: 0
        }
      }
    ],

    deliveryDate: {
      type: Date,
      required: true
    },

    payment: {
      type: String,
      required: true
    },

    paymentId: {
      type: String,
      default: null
    },

    paymentOrderId: {
      type: String,
      default: null
    },

    totalRent: {
      type: Number,
      required: true,
      min: 0
    },

    totalDeposit: {
      type: Number,
      required: true,
      min: 0
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      default: "Order Placed"
    }
  },
  {
    timestamps: true
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;