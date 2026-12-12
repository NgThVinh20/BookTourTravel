const mongoose = require("mongoose");

// trong Schema có 2 đối tượng
const schema = new mongoose.Schema(
  {
    email: String,
    numberPhone: String,
    deleted: {
      type: Boolean,
      default: false,
    },
    deletedBy: String,
    deletedAt: Date,
  },
  {
    timestamps: true, // Tự động createdAt và updatedAt
  }
);

//Định nghĩa model
const Contact = mongoose.model(
  "Contact", 
  schema,
  "contact" 
);



module.exports = Contact;
