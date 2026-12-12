const Order = require("../../models/order.model")
const slugify = require("slugify");

module.exports.userList = async (req, res) => {
  const find = {
    deleted: false
  }
  //Lọc theo trạng thái
  if (req.query.status) {
    find.status = req.query.status;
  }

  // Đặt khối code này sau khi khởi tạo const find = { deleted: false };

  // Khởi tạo đối tượng tạm thời để giữ điều kiện ngày tháng
  const dateFilter = {};

  // 1. Xử lý Ngày Bắt đầu (startDate)
  if (req.query.startDate) {
    // Chuyển chuỗi ngày từ Frontend (ví dụ: "2025-10-25") thành đối tượng Date
    const startDate = new Date(req.query.startDate);

    // Áp dụng điều kiện: createdAt >= startDate
    dateFilter.$gte = startDate;
  }

  // 2. Xử lý Ngày Kết thúc (endDate)
  if (req.query.endDate) {
    // Chuyển chuỗi ngày từ Frontend thành đối tượng Date
    const endDate = new Date(req.query.endDate);

    // Để đảm bảo lấy hết các bản ghi trong ngày cuối cùng,
    // ta thêm 1 ngày rồi trừ 1 millisecond.
    endDate.setDate(endDate.getDate() + 1);
    endDate.setMilliseconds(endDate.getMilliseconds() - 1);

    // Áp dụng điều kiện: createdAt <= hết ngày endDate
    dateFilter.$lte = endDate;
  }

  // 3. Tích hợp điều kiện vào đối tượng FIND chính
  // Chỉ thêm vào find nếu người dùng đã chọn ít nhất một ngày
  if (Object.keys(dateFilter).length > 0) {
    find.createdAt = dateFilter;
    /* Kết quả có thể là:
       find = {
         deleted: false,
         createdAt: { $gte: [Date Object], $lte: [Date Object] }
       }
    */
  }

  if (req.query.keyword) {
    const keyword = req.query.keyword.trim(); // Chỉ cắt khoảng trắng thừa
    const keywordRegex = new RegExp(keyword, "i");

    find.$or = [
      { email: keywordRegex },      // Tìm chuỗi gốc trong Email
      { phone: keywordRegex },     // Tìm chuỗi gốc trong Phone
      { fullName: keywordRegex },  // Tìm chuỗi gốc trong Tên
      // HOẶC nếu bạn có trường slug cho tên, hãy dùng:
      // { slug: new RegExp(slugify(keyword), "i") }
    ];
    // Loại bỏ slugify(req.query.keyword) ở đầu khối if.
  }

  //End tìm kiếm

  //Phân trang
  const limitItem = 4;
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

  const userList = await Order
    .find(find)
    .limit(limitItem)
    .skip(skip);

  
  res.render('./admin/pages/user-list',
    {
      pageTitle: "Quản lý người dùng",
      userList: userList,
      pageNation: pageNation
    }
  )
}

module.exports.deleteList = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await Order.findOne({
      _id: id,
      deleted: false
    });

    if (!user) {
      return res.json({
        code: "error",
        message: "Người dùng không tồn tại"
      });
    }

    await Order.updateOne({
      _id: id
    }, {
      deleted: true,
      deletedBy: req.account.id,
      deletedAt: new Date()
    });

    res.json({
      code: "success",
      message: "Đã xóa người dùng thành công"
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Có lỗi xảy ra"
    });
  }
}

module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;

    switch (option) {
      //Chuyển trạng thái nhiều bản ghi
      case "active":
      case "inactive":
        await Order.updateMany(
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
      // xóa mềm chuyển vào thùng rác nhiều bản ghi
      case "delete":
        await Order.updateMany(
          {
            //Tìm tất cả bản ghi trong bảng
            _id: { $in: ids },
          },
          { deleted: true, deletedBy: req.account.id, deletedAt: Date.now() }
        );
        res.json({
          code: "success",
          message: "Xóa thành công!",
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
