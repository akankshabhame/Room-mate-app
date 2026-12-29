
require("dotenv").config();

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function testUpload() {
  try {
    const result = await cloudinary.uploader.upload(
      "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      {
        folder: "roomie/test",
      }
    );

    console.log("UPLOAD SUCCESSFUL!");
    console.log("Image URL:", result.secure_url);
  } catch (error) {
    console.error("UPLOAD FAILED:", error);
    console.error("Error details:", {
      message: error.message,
      http_code: error.http_code,
      name: error.name,
    });
  }
}

testUpload();
