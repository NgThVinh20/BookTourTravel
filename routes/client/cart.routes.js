const route = require("express").Router();
const cartControllers = require("../../controllers/client/cart.controllers");

route.get("/", cartControllers.cart);

route.post("/detail", cartControllers.detail);

module.exports = route;
