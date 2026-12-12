const route = require("express").Router();
const settingControllers = require("../../controllers/admin/setting.controllers");
const multer = require("multer"); // nhúng multer
const cloudinaryHelper = require("../../helpers/cloudinary.helper"); //nhúng
const { set } = require("mongoose");
const upload = multer({ storage: cloudinaryHelper.storage }); // khởi tạo multer
const authMiddleware = require("../../middlewares/admin/auth.middleware");

route.get("/list", settingControllers.settingList);

route.get("/website-info", settingControllers.settingWebsiteInfo);

// Upload nhiều ảnh nên sẽ phải dùng upload.fields
route.patch(
  "/website-info",
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "favicon", maxCount: 1 },
  ]),
  settingControllers.settingWebsiteInfoPatch
);

route.get("/account-admin/list", settingControllers.settingAccountAdminList);

route.get(
  "/account-admin/create",
  settingControllers.settingAccountAdminCreate
);

route.post(
  "/account-admin/create",
  upload.single("avatar"),
  settingControllers.settingAccountAdminCreatePost
);

route.delete(
  "/admin-delete/:id",
  settingControllers.settingAccountAdmiDeletePatch
);

route.get("/account-admin/edit/:id", settingControllers.settingAccountAdmiEdit);

route.patch(
  "/account-admin/edit/:id",
  upload.single("avatar"),
  settingControllers.settingAccountAdmiEditPatch
);

route.get("/role/list", authMiddleware.checkPermission("role-view"), settingControllers.settinRoleList);

route.get("/role/create", authMiddleware.checkPermission("role-create"), settingControllers.settingRoleCreate);

//sau tự thêm validate cho dường dẫn này
route.post("/role/create", authMiddleware.checkPermission("role-create"), settingControllers.settingRoleCreatePost);

route.get("/role/edit/:id", authMiddleware.checkPermission("role-edit"), settingControllers.settingRoleEdit);

route.patch("/role/edit/:id", authMiddleware.checkPermission("role-edit"), settingControllers.settingRoleEditPatch);

route.patch("/change-multi", settingControllers.changeMultiPatch);

route.patch("/role/delete/:id", authMiddleware.checkPermission("role-delete"), settingControllers.settingRoleDeletePatch);

module.exports = route;
