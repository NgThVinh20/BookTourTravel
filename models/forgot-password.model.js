const mongoose = require("mongoose");

// trong Schema có 2 đối tượng
const schema = new mongoose.Schema(
  {
    email: String,
    otp: String,
    expireAt: {
      type: Date, //thời gian hết hạn của bản ghi này trong csdl
      expires: 0,
    },
  },
  {
    timestamps: true, //Tường Timestamps = true :
    // sẽ tự động thêm 2 thuộc tính createAt và updateAt vào trong schema của các bạn
  }
);
//Định nghĩa model
const forgotPassword = mongoose.model(
  "forgotPassword", // Tên model
  schema,
  "forgot-password" //Tên collection thực tế trong MongoDB
);

// Đoạn code trên dùng để tạo một Model "forgotPassword",
// có nhiệm vụ lưu trữ thông tin OTP được gửi đến email người dùng trong quá trình quên mật khẩu

module.exports = forgotPassword;
