import mongoose from "mongoose";
import Product from "../models/Product.js";

// ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      monthlyRent,
      securityDeposit,
      minimumTenure,
      image,
      availableQuantity,
      isAvailable
    } = req.body;

    if (!name || !category || !description) {
      return res.status(400).json({
        message: "Name, category and description are required."
      });
    }

    if (
      monthlyRent === undefined ||
      securityDeposit === undefined
    ) {
      return res.status(400).json({
        message: "Monthly rent and security deposit are required."
      });
    }

    const product = await Product.create({
      name,
      category,
      description,
      monthlyRent,
      securityDeposit,
      minimumTenure: minimumTenure ?? 1,
      image: image ?? "",
      availableQuantity: availableQuantity ?? 1,
      isAvailable: isAvailable ?? true
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const allowedFields = [
      "name",
      "category",
      "description",
      "monthlyRent",
      "securityDeposit",
      "minimumTenure",
      "image",
      "availableQuantity",
      "isAvailable"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid product fields provided."
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// CHANGE PRODUCT AVAILABILITY
export const toggleAvailability = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    product.isAvailable = !product.isAvailable;

    await product.save();

    res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};