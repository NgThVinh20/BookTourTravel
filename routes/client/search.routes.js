const route = require("express").Router();

const searchController = require("../../controllers/client/search.controllers");

route.get("/", searchController.list);

module.exports = route;
