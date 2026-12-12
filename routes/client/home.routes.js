const route = require('express').Router();
const homeControllers = require('../../controllers/client/home.controllers');


route.get('/', homeControllers.home)


module.exports = route;