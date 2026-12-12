const AccountsAdmin = require("../../models/accounts-admin.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const generateHelper = require("../../helpers/generate.helper");
const ForgotPasswordModel = require("../../models/forgot-password.model");
const mailHelper = require("../../helpers/mail.helper");

module.exports.login = async (req, res) => {
  res.render("admin/pages/login", {
    pageTitle: "Đăng Nhập",
  });
};

module.exports.loginPost = async (req, res) => {
  const { email, password, rememberPassword } = req.body;

  const exitsAccount = await AccountsAdmin.findOne({
    email: email,
  });

  if (!exitsAccount) {
    res.json({
      code: "error",
      message: "Email không tồn tại trong hệ thống!",
    });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, exitsAccount.password);
  if (!isPasswordValid) {
    res.json({
      code: "error",
      message: "Mật khẩu không đúng",
    });
    return;
  }

  if (exitsAccount.status != "active") {
    res.json({
      code: "error",
      message: "Tài khoản chưa được kích hoạt",
    });
    return;
  }

  const token = jwt.sign(
    {
      id: exitsAccount.id,
      email: exitsAccount.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: rememberPassword == true ? "7d" : "1d",
    }
  );

  res.cookie("token", token, {
    maxAge:
      rememberPassword == true
        ? 24 * 60 * 60 * 1000 * 7
        : 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "strict",
  });

  res.json({
    code: "success",
    message: "Đăng nhập thành công!",
  });
};

module.exports.register = async (req, res) => {
  res.render("admin/pages/register", {
    pageTitle: "Đăng Ký",
  });
};

module.exports.registerPost = async (req, res) => {
  const exitsAccount = await AccountsAdmin.findOne({
    email: req.body.email,
  });

  if (exitsAccount) {
    res.json({
      code: "error",
      message: " email đã tồn tại trong hệ thống",
    });
    return;
  }

  req.body.status = "initial";

  const salt = await bcrypt.genSalt(10);
  req.body.password = await bcrypt.hash(req.body.password, salt);

  const newAccount = new AccountsAdmin(req.body);
  await newAccount.save();

  res.json({
    code: "success",
    message: "Đăng ký thành công !",
  });
};

module.exports.registerInitial = async (req, res) => {
  res.render("admin/pages/register-initial", {
    pageTitle: "Tài khoản đã được đăng ký",
  });
};

module.exports.forgotPassword = async (req, res) => {
  res.render("admin/pages/forgot-password", {
    pageTitle: "Quên mật khẩu",
  });
};

module.exports.forgotPasswordPost = async (req, res) => {
  const { email } = req.body;

  const exitsAccount = await AccountsAdmin.findOne({
    email: email,
    status: "active",
  });

  if (!exitsAccount) {
    res.json({
      code: "error",
      message: "Email không tồn tại trong hệ thống",
    });
    return;
  }

  const exitEmailInForgotPasswor = await ForgotPasswordModel.findOne({
    email: email,
  });

  if (exitEmailInForgotPasswor) {
    res.json({
      code: "error",
      message: "Vui lòng gửi lại yêu cầu sau 5 phút ",
    });
    return;
  }

  const otp = generateHelper.generateRandomNumber(5);

  const record = new ForgotPasswordModel({
    email: email,
    otp: otp,
    expireAt: Date.now() + 5 * 60 * 1000,
  });

  await record.save();

  const title = "Mã OTP lấy lại mật khẩu";
  const content = `Mã OTP của bạn là <b>${otp}</b>. Mã OTP có hiệu lực trong 5 phút, vui lòng không cung cấp cho bất kỳ ai.`;
  mailHelper.sendMail(email, title, content);

  res.json({
    code: "success",
    message: "Đã gửi mã OTP qua email",
  });
};

module.exports.OtpPassword = async (req, res) => {
  res.render("admin/pages/otp-password", {
    pageTitle: "Nhập mã OTP",
  });
};

module.exports.OtpPasswordPost = async (req, res) => {
  const { email, otp } = req.body;

  const exitsRecord = await ForgotPasswordModel.findOne({
    email: email,
    otp: otp,
  });

  if (!exitsRecord) {
    res.json({
      code: "error",
      message: "Mã OTP không chính xác",
    });
    return;
  }

  const account = await AccountsAdmin.findOne({
    email: email,
  });

  const token = jwt.sign(
    {
      id: account.id,
      email: account.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );

  res.cookie("token", token, {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "strict",
  });

  res.json({
    code: "success",
    message: "Xác nhận thành công",
  });
};

module.exports.RestPassword = async (req, res) => {
  res.render("admin/pages/reset-password", {
    pageTitle: "Đổi mật khẩu",
  });
};

module.exports.resetPasswordPost = async (req, res) => {
  const { password } = req.body;

  const salt = await bcrypt.genSalt(10);
  const hastPassword = await bcrypt.hash(password, salt);

  await AccountsAdmin.updateOne(
    {
      id: req.account,
    },
    {
      password: hastPassword,
    }
  );

  res.json({
    code: "success",
    message: "Đổi mật khẩu thành công",
  });
};

module.exports.logoutPost = async (req, res) => {
  res.clearCookie("token");
  res.json({
    code: "success",
    message: "Đã đăng xuất!",
  });
};
