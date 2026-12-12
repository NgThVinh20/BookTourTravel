const mongoose = require("mongoose"); 

module.exports.connect = async () => {
  try {
   
    await mongoose.connect(process.env.DATABASE);
    console.log("Ket noi DB Thành công");
  } catch (error) {
    
    console.error("Kết nối MongoDB thất bại:", error.message);
  }
};
