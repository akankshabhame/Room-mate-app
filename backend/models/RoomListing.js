
const mongoose = require("mongoose");

const roomListingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    propertyType: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    rent: { type: Number, required: true, min: 0 },
    amenities: [String],
    description: { type: String, required: true },
    roomImages: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoomListing", roomListingSchema);
