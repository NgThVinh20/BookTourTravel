const route = require("express").Router();
const accountControllers = require("../../controllers/admin/account.controllers");
const accountValidate = require("../../validates/admin/account.validate");
const authMiddleware = require("../../middlewares/admin/auth.middleware");
route.get("/login", accountControllers.login);

// làm tính năng login post
route.post("/login", accountValidate.loginPost, accountControllers.loginPost);

route.get("/register", accountControllers.register);


route.post(
  "/register",
  accountValidate.registerPost,
  accountControllers.registerPost
);

route.get("/register-initial", accountControllers.registerInitial);

route.get("/forgot-password", accountControllers.forgotPassword);

route.post(
  "/forgot-password",
  accountValidate.forgotPasswordPost,
  accountControllers.forgotPasswordPost
);

route.get("/otp-password", accountControllers.OtpPassword);

route.post(
  "/otp-password",
  accountValidate.OtpPasswordPost,
  accountControllers.OtpPasswordPost
);

route.get("/reset-password", accountControllers.RestPassword);

route.post(
  "/reset-password",
  authMiddleware.verifyToken,
  accountValidate.resetPasswordPost,
  accountControllers.resetPasswordPost
);

route.post("/logout", accountControllers.logoutPost);

module.exports = route;
