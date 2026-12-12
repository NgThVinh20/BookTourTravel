const route = require("express").Router();
const categoryControllers = require("../../controllers/client/category.controllers");

route.get("/:slug", categoryControllers.list);

module.exports = route;
