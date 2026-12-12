const route = require("express").Router();
const profileControllers = require("../../controllers/admin/profile.controllers");
const multer = require("multer");
const cloudinaryHelper = require("../../helpers/cloudinary.helper");
const upload = multer({ storage: cloudinaryHelper.storage });

route.get("/edit", profileControllers.profileEdit);

route.patch(
  "/edit",
  upload.single("avatar"),
  profileControllers.profileEditPatch
);

route.get("/change-password", profileControllers.profileChangePassword);

route.patch("/change-password", profileControllers.changePasswordPatch);

module.exports = route;
