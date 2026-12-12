//Hàm trung gian để kiểm tra token hợp lệ ko để cho qua

const { pathAdmin } = require("../../config/variable.config");
const jwt = require("jsonwebtoken");
const AccountsAdmin = require("../../models/accounts-admin.model");
const Role = require("../../models/roles.model");
const Contact = require("../../models/contact.model")

module.exports.verifyToken = async (req, res, next) => {
  try {
   
    const token = req.cookies.token; // sử dụng thư viện cookie-parser 
    if (!token) {
      res.redirect(`/${pathAdmin}/account/login`);
      return;
    }

    // Giải mã token dùng thư viện JWT jsonwebtoken
    var decoded = jwt.verify(token, process.env.JWT_SECRET);
    //console.log(decoded);
    const { id, email } = decoded;

    // thông tin tài khoản
    const exitAccount = await AccountsAdmin.findOne({
      _id: id,
      email: email,
      status: "active",
    });

    if (!exitAccount) {
      res.clearCookie("token");
      res.redirect(`/${pathAdmin}/account/login`);
      return;
    }

    if (exitAccount.role) {
      const roleInfo = await Role.findOne({
        _id: exitAccount.role,
      });
      if (roleInfo) {
        exitAccount.roleName = roleInfo.name;
        //console.log(roleInfo)
        //Dùng res.locals để truyền dữ liệu xuống view
        res.locals.permissions = roleInfo.permissions;
        req.permissions = roleInfo.permissions;
      }
    }

    // Tạo biến để lưa thông tin tài khoản
    req.account = exitAccount;

    //Phản hồi về cho file pug có thể truy cập được
    res.locals.account = exitAccount;

    //Làm trả ra số lượng thông báo ở header
    const countNewContacts = await Contact.countDocuments({ deleted: false });
    res.locals.countNewNotifications = countNewContacts;

    next();
  } catch (error) {
    res.clearCookie("token"); // ko hợp lệ xóa token
    res.redirect(`/${pathAdmin}/account/login`); // chuyển người ta về trang đăng nhập
  }
};

module.exports.checkPermission = (permission) => (req, res, next) => {
  if (Array.isArray(req.permissions) && req.permissions.includes(permission)) {
    next();
    return;
  }

  res.status(403).json({
    code: "error",
    message: "Bạn không có quyền thực hiện thao tác này",
  });
};
