// Cấu hình
const cloudinary = require("cloudinary").v2; //nhúng thư viện
const { CloudinaryStorage } = require("multer-storage-cloudinary"); // nhung thư viện upload file từ multer lên cloudinary

// kết nối đến tài khoản của mình
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME, // cloud_name trong tài khoản cloudinary
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  // Tất cả các thứ trên ở trong tài khoản cloudinary của mình
});

module.exports.storage = new CloudinaryStorage({
  cloudinary: cloudinary,
});
