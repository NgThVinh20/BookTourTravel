const mongoose = require("mongoose"); // <--- THÊM DÒNG NÀY
var moment = require("moment"); // require
const AccountsAdmin = require("../../models/accounts-admin.model");
const Category = require("../../models/category.model");
const categoryHelper = require("../../helpers/category.helper");
const City = require("../../models/city.model");
const National = require("../../models/national.model");
const Tour = require("../../models/tour.model");
const { pathAdmin } = require("../../config/variable.config");
const slugify = require("slugify");

//Trang Tour
module.exports.tourList = async (req, res) => {
  //Đối tượng chưa bị xóa
  const find = {
    deleted: false,
  };

  //Lọc theo trạng thái
  if (req.query.status) {
    find.status = req.query.status;
  }

  //Lọc theo người tạo
  if (req.query.createdBy) {
    find.createdBy = req.query.createdBy;
  }
  //Lọc theo Start Date tạo
  const dataFilter = {};
  if (req.query.startDate) {
    //Dùng moment.js để chuyển chuỗi ngày từ query về đối tượng Date chuẩn của JS:
    const startDate = moment(req.query.startDate).toDate();
    dataFilter.$gte = startDate;
  }

  //loc theo End Date
  if (req.query.endDate) {
    //Dùng moment.js để chuyển chuỗi ngày từ query về đối tượng Date chuẩn của JS:
    const endDate = moment(req.query.endDate).toDate();
    dataFilter.$lte = endDate;
    //$lte là nhỏ hơn
    //Nghĩa là chỉ lấy bản ghi có createdAt <= startDate.
  }

  // đối tượng dateFilter phải có ít nhất 1 keys thì mới lặp
  if (Object.keys(dataFilter).length > 0) {
    find.createdAt = dataFilter;
  }

  //Hiển thị các Danh Mục ra file pug
  //Tìm ra các danh mục có trong csdl
  const categoryList = await Category.find({
    deleted: false,
  });
  // gọi hàm buildCategoryTree
  const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");

  // Lọc theo danh mục
  if (req.query.categoryId) {
    // Kiểm tra xem người dùng có chọn danh mục nào không
    const selectedCategoryId = req.query.categoryId;

    // 1. Lấy và xử lý danh mục con (childIds)
    const childrenObjects = await categoryHelper.getCategoryChild(
      selectedCategoryId
    );
    const childIds = childrenObjects.map((item) => item.id.toString());

    // 2. Chuẩn bị mảng tổng
    const allCategoryIds = [selectedCategoryId, ...childIds];

    // 3. CHUYỂN ĐỔI TẤT CẢ ID SANG KIỂU OBJECTID
    const allObjectIds = allCategoryIds.map((id) => {
      if (mongoose.Types.ObjectId.isValid(id)) {
        return new mongoose.Types.ObjectId(id);
      }
      return id;
    });

    // 4. Xây dựng điều kiện lọc cuối cùng vào đối tượng FIND
    find.category = { $in: allObjectIds };

    // Kiểm tra điều kiện truy vấn (Chỉ log đối tượng find, không truy vấn database)
    //console.log("Điều kiện FIND cuối cùng:", find);
  }

  // Lọc theo Mức Giá
  if (req.query["price-range"]) {
    // 1. Kiểm tra tham số 'price-range'
    const rangeString = req.query["price-range"]; // Ví dụ: "2000000-4000000"

    // Kiểm tra nếu giá trị là chuỗi rỗng thì bỏ qua
    if (rangeString && rangeString !== "") {
      const priceRange = rangeString.split("-"); // Tách chuỗi thành mảng: ["2000000", "4000000"]

      const minPrice = parseInt(priceRange[0]); // Giá trị Min (0, 2000000, 4000000, 8000000)
      const maxPrice = parseInt(priceRange[1]); // Giá trị Max (2000000, 4000000, 8000000, 0)

      const priceFilter = {};

      // 2. Xử lý Giới hạn dưới ($gte)
      if (!isNaN(minPrice) && minPrice >= 0) {
        // Đảm bảo minPrice là số hợp lệ
        priceFilter.$gte = minPrice; // Lớn hơn hoặc bằng
      }

      // 3. Xử lý Giới hạn trên ($lte)
      // Nếu maxPrice > 0, nghĩa là có giới hạn trên (ví dụ: 4tr hoặc 8tr)
      if (!isNaN(maxPrice) && maxPrice > 0) {
        priceFilter.$lte = maxPrice; // Nhỏ hơn hoặc bằng
      }

      // 4. Áp dụng điều kiện giá vào đối tượng FIND
      if (Object.keys(priceFilter).length > 0) {
        // Giả sử tên trường giá trong Model Tour là 'price'
        find.priceNewAdult = priceFilter;
      }
    }
  }

  // Tìm kiếm
  if (req.query.keyword) {
    const keyword = slugify(req.query.keyword);
    const keywordRegex = new RegExp(keyword, "i"); //Tìm kiếm bằng chuỗi Regex
    find.slug = keywordRegex;
  }
  //End tìm kiếm

  //Phân trang
  const limitItem = 4;
  let page = 1;
  if (req.query.page && parseInt(req.query.page) > 0) {
    page = parseInt(req.query.page);
  }
  const skip = (page - 1) * limitItem;
  const totalRecord = await Tour.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limitItem); //lam tròn lên
  // Gom thành đối tượng rồi trả ra ngoài giao diện
  const pageNation = {
    skip: skip,
    totalRecord: totalRecord,
    totalPage: totalPage,
  };
  //End phân trang

  // Danh sách Tài Khoản Admin
  const accountAdminList = await AccountsAdmin.find({});

  //Hiển thị TourList
  const tourList = await Tour.find(find)
    .sort({
      position: "desc",
    })
    .limit(limitItem)
    .skip(skip);

  for (const item of tourList) {
    if (item.createdBy) {
      // tìm một bản ghi
      const infoAccount = await AccountsAdmin.findOne({
        _id: item.createdBy,
      });
      if (infoAccount) {
        item.createdByFullName = infoAccount.fullName;
      }
    }

    if (item.updatedBy) {
      // tìm một bản ghi
      const infoAccount = await AccountsAdmin.findOne({
        _id: item.updatedBy,
      });
      if (infoAccount) {
        item.updatedByFullName = infoAccount.fullName;
      }
    }

    item.createdAtFormat = moment(item.createdAt).format("HH:mm - DD/MM/YYYY"); // moment cho truyền giá trị đầu vào
    item.updatedAtFormat = moment(item.updatedAt).format("HH:mm - DD/MM/YYYY"); // moment cho truyền giá trị đầu vào
  }

  res.render("admin/pages/tour-list", {
    pageTitle: "Quản lý tour",
    tourList: tourList,
    accountAdminList: accountAdminList,
    categoryList: categoryTree,
    pageNation: pageNation,
  });
};

