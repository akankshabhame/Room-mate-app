const mongoose = require("mongoose");

const roommateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true },
    about: { type: String, required: true },
    age: { type: Number, required: true, min: 18 },
    gender: { type: String, required: true },
    city: { type: String, required: true },
    budget: { type: Number, required: true, min: 0 },
    lifestyle: { type: String, required: true },

    // Profile picture URL from Cloudinary
    profileImage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "RoommateProfile",
  roommateProfileSchema
);