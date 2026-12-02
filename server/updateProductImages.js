import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";

dotenv.config();

const productImages = {
  "Wooden Bed":
    "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800",

  "Modern Sofa":
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",

  "Double Bed":
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",

  "Study Table":
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800",

  "Refrigerator":
    "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800",

  "Washing Machine":
    "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800",

  "LED Television":
    "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800",

  "Office Chair":
    "https://images.unsplash.com/photo-1505843490701-5be5d1b7d4a4?w=800",

  "Microwave":
    "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800",

  "moder sofa":
    "https://images.unsplash.com/photo-1550254478-ead40cc54513?w=800",

  "palak":
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800",

  "Luxury 3-Seater Sofa":
    "https://images.unsplash.com/photo-1550254478-ead40cc54513?w=800&fit=crop",

  "L-Shape Sofa":
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&sat=-10",

  "Recliner Chair":
    "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",

  "King Size Bed":
    "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&fit=crop",

  "Queen Size Bed":
    "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800",

  "Modern Dining Table":
    "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800",

  "Double Door Refrigerator":
    "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800",

  "Smart LED TV":
    "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800",

  "Microwave Oven":
    "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800",

  "Premium Lounge Chair":
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&fit=crop",

  "Modern Dining Chair Set":
    "https://images.unsplash.com/photo-1549497538-303791108f95?w=800",

  "Premium Study Desk":
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800",

  "Automatic Washing Machine":
    "https://images.unsplash.com/photo-1582735689369-6fe89a807b0?w=800"
};

const updateImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    let updated = 0;
    let notFound = 0;

    for (const [name, image] of Object.entries(productImages)) {
      const result = await Product.updateOne(
        { name },
        { $set: { image } }
      );

      if (result.matchedCount > 0) {
        updated++;
        console.log("Updated:", name);
      } else {
        notFound++;
        console.log("Not Found:", name);
      }
    }

    console.log("--------------------------------");
    console.log("Products updated:", updated);
    console.log("Products not found:", notFound);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Image update error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

updateImages();