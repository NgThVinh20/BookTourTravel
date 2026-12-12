const Category = require("../../models/category.model");
const Tour = require("../../models/tour.model"); // ../ đi ra khỏi thư mục client ../ đi ra tmuc controllers xong đi vào thư mục
const City = require("../../models/city.model");
const moment = require("moment");

module.exports.detail = async (req, res) => {
  const slug = req.params.slug;

  const tourDetail = await Tour.findOne({
    slug: slug,
    deleted: false,
    status: "active",
  });

  if (!tourDetail) {
    res.redirect("/");
    return;
  }

  //Breadcrumb
  const breadcrumb = [];

  if (tourDetail.category) {
    const category = await Category.findOne({
      _id: tourDetail.category,
      status: "active",
      deleted: false,
    });

    if (category.parent) {
      const categoryParent = await Category.findOne({
        _id: category.parent,
        status: "active",
        deleted: false,
      });

      if (categoryParent) {
        breadcrumb.push({
          name: categoryParent.name,
          slug: categoryParent.slug,
          avatar: categoryParent.avatar,
        });
      }
    }
    if (category) {
      breadcrumb.push({
        name: category.name,
        slug: category.slug,
        avatar: category.avatar,
      });
    }
  }

  breadcrumb.push({
    name: tourDetail.name,
    slug: tourDetail.slug,
    avatar: tourDetail.avatar,
  });
  //End Breadcrumb

  //format time
  if (tourDetail.departureDate) {
    tourDetail.departureDateFormat = moment(tourDetail.departureDate).format(
      "DD/MM/YYYY"
    );
  }
  //End format time

  //Lấy trường locations
  if (tourDetail.locations) {
    tourDetail.locationsDetail = await City.find({
      _id: { $in: tourDetail.locations },
    });
  }
  //End Lấy trường locations
  //console.log(tourDetail);
  res.render(
    "client/pages/tour-detail", //là file tour-detial.pug
    {
      pageTitle: tourDetail.name,
      breadcrumb: breadcrumb,
      tourDetail: tourDetail,
    }
  );
};

module.exports.cart = async (req, res) => {
  const tourList = await Tour.find({}); //thêm từ khóa await để chờ đợi cái này làm việc xong
  // và từ khóa await đi cùng từ khóa async
  // console.log(tourList);

  res.render(
    "client/pages/tour-cart", //là file tour-detial.pug
    {
      pageTitle: "Giỏ hàng Tour ",
      tourList: tourList,
    }
  );
};
