const Category = require("../../models/category.model");
const categoryHelper = require("../../helpers/category.helper");
const AccountsAdmin = require("../../models/accounts-admin.model");
var moment = require("moment"); // require
const { pathAdmin } = require("../../config/variable.config");
const slugify = require("slugify");
const Tour = require("../../models/tour.model");


//Trang Danh Mục
module.exports.List = async (req, res) => {
  const find = {
    deleted: false,
  };

  //Lọc theo trạng thái
  if (req.query.status) {
    find.status = req.query.status;
  }

  //Lọc theo người tạo
  if (req.query.createdBy) {
    find.createdBy = req.query.createdBy;
  }

  //Lọc theo ngày tạo
  const dataFilter = {};
  if (req.query.startDate) {
    const startDate = moment(req.query.startDate).toDate();
    dataFilter.$gte = startDate;
  }
  if (req.query.endDate) {
    const endDate = moment(req.query.endDate).toDate();
    dataFilter.$lte = endDate;
  }

  // đối tượng dateFilter phải có ít nhất 1 keys thì mới lặp
  if (Object.keys(dataFilter).length > 0) {
    find.createdAt = dataFilter;
  }
  // dataFilter = {
  //   $gte: startDate, // ngày bắt đầu
  //   $lte: endDate    // ngày kết thúc
  // };

  // lọc theo ô input
  if (req.query.keyword) {
    let regex = req.query.keyword.trim();
    regex = regex.replace(/\s+/g, " ");
    regex = slugify(regex);
    regex = new RegExp(regex, "i");
    find.slug = regex;
  }
  //lọc theo ô input

  //Phân trang
  const limitItem = 4;
  let page = 1;
  if (req.query.page && parseInt(req.query.page) > 0) {
    page = parseInt(req.query.page);
  }
  const skip = (page - 1) * limitItem;
  const totalRecord = await Category.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limitItem);
  const pagination = {
    skip: skip,
    totalRecord: totalRecord,
    totalPage: totalPage,
  };

  //End phân trang

  // tìm danh mục
  const categoryList = await Category.find(find)
    .sort({
      position: "desc",
    })
    .limit(limitItem)
    .skip(skip);

  for (const item of categoryList) {
    if (item.createdBy) {
      const infoAccount = await AccountsAdmin.findOne({
        _id: item.createdBy,
      });
      if (infoAccount) {
        item.createdByFullName = infoAccount.fullName;
        item.createdAtFormat = moment(item.createdAt).format(
          "HH:mm - DD/MM/YYYY"
        );
      }
    }

    if (item.updatedBy) {
      const infoAccount = await AccountsAdmin.findOne({
        _id: item.updatedBy,
      });
      if (infoAccount) {
        item.updatedByFullName = infoAccount.fullName;
        item.updatedAtFormat = moment(item.updatedAt).format(
          "HH:mm - DD/MM/YYYY"
        );
      }
    }
  }

  // Danh sách Tài Khoản Admin
  const accountAdminList = await AccountsAdmin.find({});
  res.render("admin/pages/category-list", {
    pageTitle: "Quản lý danh mục",
    categoryList: categoryList,
    accountAdminList: accountAdminList,
    pagination: pagination,
  });
};

module.exports.Create = async (req, res) => {
  const categoryList = await Category.find({
    deleted: false,
  });
  const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");
  res.render("admin/pages/category-create", {
    pageTitle: "Tạo danh mục",
    categoryList: categoryTree,
  });
};
module.exports.CreatePost = async (req, res) => {
  if (req.file) {
    req.body.avatar = req.file.path;
  } else {
    req.body.avatar = "";
  }
  if (req.body.position) {
    req.body.position = parseInt(req.body.position);
  } else {
    const record = await Category.findOne({}).sort({
      position: "desc",
    });
    if (record) {
      req.body.position = record.position + 1;
    } else {
      req.body.position = 1;
    }
  }

  req.body.createdBy = req.account.id;
  const newRecord = new Category(req.body);
  await newRecord.save();
  res.json({
    code: "success",
    message: "Tạo danh mục thành công ",
  });
};

module.exports.Edit = async (req, res) => {
  try {
    const id = req.params.id;
    const categoryDetail = await Category.findOne({
      _id: id,
      deleted: false,
    });
    if (!categoryDetail) {
      res.redirect(`/${pathAdmin}/category/list`);
      return;
    }
    const categoryList = await Category.find({
      deleted: false,
    });
    const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");
    res.render("admin/pages/category-edit", {
      pageTitle: "Chỉnh sửa danh mục",
      categoryList: categoryTree,
      categoryDetail: categoryDetail,
    });
  } catch (error) {
    res.redirect(`/${pathAdmin}/category/list`);
  }
};

module.exports.editPatch = async (req, res) => {
  try {
    const id = req.params.id;
    const categoryDetail = await Category.findOne({
      _id: id,
      deleted: false,
    });
    if (!categoryDetail) {
      res.json({
        code: "error",
        message: "Danh mục không tồn tại!",
      });
      return;
    }
    if (req.file) {
      req.body.avatar = req.file.path;
    } else {
      req.body.avatar = "";
    }
    if (req.body.position) {
      req.body.position = parseInt(req.body.position);
    } else {
      const record = await Category.findOne({}).sort({
        position: "desc",
      });
      if (record) {
        req.body.position = record.position + 1;
      } else {
        req.body.position = 1;
      }
    }
    req.body.updatedBy = req.account.id;

    await Category.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body
    );

    res.json({
      code: "success",
      message: "Cập nhật thành công ",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

//Trang Xóa danh mục (xóa mềm)
module.exports.deletePatch = async (req, res) => {
  try {
    const id = req.params.id;
    // kiểm tra danh mục có tour
    const toursCount = await Tour.countDocuments({
      category: id,
      deleted: false
    });

    // Kiểm tra danh mục có danh mục con
    const subcategoriesCount = await Category.countDocuments({
      parent: id,
      deleted: false
    });

    if (toursCount > 0 || subcategoriesCount > 0) {
      res.json({
        code: "error",
        message: "Không thể xóa danh mục vì có tour hoặc danh mục con!"
      });
      return;
    }

    await Category.updateOne(
      {
        _id: id,
      },

      {
        deleted: true,
        deletedBy: req.account.id, 
        deletedAt: Date.now(), 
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

module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;
    switch (option) {
      case "active":
      case "inactive":
        await Category.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { status: option }
        );
        res.json({
          code: "success",
          message: "Cập nhật trạng thái thành công!",
        });
        break;

      case "delete":
        // kiểm tra danh mục có tour
        const toursCount = await Tour.countDocuments({
          category: { $in: ids },
          deleted: false
        });

        // Kiểm tra danh mục có danh mục con
        const subcategoriesCount = await Category.countDocuments({
          parent: { $in: ids },
          deleted: false
        });

        if (toursCount > 0 || subcategoriesCount > 0) {
          res.json({
            code: "error",
            message: "Không thể xóa danh mục vì có tour hoặc danh mục con!"
          });
          return;
        }
        await Category.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: true, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        res.json({
          code: "success",
          message: "Xóa thành công!",
        });
        break;

      default:
        res.json({
          code: "error",
          message: "Hành động không hợp lệ!",
        });
        break;
    }

    res.json({
      code: "success",
      message: "Cập nhật trạng thái thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};
