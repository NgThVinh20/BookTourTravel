const mongoose = require("mongoose");

// trong Schema có 2 đối tượng
const schema = new mongoose.Schema({
  name: String,
});
//Định nghĩa model
const National = mongoose.model(
  "National", // Tên model
  schema,
  "national" //Tên collection thực tế trong MongoDB
);




module.exports = National;
