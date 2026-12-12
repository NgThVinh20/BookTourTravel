const Order = require('../../models/order.model');
const AccountAdmin = require('../../models/accounts-admin.model');
const Tour = require('../../models/tour.model');
var moment = require("moment"); // require
//Trang Tổng Quan
module.exports.dashboard = async (req, res) => {
  const overview = {
    totalAdmin: 0,
    totalOrder: 0,
    totalRevenue: 0,
  };

  overview.totalAdmin = await AccountAdmin.countDocuments({
    deleted: false,
  });
  const orderList = await Order.find({
    deleted: false,
    status: { $in: ['initial', 'confirm', 'done'] }
  }).sort({
    createdAt: -1,
  });
  const newOrder = orderList.slice(0, 2);

  overview.totalOrder = orderList.length;
  overview.totalRevenue = orderList.reduce(
    (total, item) => total + item.total,
    0
  );

  // duyệt từng đơn hàng
  for (const order of newOrder) {
    // duyệt từng tour trong đơn
    for (const item of order.items) {
      if (item.tourId) {
        const tourDetail = await Tour.findById(item.tourId);

        if (tourDetail) {
          item.tourName = tourDetail.name;
          item.avatar = tourDetail.avatar;
        }
      }
    }
    order.createdAtDay = moment(order.createdAt).format("DD/MM/YYYY"); 
    order.createdAthour = moment(order.createdAt).format("HH:mm"); 
}
  res.render(
    'admin/pages/dashboard', 
    {
      pageTitle: 'Tổng Quan',
      overview: overview,
      newOrder: newOrder,
    }
  );
};

module.exports.revenueChartPost = async (req, res) => {
  //console.log(req.body);

  const { currentMonth, currentYear, previousMonth, previousYear, arrayDay } = req.body;

  //Truy vấn tất cả đơn hàng trong tháng hiện tại
  const orderCurrentMonth = await Order.find({
    deleted: false,
    createdAt: {
      $gte: new Date(currentYear, currentMonth - 1, 1),
      //<= 31 tức nhỏ hơn ngày m1 của tháng 11
      $lte: new Date(currentYear, currentMonth, 1),
    },
  });
  //console.log(orderCurrentMonth);

  //Truy vấn tất cả đơn hàng trong tháng trước
  const orderPreviosMonth = await Order.find({
    deleted: false,
    createdAt: {
      $gte: new Date(previousYear, previousMonth - 1, 1),
      //<= 31 tức nhỏ hơn ngày m1 của tháng 11
      $lte: new Date(previousYear, previousMonth, 1),
    },
  });
  // console.log(orderCurrentMonth);
  // console.log(orderPreviosMonth);

  //Tạo mảng doanh thu cho từng ngày
  const dataMonthCurrent = [];
  const dataMonthPrevious = [];
  for (const day of arrayDay) {
    //Tính doanh thu theo ngày của tháng hiện tại
    let revenueCurrent = 0;
    for (const order of orderCurrentMonth) {
      let orderDate = new Date(order.createdAt).getDate();
      if (orderDate == day) {
        revenueCurrent += order.total;
      }
    }
    dataMonthCurrent.push(revenueCurrent);

    //Tính doanh thu theo ngày của tháng Trước
    let revenuePrevious = 0;
    for (const order of orderPreviosMonth) {
      let orderDate = new Date(order.createdAt).getDate();
      if (orderDate == day) {
        revenuePrevious += order.total;
      }
    }

    dataMonthPrevious.push(revenuePrevious);
  }

  // console.log(dataMonthCurrent);
  // console.log(dataMonthPrevious);

  res.json({
    code: 'success',
    message: 'Thành công',
    dataMonthCurrent: dataMonthCurrent,
    dataMonthPrevious: dataMonthPrevious,
  });
};
