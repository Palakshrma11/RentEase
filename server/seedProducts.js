import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  // EXISTING 8 PRODUCTS

  {
    name: "Modern Sofa",
    category: "Furniture",
    description: "Comfortable and stylish sofa for your living room.",
    monthlyRent: 899,
    securityDeposit: 2000,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    availableQuantity: 5
  },
  {
    name: "Double Bed",
    category: "Furniture",
    description: "A spacious double bed for comfortable sleeping.",
    monthlyRent: 1200,
    securityDeposit: 3000,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",
    availableQuantity: 4
  },
  {
    name: "Study Table",
    category: "Furniture",
    description: "A modern study table for students and professionals.",
    monthlyRent: 499,
    securityDeposit: 1000,
    image: "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=800",
    availableQuantity: 6
  },
  {
    name: "Refrigerator",
    category: "Appliances",
    description: "Energy-efficient refrigerator for everyday use.",
    monthlyRent: 999,
    securityDeposit: 2500,
    image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800",
    availableQuantity: 4
  },
  {
    name: "Washing Machine",
    category: "Appliances",
    description: "Easy-to-use washing machine for your laundry.",
    monthlyRent: 799,
    securityDeposit: 2000,
    image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800",
    availableQuantity: 5
  },
  {
    name: "LED Television",
    category: "Appliances",
    description: "Enjoy your favourite shows on a modern LED TV.",
    monthlyRent: 699,
    securityDeposit: 1500,
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800",
    availableQuantity: 4
  },
  {
    name: "Office Chair",
    category: "Furniture",
    description: "Comfortable chair for studying and working.",
    monthlyRent: 299,
    securityDeposit: 800,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",
    availableQuantity: 8
  },
  {
    name: "Microwave",
    category: "Appliances",
    description: "Convenient microwave for quick cooking and heating.",
    monthlyRent: 399,
    securityDeposit: 1000,
    image: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800",
    availableQuantity: 5
  },

  // 12 ADDITIONAL PRODUCTS

  {
    name: "Luxury 3-Seater Sofa",
    category: "Furniture",
    description: "Premium 3-seater sofa with comfortable cushions and elegant modern design.",
    monthlyRent: 1499,
    securityDeposit: 3000,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    availableQuantity: 5
  },
  {
    name: "L-Shape Sofa",
    category: "Furniture",
    description: "Modern L-shaped sofa perfect for spacious living rooms.",
    monthlyRent: 2499,
    securityDeposit: 5000,
    image: "https://images.unsplash.com/photo-1550254478-ead40cc54513?w=800",
    availableQuantity: 3
  },
  {
    name: "Recliner Chair",
    category: "Furniture",
    description: "Comfortable recliner chair for relaxing.",
    monthlyRent: 999,
    securityDeposit: 2000,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",
    availableQuantity: 4
  },
  {
    name: "King Size Bed",
    category: "Furniture",
    description: "Elegant king size bed with premium modern finish.",
    monthlyRent: 1999,
    securityDeposit: 4000,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",
    availableQuantity: 4
  },
  {
    name: "Queen Size Bed",
    category: "Furniture",
    description: "Stylish queen size bed suitable for modern bedrooms.",
    monthlyRent: 1499,
    securityDeposit: 3000,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800",
    availableQuantity: 5
  },
  {
    name: "Modern Dining Table",
    category: "Furniture",
    description: "Beautiful modern dining table for family dining spaces.",
    monthlyRent: 1299,
    securityDeposit: 2500,
    image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800",
    availableQuantity: 3
  },
  {
    name: "Double Door Refrigerator",
    category: "Appliances",
    description: "Spacious double door refrigerator for household needs.",
    monthlyRent: 1499,
    securityDeposit: 3000,
    image: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800",
    availableQuantity: 4
  },
  {
    name: "Smart LED TV",
    category: "Appliances",
    description: "Smart LED television for an enjoyable entertainment experience.",
    monthlyRent: 1299,
    securityDeposit: 2500,
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800",
    availableQuantity: 4
  },
  {
    name: "Microwave Oven",
    category: "Appliances",
    description: "Modern microwave oven for quick and convenient cooking.",
    monthlyRent: 499,
    securityDeposit: 1000,
    image: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800",
    availableQuantity: 5
  },
  {
    name: "Premium Lounge Chair",
    category: "Furniture",
    description: "Stylish lounge chair for comfortable home seating.",
    monthlyRent: 799,
    securityDeposit: 1500,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",
    availableQuantity: 4
  },
  {
    name: "Modern Dining Chair Set",
    category: "Furniture",
    description: "Elegant dining chairs for a beautiful dining area.",
    monthlyRent: 699,
    securityDeposit: 1500,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",
    availableQuantity: 6
  },
  {
    name: "Premium Study Desk",
    category: "Furniture",
    description: "Minimal wooden desk for productive study and work.",
    monthlyRent: 699,
    securityDeposit: 1200,
    image: "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=800",
    availableQuantity: 5
  },
  {
    name: "Automatic Washing Machine",
    category: "Appliances",
    description: "Modern automatic washing machine for convenient laundry.",
    monthlyRent: 999,
    securityDeposit: 2000,
    image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800",
    availableQuantity: 5
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    let added = 0;
    let skipped = 0;

    for (const product of products) {
      const result = await Product.updateOne(
        { name: product.name },
        { $setOnInsert: product },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        added++;
      } else {
        skipped++;
      }
    }

    const allProducts = await Product.find();

    console.log("--------------------------------");
    console.log("New products added:", added);
    console.log("Existing products skipped:", skipped);
    console.log("Total products in database:", allProducts.length);
    console.log("Product seeding completed!");
    console.log("--------------------------------");

  } catch (error) {
    console.error("Seeding Error:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();