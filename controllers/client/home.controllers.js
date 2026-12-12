const Tour = require("../../models/tour.model");
const Category = require("../../models/category.model");
const moment = require("moment");
const categoryHelper = require("../../helpers/category.helper");

const getTourDataByCategory = async (categoryId) => {
  // Trả về một mảng các object dạng { id, name }. (Lưu ý: đảm bảo getCategoryChild hoạt động đúng)
  const categoryChildren = await categoryHelper.getCategoryChild(categoryId);

  // Lấy ra mảng chứa toàn bộ ID danh mục con (chúng ta chỉ cần ID để query tour).
  const categoryChildIds = categoryChildren.map((item) => item.id);

  // Tìm bản ghi Category
  const categoryInfo = await Category.findOne({
    _id: categoryId,
    deleted: false,
    status: "active",
  });

  let tourList = [];

  if (categoryInfo) {
    // Tìm bản ghi Tour
    tourList = await Tour.find({
      // Lấy cả ID danh mục cha và các ID danh mục con
      category: { $in: [categoryId, ...categoryChildIds] },
      deleted: false,
      status: "active",
    })
      .sort({
        position: "desc",
      })
      .limit(8);

    // Tính toán discount và format ngày
    for (const item of tourList) {
      item.discount = Math.floor(
        ((item.priceAdult - item.priceNewAdult) / item.priceAdult) * 100
      );

      if (item.departureDate) {
        item.departureDateFormat = moment(item.departureDate).format(
          "DD/MM/YYYY"
        );
      }
    }
  }

  // Trả về cả thông tin Category và danh sách Tour
  return {
    categoryInfo: categoryInfo,
    tourList: tourList,
  };
};

module.exports.home = async (req, res) => {
  // Section 2
  const tourListSection2 = await Tour.find({
    status: "active",
    deleted: false,
    featured : "true"
  })
    .sort({
      position: "desc",
    })
    .limit(6);

  for (const item of tourListSection2) {
    item.discount = Math.floor(
      ((item.priceAdult - item.priceNewAdult) / item.priceAdult) * 100
    );

    if (item.departureDate) {
      item.departureDateFormat = moment(item.departureDate).format(
        "DD/MM/YYYY"
      );
    }
  }
  //End Section 2

 

  // IDs Danh mục của bạn
  const categoryIdSection4 = "694122d8c6c54587ce92050e"; // Tour trong nước
  const categoryIdSection4N = "69412312c6c54587ce92052d"; // Tour Nước ngoài

  // Gọi hàm và nhận kết quả
  const dataSection4 = await getTourDataByCategory(categoryIdSection4);
  const dataSection4N = await getTourDataByCategory(categoryIdSection4N);

  res.render("client/pages/home", {
    pageTitle: "Trang Chủ",
    tourListSection2: tourListSection2,
    CategorySection4: dataSection4.categoryInfo,
    tourListSection4: dataSection4.tourList,
    CategorySection4N: dataSection4N.categoryInfo,
    tourListSection4N: dataSection4N.tourList,
  });
};
