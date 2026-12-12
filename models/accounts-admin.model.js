const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    fullName: String,
    email: String,
    phone: String,
    role: String,
    positionCompany: String,
    status: String,
    password: String,
    status: String, // initial: Khởi tạo, active: Hoạt động, inactive: Tạm dừng
    avatar: String,
    createdBy: String,
    updatedBy: String,
    deleted: {
      type: Boolean,
      default: false,
    },

    deletedBy: String,
    deletedAt: Date,
  },
  {
    timestamps: true, // Tự động sinh ra trường createdAt và updatedAt
  }
);

const AccountsAdmin = mongoose.model("AccountsAdmin", schema, "accounts-admin");

module.exports = AccountsAdmin;
