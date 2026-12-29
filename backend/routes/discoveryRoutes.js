
const express = require("express");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
cloudinary.config({
  debug: true,
});
const RoommateProfile = require("../models/RoommateProfile");
const RoomListing = require("../models/RoomListing");

const router = express.Router();

// ------------------------------------
// Cloudinary Configuration
// ------------------------------------

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Check Cloudinary configuration without exposing secrets
console.log("Cloudinary configuration check:", {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || "MISSING",
  hasApiKey: Boolean(process.env.CLOUDINARY_API_KEY),
  hasApiSecret: Boolean(process.env.CLOUDINARY_API_SECRET),
});

// ------------------------------------
// Multer Configuration
// ------------------------------------

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

// ------------------------------------
// Authentication Middleware
// ------------------------------------

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Please log in first.",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Session expired. Please log in again.",
    });
  }
};

// ------------------------------------
// Upload Image to Cloudinary
// ------------------------------------

const uploadToCloudinary = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          // Log detailed error without exposing credentials
         console.error("Cloudinary detailed error:", {
  message: error.message,
  http_code: error.http_code,
  name: error.name,
  response: error.response?.body,
  headers: error.response?.headers,
  requestId:
    error.response?.headers?.["x-cld-request-id"],
  cloudinaryError:
    error.response?.headers?.["x-cld-error"],
});

          return reject(error);
        }

        if (!result) {
          return reject(
            new Error("Cloudinary upload returned no result.")
          );
        }

        resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
};

// ------------------------------------
// Create Roommate Profile
// ------------------------------------

router.post(
  "/roommates",
  authenticate,
  upload.single("profileImage"),
  async (req, res) => {
    try {
      let profileImage = "";

      if (req.file) {
        const result = await uploadToCloudinary(
          req.file.buffer,
          "roomie/roommate-profiles"
        );

        profileImage = result.secure_url;
      }

      const profile = await RoommateProfile.create({
        name: req.body.name,
        about: req.body.about,
        age: Number(req.body.age),
        gender: req.body.gender,
        city: req.body.city,
        budget: Number(req.body.budget),
        lifestyle: req.body.lifestyle,
        profileImage,
        user: req.userId,
      });

      return res.status(201).json(profile);
    } catch (error) {
      console.error("Roommate profile creation error:", {
        message: error.message,
        http_code: error.http_code,
        name: error.name,
      });

      return res.status(400).json({
        message:
          error.message || "Could not create roommate profile.",
      });
    }
  }
);

// ------------------------------------
// Get Roommate Profiles
// ------------------------------------


router.get("/roommates", authenticate, async (req, res) => {
  try {
    const profiles = await RoommateProfile.find()
      .populate("user", "fullName profileImage")
      .sort({ createdAt: -1 });

    return res.json(profiles);
  } catch (error) {
    console.error("Get roommate profiles error:", error);

    return res.status(500).json({
      message: "Could not load profiles.",
    });
  }
});

// ------------------------------------
// Create Room Listing with Multiple Images
// ------------------------------------

router.post(
  "/rooms",
  authenticate,
  upload.array("roomImages", 5),
  async (req, res) => {
    try {
      const roomImages = [];

      // Upload selected room photos
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          const result = await uploadToCloudinary(
            file.buffer,
            "roomie/room-listings"
          );

          roomImages.push(result.secure_url);
        }
      }

      // Parse amenities from FormData
      let amenities = [];

      try {
        amenities = req.body.amenities
          ? JSON.parse(req.body.amenities)
          : [];
      } catch (error) {
        return res.status(400).json({
          message: "Invalid amenities data.",
        });
      }

      // Create room listing in MongoDB
      const listing = await RoomListing.create({
        title: req.body.title,
        propertyType: req.body.propertyType,
        city: req.body.city,
        area: req.body.area,
        rent: Number(req.body.rent),
        description: req.body.description,
        amenities,
        roomImages,
        user: req.userId,
      });

      return res.status(201).json(listing);
    } catch (error) {
      console.error("Room listing creation error:", {
        message: error.message,
        http_code: error.http_code,
        name: error.name,
      });

      return res.status(400).json({
        message:
          error.message || "Could not create room listing.",
      });
    }
  }
);

// ------------------------------------
// Get Room Listings
// ------------------------------------

router.get("/rooms", authenticate, async (req, res) => {
  try {
    const listings = await RoomListing.find()
      .sort({ createdAt: -1 });

    return res.json(listings);
  } catch (error) {
    console.error("Get room listings error:", error);

    return res.status(500).json({
      message: "Could not load rooms.",
    });
  }
});

// ------------------------------------
// Handle Upload Errors
// ------------------------------------

router.use((error, req, res, next) => {
  console.error("Discovery route error:", {
    message: error.message,
    name: error.name,
    code: error.code,
  });

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Each image must be smaller than 5 MB."
          : error.code === "LIMIT_UNEXPECTED_FILE"
          ? "Too many images or incorrect image field name."
          : error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "Image upload failed.",
    });
  }

  next();
});

module.exports = router;
