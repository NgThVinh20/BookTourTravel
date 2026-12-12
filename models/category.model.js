const mongoose = require("mongoose");
slug = require("mongoose-slug-updater");
mongoose.plugin(slug);
// trong Schema có 2 đối tượng
const schema = new mongoose.Schema(
  {
    name: String,
    parent: String,
    position: Number,
    status: String,
    avatar: String, // sẽ dùng nền tảng t3 đưa cái vd đó lên xong lấy link về tức là chuyển người dùng
    // đến cái link đó thui ko nặng csdl
    description: String,
    createdBy: String, // được tạo ra bởi ai
    updatedBy: String, // người cập nhật gần nhất
    slug: {
      type: String,
      slug: "name", // slug theo trường tilte là trường name
      unique: true, // nếu slug tồn tại rồi nó thêm kí tự đằng sau
    }, // Đường dẫn
    deleted: {
      type: Boolean,
      default: false,
    },
    deletedBy: String, // được xóa bởi ai
    deletedAt: Date, // xóa vào time nào
  },
  {
    timestamps: true, //Tường Timestamps = true :
    // sẽ tự động thêm 2 thuộc tính createAt và updateAt vào trong schema của các bạn
  }
);

//Định nghĩa model
const categoryCreate = mongoose.model(
  "Category", // Tên model
  schema,
  "categories" //Tên collection thực tế trong MongoDB
);

// Đoạn code trên dùng để tạo một Model "forgotPassword",
// có nhiệm vụ lưu trữ thông tin OTP được gửi đến email người dùng trong quá trình quên mật khẩu

module.exports = categoryCreate;