module.exports.tourCreate = async (req, res) => {
  const categoryList = await Category.find({
    deleted: false,
  });

  const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");

  const cityList = await City.find({});

  const nationalList = await National.find({});

  res.render("admin/pages/tour-create", {
    pageTitle: "Tạo tour",
    categoryList: categoryTree,
    cityList: cityList,
    nationalList: nationalList,
  });
};

module.exports.tourCreatePost = async (req, res) => {
  //Trước khi thực hiện tạo tour Kiểm tra xem khi chạy qua auth.middleware có bao gồm permissions là "tour-create" không
  // if (!req.permissions.includes("tour-create")) {
  //   res.json({
  //     code: "error",
  //     message: "Không có quyển truy cập",
  //   });
  //   return;
  // }

  //Sử lí phần position
  if (req.body.position) {
    req.body.position = parseInt(req.body.position);
  } else {
    const totalRecord = await Tour.countDocuments({});
    req.body.position = totalRecord + 1;
  }

  //Sử lý các dụng chuỗi về dạng number lưu trong csdl
  //Sử lý avatar
  if (req.files && req.files.avatar && req.files.avatar.length > 0) {
    //hàm map có tác dụng tạo 1 mảng mới rồi trả về cái gì mk muốn
    req.body.avatar = req.files.avatar[0].path;
  } else {
    req.body.avatar = ""; // xóa đi để csdl ko update mà vẫn dữ bản cũ
  }

  //lấy mảng images
  if (req.files && req.files.images && req.files.images.length > 0) {
    req.body.images = req.files.images.map((item) => item.path);
  } else {
    req.body.images = []; // xóa đi để csdl ko update mà vẫn dữ bản cũ
  }
  req.body.priceAdult = req.body.priceAdult ? parseInt(req.body.priceAdult) : 0;
  req.body.priceChildren = req.body.priceChildren
    ? parseInt(req.body.priceChildren)
    : 0;
  req.body.priceBaby = req.body.priceBaby ? parseInt(req.body.priceBaby) : 0;

  req.body.priceNewAdult = req.body.priceNewAdult
    ? parseInt(req.body.priceNewAdult)
    : req.body.priceNewAdult;
  req.body.priceNewChildren = req.body.priceNewChildren
    ? parseInt(req.body.priceNewChildren)
    : req.body.priceNewChildren;
  req.body.priceNewBaby = req.body.priceNewBaby
    ? parseInt(req.body.priceNewBaby)
    : req.body.priceNewBaby;

  req.body.stockAdult = req.body.stockAdult ? parseInt(req.body.stockAdult) : 0;
  req.body.stockChildren = req.body.stockChildren
    ? parseInt(req.body.stockChildren)
    : 0;
  req.body.stockBaby = req.body.stockBaby ? parseInt(req.body.stockBaby) : 0;

  req.body.locations = req.body.locations ? JSON.parse(req.body.locations) : [];

  if (typeof req.body.locationsEnd === "string") {
    req.body.locationsEnd = JSON.parse(req.body.locationsEnd);
  } else {
    req.body.locationsEnd = [];
  }

  req.body.departureDate = req.body.departureDate
    ? new Date(req.body.departureDate)
    : null;
  req.body.schedules = req.body.schedules ? JSON.parse(req.body.schedules) : [];

  req.body.createdBy = req.account.id;
  req.body.updatedBy = req.account.id;

  const newRecord = await Tour(req.body);
  await newRecord.save();
  // console.log(newRecord);

  res.json({
    code: "success",
    message: "Tạo tour thành công!",
  });
};

