import ServiceArea from "../models/ServiceArea.js";

// ADMIN: ADD SERVICE AREA
export const addServiceArea = async (req, res) => {
  try {
    const {
      city,
      state,
      pincode,
      deliveryCharge
    } = req.body;

    if (!city || !state || !pincode) {
      return res.status(400).json({
        message: "City, state and PIN code are required."
      });
    }

    const existingArea = await ServiceArea.findOne({
      pincode: String(pincode).trim()
    });

    if (existingArea) {
      return res.status(400).json({
        message: "This PIN code already exists."
      });
    }

    const serviceArea = await ServiceArea.create({
      city,
      state,
      pincode: String(pincode).trim(),
      deliveryCharge: Number(deliveryCharge || 0)
    });

    res.status(201).json({
      message: "Service area added successfully!",
      serviceArea
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ADMIN: GET ALL SERVICE AREAS
export const getAllServiceAreas = async (req, res) => {
  try {
    const serviceAreas = await ServiceArea.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      count: serviceAreas.length,
      serviceAreas
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// CUSTOMER: CHECK PIN CODE AVAILABILITY
export const checkServiceArea = async (req, res) => {
  try {
    const { pincode } = req.params;

    const serviceArea = await ServiceArea.findOne({
      pincode: String(pincode).trim(),
      isActive: true
    });

    if (!serviceArea) {
      return res.status(404).json({
        available: false,
        message: "Sorry! RentEase delivery is not available in this area yet."
      });
    }

    res.status(200).json({
      available: true,
      message: "Great! RentEase delivery is available in your area.",
      serviceArea
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ADMIN: UPDATE SERVICE AREA
export const updateServiceArea = async (req, res) => {
  try {
    const {
      city,
      state,
      pincode,
      deliveryCharge,
      isActive
    } = req.body;

    const serviceArea = await ServiceArea.findById(
      req.params.id
    );

    if (!serviceArea) {
      return res.status(404).json({
        message: "Service area not found."
      });
    }

    if (pincode !== undefined) {
      const normalizedPincode = String(pincode).trim();

      const existingArea = await ServiceArea.findOne({
        pincode: normalizedPincode,
        _id: { $ne: req.params.id }
      });

      if (existingArea) {
        return res.status(400).json({
          message: "This PIN code already exists."
        });
      }

      serviceArea.pincode = normalizedPincode;
    }

    if (city !== undefined) serviceArea.city = city;
    if (state !== undefined) serviceArea.state = state;

    if (deliveryCharge !== undefined) {
      const charge = Number(deliveryCharge);

      if (!Number.isFinite(charge) || charge < 0) {
        return res.status(400).json({
          message: "Invalid delivery charge."
        });
      }

      serviceArea.deliveryCharge = charge;
    }

    if (isActive !== undefined) {
      serviceArea.isActive = isActive;
    }

    await serviceArea.save();

    res.status(200).json({
      message: "Service area updated successfully!",
      serviceArea
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ADMIN: DELETE SERVICE AREA
export const deleteServiceArea = async (req, res) => {
  try {
    const serviceArea = await ServiceArea.findByIdAndDelete(
      req.params.id
    );

    if (!serviceArea) {
      return res.status(404).json({
        message: "Service area not found."
      });
    }

    res.status(200).json({
      message: "Service area deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};