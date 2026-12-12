const route = require("express").Router();
const categoryControllers = require("../../controllers/admin/category.controllers");
const multer = require("multer"); 
const cloudinaryHelper = require("../../helpers/cloudinary.helper"); 
const categoryValidate = require("../../validates/admin/category.validate");
const upload = multer(
  { 
    storage: cloudinaryHelper.storage
   }
); 

route.get("/list", categoryControllers.List);

route.get("/create", categoryControllers.Create);

route.post("/create", upload.single("avatar"), categoryValidate.CreatePost, categoryControllers.CreatePost);

route.get("/edit/:id", categoryControllers.Edit); 


route.patch(
  "/edit/:id",
  upload.single("avatar"),
  //categoryValidate.categoryCreatePost,
  categoryControllers.editPatch
);

route.patch(
  "/delete/:id",
  upload.single("avatar"),
  categoryControllers.deletePatch
);

route.patch("/change-multi", categoryControllers.changeMultiPatch);

module.exports = route;
