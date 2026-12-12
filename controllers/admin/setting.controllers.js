const SettingWebsiteInfo = require("../../models/setting-website-info.model");
const { permissionsList } = require("../../config/variable.config");
const Role = require("../../models/roles.model");
const AccountsAdmin = require("../../models/accounts-admin.model");
const bcrypt = require("bcryptjs");

module.exports.settingList = async (req, res) => {
  res.render("./admin/pages/setting-list", {
    pageTitle: "Cài Đặt Chung",
  });
};

module.exports.settingWebsiteInfo = async (req, res) => {
  const settingWebsiteInfo = await SettingWebsiteInfo.findOne({}) || {};

  res.render("./admin/pages/setting-website-info", {
    pageTitle: "Thông tin website",
    settingWebsiteInfo: settingWebsiteInfo,
  });
};

module.exports.settingWebsiteInfoPatch = async (req, res) => {
  if (req.files && req.files.logo) {
    // lấy phần tử đầu tiên trong marg rồi chấm đến path xong gán vào trong req.body tên là logo
    req.body.logo = req.files.logo[0].path;
  }
  if (req.files && req.files.favicon) {
    // lấy phần tử đầu tiên trong marg rồi chấm đến path xong gán vào trong req.body tên là favicon
    req.body.favicon = req.files.favicon[0].path;
  }

  //Tìm xem tồn tại bản ghi nào chưa
  const settingWebtiteInfo = await SettingWebsiteInfo.findOne({});

  // Nếu chưa thì tạo mới r lưu
  if (!settingWebtiteInfo) {
    const newRecord = new SettingWebsiteInfo(req.body); //Tạo mới bản ghi dựa trên model qua dữ liệu req.body
    await newRecord.save();
  }
  //Nếu có r thì update với bản có id giống id như kia
  else {
    await SettingWebsiteInfo.updateOne(
      {
        _id: settingWebtiteInfo.id,
      },
      req.body
    );
  }

  res.json({
    code: "success",
    message: "Cập nhật thành công",
  });
};

module.exports.settingAccountAdminList = async (req, res) => {
  const find = {
    deleted: false,
  };

  //Lọc theo trạng thái
  if (req.query.status) {
    find.status = req.query.status;
  }

  // Khai báo đối tượng tạm thời để chứa điều kiện ngày tháng
  const dateFilter = {};

  // 1. Xử lý Ngày Bắt đầu (dateFrom)
  if (req.query.startDate) {
    // Chuyển chuỗi ngày thành đối tượng Date (Lấy từ 00:00:00 của ngày đó)
    const startDate = new Date(req.query.startDate);

    // Áp dụng điều kiện $gte (Greater Than or Equal): createdAt >= startDate
    dateFilter.$gte = startDate;
  }

  // 2. Xử lý Ngày Kết thúc (dateTo)
  if (req.query.endDate) {
    const endDate = new Date(req.query.endDate);

    // Để bao gồm hết các bản ghi trong ngày cuối cùng, ta cộng thêm 1 ngày rồi trừ 1ms.
    endDate.setDate(endDate.getDate() + 1);
    endDate.setMilliseconds(endDate.getMilliseconds() - 1);

    // Áp dụng điều kiện $lte (Lesser Than or Equal): createdAt <= hết ngày endDate
    dateFilter.$lte = endDate;
  }

  // 3. Tích hợp điều kiện vào đối tượng FIND chính
  // Chỉ áp dụng nếu có ít nhất một ngày được chọn
  if (Object.keys(dateFilter).length > 0) {
    // Gán điều kiện đã xây dựng vào trường createdAt
    find.createdAt = dateFilter;
  }

  // START: LOGIC LỌC THEO NHÓM QUYỀN (ROLE) 
  if (req.query.roleId) {
    find.role = req.query.roleId; // Giả sử trường trong Model là 'roleId'
    // Hoặc nếu trường trong Model là 'role': find.role = req.query.roleId; 
  }

  //Tìm Kiếm
  if (req.query.keyword) {
    const keyword = req.query.keyword;
    // Tạo Regex để tìm kiếm không phân biệt hoa thường
    const keywordRegex = new RegExp(keyword, "i");

    // Áp dụng tìm kiếm trên nhiều trường bằng $or
    find.$or = [
      { email: keywordRegex },      // Tìm theo Mã đơn hàng
      { fullName: keywordRegex },    // Tìm theo Số điện thoại
      { phone: keywordRegex },    // Tìm theo Số điện thoại
    ];
  }

  //Phân trang
  const limitItem = 4;
  let page = 1;
  if (req.query.page && parseInt(req.query.page) > 0) {
    page = parseInt(req.query.page);
  }
  const skip = (page - 1) * limitItem;
  const totalRecord = await AccountsAdmin.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limitItem); //lam tròn lên
  // Gom thành đối tượng rồi trả ra ngoài giao diện
  const pageNation = {
    skip: skip,
    totalRecord: totalRecord,
    totalPage: totalPage,
  };
  //End phân trang

  const roleList = await Role.find({});

  const accountAdminList = await AccountsAdmin
    .find(find)
    .sort({
      createdAt: "desc",
    })
    .limit(limitItem)
    .skip(skip);

  // lấy chức năng phân quyền của tài khoản
  for (const item of accountAdminList) {
    if (item.role) {
      const roleInfo = await Role.findOne({
        _id: item.role,
      });
      if (roleInfo) {
        //đã được gắn thêm thuộc tính roleName trong vòng lặp
        item.roleName = roleInfo.name;
      }
    }
  }

  res.render("./admin/pages/setting-account-admin-list", {
    pageTitle: "Tài khoản quản trị",
    accountAdminList: accountAdminList,
    roleList: roleList,
    pageNation: pageNation,

  });
};

