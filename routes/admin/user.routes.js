const route = require('express').Router();
const userControllers = require('../../controllers/admin/user.controllers');

route.get('/list', userControllers.userList) 
route.patch('/delete/:id', userControllers.deleteList) 
route.patch('/change-multi', userControllers.changeMultiPatch);
module.exports = route ;