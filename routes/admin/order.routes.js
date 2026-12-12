const route = require("express").Router();
const orderControllers = require("../../controllers/admin/order.controllers");

route.get("/list", orderControllers.orderList);

route.get("/edit/:id", orderControllers.orderEdit);

route.patch("/edit/:id", orderControllers.editPatch);
route.delete("/delete/:id", orderControllers.deletePatch);
route.patch('/change-multi', orderControllers.changeMultiPatch);
module.exports = route;
