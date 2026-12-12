const categoryHelper = require("../../helpers/category.helper");
const Category = require("../../models/category.model");
const Tour = require("../../models/tour.model");
const City = require("../../models/city.model");
const National = require("../../models/national.model");
const moment = require("moment");

module.exports.list = async (req, res) => {
  const slug = req.params.slug;
  //console.log(slug);

  const categoryDetail = await Category.findOne({
    slug: slug,
    deleted: false,
    status: "active",
  });

  if (!categoryDetail) {
    res.redirect("/");
    return;
  }

  //Breadcrumb
  const breadcrumb = [];

  if (categoryDetail.parent) {
    const categoryParent = await Category.findOne({
      _id: categoryDetail.parent,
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

  breadcrumb.push({
    name: categoryDetail.name,
    slug: categoryDetail.slug,
    avatar: categoryDetail.avatar,
  });

  //End Breadcrumb

  //Danh sách Tour
  const categoryId = categoryDetail.id; //_id của Danh Mục Tour trong nước

  //Trả về một mảng các object dạng { id, name }.
  const categoryChild = await categoryHelper.getCategoryChild(categoryId);
  //Sau đó .map((item) => item.id) để lấy ra mảng chứa toàn bộ ID danh mục con (chúng ta chỉ cần ID để query tour).
  const categoryChildId = categoryChild.map((item) => item.id);

  //Tìm bản ghi
  let sortOption = { position: "desc" };
  if (req.query.sort === "asc") {
    sortOption = { priceNewAdult: 1 };
  } else if (req.query.sort === "desc") {
    sortOption = { priceNewAdult: -1 };
  }

  const tourList = await Tour.find({
    category: { $in: [categoryId, ...categoryChildId] },
    deleted: false,
    status: "active",
  })
    .sort(sortOption)
    .limit(8);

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
  //END Danh sách Tour theo dnah mục

  //Danh sách thành Phố
  const cityList = await City.find({}).sort({
    name: "asc",
  });

  //Danh sách thành Phố
  const nationalList = await National.find({}).sort({
    name: "asc",
  });

  //   console.log(cityList);
  res.render("client/pages/tour-list", {
    pageTitle: categoryDetail.name,
    categoryDetail: categoryDetail,
    breadcrumb: breadcrumb,
    tourList: tourList,
    cityList: cityList,
    nationalList: nationalList,
  });
};