module.exports.tourTrash = async (req, res) => {
  try {
    //Đối tượng  bị xóa
    const find = {
      deleted: true,
    };

    // Tìm kiếm
    if (req.query.keyword) {
      const keyword = slugify(req.query.keyword);
      const keywordRegex = new RegExp(keyword, "i"); //Tìm kiếm bằng chuỗi Regex
      find.slug = keywordRegex;
    }
    //End tìm kiếm
    // phân trang
    const limitItem = 4;
    let page = 1;
    if (req.query.page && parseInt(req.query.page) > 0) {
      page = parseInt(req.query.page);
    }
    const skip = (page - 1) * limitItem;
    const totalRecord = await Tour.countDocuments(find);
    const totalPage = Math.ceil(totalRecord / limitItem);
    const pageNation = {
      skip: skip,
      totalRecord: totalRecord,
      totalPage: totalPage,
    };
    const tourList = await Tour.find(find).sort({
      position: "desc",
    });

    for (const item of tourList) {
      if (item.createdBy) {
        // tìm một bản ghi
        const infoAccount = await AccountsAdmin.findOne({
          _id: item.createdBy,
        });
        if (infoAccount) {
          item.createdByFullName = infoAccount.fullName;
        }
      }

      if (item.deletedBy) {
        // tìm một bản ghi
        const infoAccount = await AccountsAdmin.findOne({
          _id: item.deletedBy,
        });
        if (infoAccount) {
          item.deletedByFullName = infoAccount.fullName;
        }
      }

      item.createdAtFormat = moment(item.createdAt).format(
        "HH:mm - DD/MM/YYYY"
      ); // moment cho truyền giá trị đầu vào
      item.updatedAtFormat = moment(item.updatedAt).format(
        "HH:mm - DD/MM/YYYY"
      ); // moment cho truyền giá trị đầu vào
    }

    res.render("admin/pages/tour-trash", {
      pageTitle: "Thùng rác tour",
      tourList: tourList,
      pageNation: pageNation,
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Xóa bản ghi lỗi!",
    });
  }
};

module.exports.tourEdit = async (req, res) => {
  try {
    const id = req.params.id;

    const tourDetail = await Tour.findOne({
      _id: id,
      deleted: false,
    });

    if (tourDetail.departureDate) {
      tourDetail.departureDateFormat = moment(tourDetail.departureDate).format(
        "YYYY-MM-DD"
      );
    }

    const categoryList = await Category.find({
      deleted: false,
    });

    const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");

    const cityList = await City.find({});

    const nationalList = await National.find({});

    res.render("admin/pages/tour-edit", {
      pageTitle: "Chỉnh sửa tour",
      tourDetail: tourDetail,
      categoryList: categoryTree,
      cityList: cityList,
      nationalList: nationalList,
    });
  } catch (error) {
    res.redirect(`/${pathAdmin}/tour/list`);
  }
};