module.exports.settingAccountAdminCreate = async (req, res) => {
  const roleList = await Role.find({
    deleted: false,
  });


  res.render("./admin/pages/setting-account-admin-create", {
    pageTitle: "Tạo tài khoản quản trị",
    roleList: roleList,
  });
};

module.exports.settingAccountAdminCreatePost = async (req, res) => {
  try {
    const exitAccount = await AccountsAdmin.findOne({
      email: req.body.email,
    });

    if (exitAccount) {
      res.json({
        code: "error",
        message: "Email đã tồn tịa trong hệ thống",
      });
      return;
    }

    req.body.createdBy = req.account.id;
    req.body.updatedBy = req.account.id;
    req.body.avatar = req.file ? req.file.path : "";

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    req.body.password = await bcrypt.hash(req.body.password, salt);
    // Store hash in your password DB

    const newAccount = new AccountsAdmin(req.body);
    await newAccount.save();


    res.json({
      code: "success",
      message: "Tạo tài khoản thành công",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Tạo tài khoản không thành công",
    });
  }
};

//Trang Xóa danh mục (xóa mềm)
module.exports.settingAccountAdmiDeletePatch = async (req, res) => {
  try {
    const id = req.params.id;

    await AccountsAdmin.deleteOne(
      {
        _id: id,
      }
    ); // lưa bản ghi vào csdl

    res.json({
      code: "success",
      message: "Xóa thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

//làm trang cập nhật Trng quản trị ()
module.exports.settingAccountAdmiEdit = async (req, res) => {
  try {
    const id = req.params.id;

    const accountDetail = await AccountsAdmin.findOne({
      _id: id,
      deleted: false,
    });

    if (!accountDetail) {
      res.redirect(`/${pathAdmin}/setting/account-admin/list`);
      return;
    }

    //Tìm Danh sách Nhóm quyền
    const roleList = await Role.find({
      deleted: false,
    });

    res.render("admin/pages/setting-account-admin-edit", {
      pageTitle: "Chỉnh sửa tài khoản quản trị",
      roleList: roleList,
      accountDetail: accountDetail,
    });
  } catch (error) {
    res.redirect(`/${pathAdmin}/setting/account-admin/list`);
  }
};

module.exports.settingAccountAdmiEditPatch = async (req, res) => {
  try {
    const id = req.params.id;

    const accountDetail = await AccountsAdmin.findOne({
      _id: id,
      deleted: false,
    });

    if (!accountDetail) {
      res.json({
        code: "error",
        message: "Bản ghi bị lỗi",
      });
      return;
    }

    //Tìm xem có email nhập vào có giống email nào trong csdl ko
    const exitsEmail = await AccountsAdmin.findOne({
      _id: { $ne: id },
      email: req.body.email,
    });

    if (exitsEmail) {
      res.json({
        code: "error",
        message: "Email đã tồn tại trong hệ thống",
      });
      return;
    }

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      req.body.password = await bcrypt.hash(req.body.password, salt);
    } else {
      delete req.body.password;
    }

    //Kiểm tra xem ng dùng có thay đổi avatar ko
    req.body.updatedBy = req.account.id;
    if (req.file) {
      req.body.avatar = req.file.path;
    } else {
      delete req.body.avatar;
    }

    await AccountsAdmin.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body
    );


    res.json({
      code: "success",
      message: "Cập nhật tài khoản thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Cập nhật lỗi",
    });
  }
};

module.exports.settinRoleList = async (req, res) => {
  const find = {
    deleted: false,
  };

  //// <--- LẤY keyword từ query string
  if (req.query.keyword) {
    const keyword = req.query.keyword.trim(); // Không slugify
    const keywordRegex = new RegExp(keyword, "i");
    find.name = keywordRegex; // tìm theo name
  }

  if (req.query.keyword) {
    const keyword = req.query.keyword.trim();
    // Tạo Regex để tìm kiếm không phân biệt hoa thường
    const keywordRegex = new RegExp(keyword, "i");

    // Áp dụng tìm kiếm trên nhiều trường bằng $or
    find.$or = [
      { name: keywordRegex },
      { description: keywordRegex }
    ];
  }

  const roleList = await Role
    .find(find)
    .sort({
      createdAt: "desc"
    });

  res.render("./admin/pages/setting-role-list", {
    pageTitle: "Nhóm quyền",
    roleList: roleList,
  });
};

module.exports.settingRoleCreate = async (req, res) => {
  res.render("./admin/pages/setting-role-create", {
    pageTitle: "Tạo nhóm quyền",
    permissionsList: permissionsList,
  });
};

module.exports.settingRoleCreatePost = async (req, res) => {
  try {
    req.body.createdBy = req.account.id;
    req.body.updatedBy = req.account.id;

    const newRecord = new Role(req.body);
    await newRecord.save();

    res.json({
      code: "success",
      message: "Tạo nhóm quyền thành công!"
    })
  } catch (error) {
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!"
    })
  }


};

