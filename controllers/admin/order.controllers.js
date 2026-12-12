const Tour = require("../../models/tour.model");
const Order = require("../../models/order.model");
const City = require("../../models/city.model");
const { sendMail } = require('../../helpers/mail.helper');
const {
  paymentMethodList,
  paymentStatusList,
  statusList,
  pathAdmin,
} = require("../../config/variable.config");
const moment = require("moment");

//Trang Đơn Hàng
module.exports.orderList = async (req, res) => {
  const find = {
    deleted: false,
  };

  //lọc theo trạng thái
  if (req.query.status) {
    find.status = req.query.status; // Ví dụ: find = { deleted: false, status: 'done' }
  }

  //Lọc theo Start Date tạo
  const dataFilter = {};
  if (req.query.startDate) {
    //Dùng moment.js để chuyển chuỗi ngày từ query về đối tượng Date chuẩn của JS:
    const startDate = moment(req.query.startDate).toDate();
    dataFilter.$gte = startDate;
    //$gte là lớn hơn
    //Nghĩa là chỉ lấy bản ghi có createdAt >= startDate.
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
  // dataFilter = {
  //   $gte: startDate, // ngày bắt đầu
  //   $lte: endDate    // ngày kết thúc
  // };

  //Lọc theo phương thức thanh toán
  if (req.query.paymentMethod) {
    find.paymentMethod = req.query.paymentMethod;
  }

  //Lọc theo trạng thái Thanh Toán
  if (req.query.paymentStatus) {
    find.paymentStatus = req.query.paymentStatus;
  }

  //Tìm Kiếm
  if (req.query.keyword) {
    const keyword = req.query.keyword;
    // Tạo Regex để tìm kiếm không phân biệt hoa thường
    const keywordRegex = new RegExp(keyword, "i");

    // Áp dụng tìm kiếm trên nhiều trường bằng $or
    find.$or = [
      { code: keywordRegex },
      { phone: keywordRegex }
    ];
  }
  //End tìm kiếm

  //Phân trang
  const limitItem = 3;
  let page = 1;
  if (req.query.page && parseInt(req.query.page) > 0) {
    page = parseInt(req.query.page);
  }
  const skip = (page - 1) * limitItem;
  const totalRecord = await Order.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limitItem); //lam tròn lên
  // Gom thành đối tượng rồi trả ra ngoài giao diện
  const pageNation = {
    skip: skip,
    totalRecord: totalRecord,
    totalPage: totalPage,
  };
  //End phân trang

  const orderList = await Order
    .find(find)
    .sort({
      position: "asc",
    })
    .limit(limitItem)
    .skip(skip);


  for (const orderDetail of orderList) {
    const paymentMethod = paymentMethodList.find(
      (item) => item.value == orderDetail.paymentMethod
    );
    orderDetail.paymentMethodName = paymentMethod ? paymentMethod.label : 'Unknown';

    // console.log(orderDetail.paymentMethodName)

    const paymentStatus = paymentStatusList.find(
      (item) => item.value == orderDetail.paymentStatus
    );
    orderDetail.paymentStatusName = paymentStatus ? paymentStatus.label : 'Unknown';

    orderDetail.statusInfo = statusList.find(
      (item) => item.value == orderDetail.status
    ) || { label: 'Unknown', value: 'unknown', color: 'gray' };

    orderDetail.createdAtTime = moment(orderDetail.createdAt).format("HH:mm");
    orderDetail.createdAtDate = moment(orderDetail.createdAt).format(
      "DD/MM/YYYY"
    );

    for (const item of orderDetail.items) {
      const tourInfo = await Tour.findOne({
        _id: item.tourId,
      });
      if (tourInfo) {
        item.avatar = tourInfo.avatar;
        item.name = tourInfo.name;
      }
    }
  }

  res.render("admin/pages/order-list", {
    pageTitle: "Quản lý đơn hàng",
    orderList: orderList,
    statusList: statusList,
    paymentMethodList: paymentMethodList,
    paymentStatusList: paymentStatusList,
    pageNation: pageNation,

  });
};

module.exports.orderEdit = async (req, res) => {
  try {
    const id = req.params.id;

    const orderDetail = await Order.findOne({
      _id: id,
      deleted: false,
    });

    if (!orderDetail) {
      res.redirect(`/${pathAdmin}/order/list`);
      return;
    }

    orderDetail.createdAtFormat = moment(orderDetail.createdAt).format(
      "YYYY-MM-DDTHH:mm"
    );

    for (const item of orderDetail.items) {
      const tourInfo = await Tour.findOne({
        _id: item.tourId,
      });
      if (tourInfo) {
        item.avatar = tourInfo.avatar;
        item.name = tourInfo.name;
        item.departureDateFormat = moment(item.departureDate).format(
          "DD/MM/YYYY"
        );

        const city = await City.findOne({
          _id: item.locationFrom,
        });
        item.cityName = city.name;
      }
    }
    res.render("admin/pages/order-edit", {
      pageTitle: `Đơn hàng: ${orderDetail.code}`,
      orderDetail: orderDetail,
      paymentMethodList: paymentMethodList,
      paymentStatusList: paymentStatusList,
      statusList: statusList,
    });
  } catch (error) {
    res.redirect(`/${pathAdmin}/order/list`);
  }
};

module.exports.editPatch = async (req, res) => {
  try {
    const id = req.params.id;
  
    await Order.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body
    );
    
    res.json({
      code: "success",
      message: "Cập nhật đơn hàng thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ!",
    });
  }
};

module.exports.deletePatch = async (req, res) => {
  try {
    const id = req.params.id;
    await Order.deleteOne(
      {
        _id: id,
      }
    );
    res.json({
      code: "success",
      message: "Xóa thành công!",
    });
    } catch (error) {
      res.json({
        code: "error",
        message: "Bản ghi không hợp lệ",
    })
  }
}

module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;

    switch (option) {
      case "confirm":
      case "cancel":
      case "done":
        await Order.updateMany(
          {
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
        await Order.updateMany(
          {
            _id: { $in: ids },
          },
          {
            deleted: true,
            deletedBy: req.account.id,
            deletedAt: Date.now()
          }
        );
        res.json({
          code: "success",
          message: "Đã xóa đơn hàng!",
        });
        break;
      default:
        res.json({
          code: "error",
          message: "Hành động không hợp lệ!",
        });
        break;
    }
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