module.exports.tourEditPatch = async (req, res) => {
  try {
    const id = req.params.id;

    //Sử lí phần position
    if (req.body.position) {
      req.body.position = parseInt(req.body.position);
    } else {
      const totalRecord = await Tour.countDocuments({});
      req.body.position = totalRecord + 1;
    }

    //Sử lý avatar
    if (req.files && req.files.avatar && req.files.avatar.length > 0) {
      //hàm map có tác dụng tạo 1 mảng mới rồi trả về cái gì mk muốn
      req.body.avatar = req.files.avatar[0].path;
    } else {
      delete req.body.avatar; // xóa đi để csdl ko update mà vẫn dữ bản cũ
    }

    //lấy mảng images
    if (req.files && req.files.images && req.files.images.length > 0) {
      req.body.images = req.files.images.map((item) => item.path);
    } else {
      delete req.body.images; // xóa đi để csdl ko update mà vẫn dữ bản cũ
    }

    req.body.priceAdult = req.body.priceAdult
      ? parseInt(req.body.priceAdult)
      : 0;
    req.body.priceChildren = req.body.priceChildren
      ? parseInt(req.body.priceChildren)
      : 0;
    req.body.priceBaby = req.body.priceBaby ? parseInt(req.body.priceBaby) : 0;

    req.body.priceNewAdult = req.body.priceNewAdult
      ? parseInt(req.body.priceNewAdult)
      : req.body.priceNewAdult;
    req.body.priceNewChildren = req.body.priceNewChildren
      ? parseInt(req.body.priceNewChildren)
      : req.body.priceNewChildren;
    req.body.priceNewBaby = req.body.priceNewBaby
      ? parseInt(req.body.priceNewBaby)
      : req.body.priceNewBaby;

    req.body.stockAdult = req.body.stockAdult
      ? parseInt(req.body.stockAdult)
      : 0;
    req.body.stockChildren = req.body.stockChildren
      ? parseInt(req.body.stockChildren)
      : 0;
    req.body.stockBaby = req.body.stockBaby ? parseInt(req.body.stockBaby) : 0;

    req.body.locations = req.body.locations
      ? JSON.parse(req.body.locations)
      : [];

    req.body.locationsEnd = req.body.locationsEnd
      ? JSON.parse(req.body.locationsEnd)
      : [];

    req.body.departureDate = req.body.departureDate
      ? new Date(req.body.departureDate)
      : null;
    req.body.schedules = req.body.schedules
      ? JSON.parse(req.body.schedules)
      : [];

    req.body.updatedBy = req.account.id;

    await Tour.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body // là các dữ liệu fomat trên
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
module.exports.tourDeletePatch = async (req, res) => {
  try {
    const id = req.params.id;

    await Tour.updateOne(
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

//Trang Khôi phục tour (xóa mềm)
module.exports.tourUndoPatch = async (req, res) => {
  try {
    const id = req.params.id;

    await Tour.updateOne(
      {
        _id: id,
      },

      {
        deleted: false,
        deletedBy: req.account.id, // Cập nhật id ai là người tạo
        deletedAt: Date.now(), // Cập nhật giờ
      }
    ); // lưa bản ghi vào csdl

    res.json({
      code: "success",
      message: "Khôi phục thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

//Trang Xóa Cứng  tour (delete )
module.exports.tourDestroyPatch = async (req, res) => {
  try {
    const id = req.params.id;

    //Tìm hàm có bản ghi id giống trên r xóa
    await Tour.deleteOne({
      _id: id,
    });

    res.json({
      code: "success",
      message: "Đã xóa vĩnh viễn!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

//Chức năng xóa , hoặc khôi phục nhiều bản ghi
module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;

    switch (option) {
      //Chuyển trạng thái nhiều bản ghi
      case "active":
      case "inactive":
        await Tour.updateMany(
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

      //Khôi phục nhiều bản ghi
      case "undo":
        await Tour.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: false, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        res.json({
          code: "success",
          message: "Khôi phục thành công!",
        });
        break;

      //Xóa vĩnh viễn nhiều bản ghi
      case "destroy":
        await Tour.deleteMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: true, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        res.json({
          code: "success",
          message: "Xóa vĩnh viễn thành công!",
        });
        break;

      // xóa mềm chuyển vào thùng rác nhiều bản ghi
      case "delete":
        await Tour.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: true, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        res.json({
          code: "success",
          message: "Đã chuyển vào thùng rác!",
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
