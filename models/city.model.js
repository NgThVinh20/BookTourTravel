const mongoose = require("mongoose");

// trong Schema có 2 đối tượng
const schema = new mongoose.Schema({
  name: String,
});
//Định nghĩa model
const City = mongoose.model(
  "City", // Tên model
  schema,
  "cities" //Tên collection thực tế trong MongoDB
);

// Đoạn code trên dùng để tạo một Model "forgotPassword",
// có nhiệm vụ lưu trữ thông tin OTP được gửi đến email người dùng trong quá trình quên mật khẩu

module.exports = City;
