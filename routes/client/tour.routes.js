const route = require("express").Router();
const tourControllers = require("../../controllers/client/tour.controllers");

//route.get("/", tourControllers.list);
route.get("/detail/:slug", tourControllers.detail); // tạo đường dẫn sang trang Chi tiêt Tour
route.get("/cart", tourControllers.cart);
module.exports = route;
