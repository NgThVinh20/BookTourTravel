const route = require("express").Router();
const contactControllers = require("../../controllers/client/contact.controllers");

route.post("/create", contactControllers.createPost);

module.exports = route;
