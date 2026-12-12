const City = require("../../models/city.model");
const National = require("../../models/national.model");
const Tour = require("../../models/tour.model");
const moment = require("moment");
const slugify = require("slugify");

module.exports.list = async (req, res) => {
  try {
    //Danh sách thành Phố
    const cityList = await City.find({}).sort({
      name: "asc",
    });

    const nationalList = await National.find({});

    const find = {
      status: "active",
      deleted: false,
    };

    //Điểm đi
    if (req.query.locationFrom) {
      find.locations = { $in: [req.query.locationFrom] };
    }
    //End điểm đi

    //Điểm đến
    if (req.query.locationTo) {
       find.locationsEnd = { $in: [req.query.locationTo] };
    }
    //console.log(find.slug);
    //End Điểm đến

    if(req.query.nameTour){
      const nameTourSlug = slugify(req.query.nameTour);
      find.slug = new RegExp(nameTourSlug, "i");
    }


    //Ngày khởi hành
    if (req.query.departureDate) {
      //Dùng moment.js để chuyển chuỗi ngày từ query về đối tượng Date chuẩn của JS:
      const departureDate = new Date(req.query.departureDate);
      find.departureDate = departureDate;
    }
    //End Ngày khởi hành

    //Lọc theo số lượng hành khách
    //Người lớm
    if (req.query.stockAdult) {
      find.stockAdult = {
        $gte: parseInt(req.query.stockAdult),
      };
    }
    //Trẻ Em
    if (req.query.stockChildren) {
      find.stockChildren = {
        $gte: parseInt(req.query.stockChildren),
      };
    }
    //Em bé
    if (req.query.stockBaby) {
      find.stockBaby = {
        $gte: parseInt(req.query.stockBaby),
      };
    }
    //End Lọc theo số lượng người lớn

    //Lọc theo giá
    if (req.query.price) {
      //tách chuyển về mảng xong đó chuyển vể số nguyên xong đó phá vỡ cấu trúc mảng
      const [priceMin, priceMax] = req.query.price
        .split("-")
        .map((item) => parseInt(item));
      //Phá vỡ cấu trúc mảng lấy ra min và max
      find.priceNewAdult = {
        $gte: priceMin,
        $lte: priceMax,
      };
    }

    //End Lọc theo giá

    let sortOption = { position: "desc" };
    if (req.query.sort === "asc") {
      sortOption = { priceNewAdult: 1 };
    } else if (req.query.sort === "desc") {
      sortOption = { priceNewAdult: -1 };
    }

    const tourList = await Tour.find(find).sort(sortOption);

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

    res.render("client/pages/search", {
      pageTitle: "Trang kết quả tìm kiếm",
      cityList: cityList,
      tourList: tourList,
      nationalList: nationalList,
    });
  } catch (error) {
    res.redirect("/");
  }
};

