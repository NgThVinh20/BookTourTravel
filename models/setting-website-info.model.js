const mongoose = require("mongoose");

//Định nghĩa model
const schema = new mongoose.Schema({
  websiteName: String,
  phone: String,
  email: String,
  address: String,
  logo: String,
  favicon: String,
  //dataSection4: String,

});

const SettingWebsiteInfo = mongoose.model(
  "SettingWebsiteInfo",
  schema,
  "setting-website-info"
); //Tên Project.tour trên mongoosedb nên tên là tour

module.exports = SettingWebsiteInfo;
