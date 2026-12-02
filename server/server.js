import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import damageRoutes from "./routes/damageRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import disputeRoutes from "./routes/disputeRoutes.js";
import serviceAreaRoutes from "./routes/serviceAreaRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("RentEase Server Running Successfully!");
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/damage", damageRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/disputes", disputeRoutes);
app.use("/api/service-areas", serviceAreaRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/upload", uploadRoutes);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`RentEase server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();