module.exports.settingRoleEdit = async (req, res) => {
  try {
    const id = req.params.id;

    const roleDetail = await Role.findOne({
      _id: id,
      deleted: false
    })

    if (!roleDetail) {
      res.redirect(`/${pathAdmin}/setting/role/list`);
      return;
    }

    res.render('admin/pages/setting-role-edit', {
      pageTitle: "Chỉnh sửa nhóm quyền",
      permissionsList: permissionsList,
      roleDetail: roleDetail
    })
  } catch (error) {
    res.redirect(`/${pathAdmin}/setting/role/list`);
  }

};

module.exports.settingRoleEditPatch = async (req, res) => {
  try {
    const id = req.params.id;
    const roleDetail = await Role.findOne({ _id: id, deleted: false });

    if (!roleDetail) {
      // ... (xử lý lỗi)
      return;
    }

    // 1. LẤY DỮ LIỆU TỪ BODY VÀ KIỂM TRA MẢNG QUYỀN (permissions)
    // Nếu req.body.permissions là undefined (vì không có checkbox nào được chọn),
    // ta mặc định gán nó là một mảng rỗng [].
    const permissionsNew = req.body.permissions || [];

    // 2. CHUẨN BỊ DỮ LIỆU CẬP NHẬT
    const dataUpdate = {
      name: req.body.name,
      description: req.body.description,
      permissions: Array.isArray(permissionsNew) ? permissionsNew : [permissionsNew], // Đảm bảo luôn là mảng
      updatedBy: req.account.id,
      updatedAt: Date.now()
    };

    // Nếu frontend chỉ gửi 1 quyền, Express có thể không nhận nó dưới dạng mảng. 
    // Do đó, cần kiểm tra và chuyển đổi (ví dụ: nếu chỉ chọn 1 quyền, req.body.permissions là string).

    // 3. THỰC HIỆN CẬP NHẬT
    await Role.updateOne({ _id: id, deleted: false }, dataUpdate);

    res.json({
      code: "success",
      message: "Cập nhật nhóm quyền thành công!"
    });

  } catch (error) {
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ hoặc lỗi server!"
    });
  }
};

//Trang Xóa danh mục (xóa mềm)
module.exports.settingRoleDeletePatch = async (req, res) => {
  try {
    const id = req.params.id;

    await Role.updateOne(
      {
        _id: id,
      },

      {
        deleted: true,
        deletedBy: req.account.id, // Cập nhật id ai là người tạo
        deletedAt: Date.now(), // Cập nhật giờ
      }
    ); // lưa bản ghi vào csdl

    res.json({
      code: "success",
      message: "Xóa thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

//Xóa nhiều bản ghi
module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;

    switch (option) {
      case "delete":
        await AccountsAdmin.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: true, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        return res.json({
          code: "success",
          message: " Hành Động Xóa thành công!",
        });

      case "active":
      case "inactive":
        await AccountsAdmin.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { status: option }
        );
        return res.json({
          code: "success",
          message: " Cập nhật trạng thái thành công!",
        });

      case "initial":
        await AccountsAdmin.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { status: option }
        );
        return res.json({
          code: "success",
          message: " Cập nhật trạng thái thành công!",
        });

      default:
        return res.json({
          code: "error",
          message: "Hành động không hợp lệ!",
        });
    }

  } catch (error) {
    res.json({
      code: "error",
      message: "Hành Động không hợp lệ",
    });
  }
};


