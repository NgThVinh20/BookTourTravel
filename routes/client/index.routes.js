const route = require('express').Router();
const tourRouter = require('./tour.routes');
const homeRouter = require('./home.routes');
const cartRouter = require('./cart.routes');
const contactRouter = require('./contact.routes');
const categorytRouter = require('./category.routes');
const searchRouter = require('./search.routes');
const orderRouter = require('./order.routes');

const settingMiddleware = require('../../middlewares/client/setting.middleware');
const CategoryMiddleware = require('../../middlewares/client/category.middleware');

//Thay vì viết vào từng router viết ở đây khi chạy vẫn chạy qua mdw trước
route.use(settingMiddleware.websiteInfo);
route.use(CategoryMiddleware.categoryClientList);

route.use('/', homeRouter);

route.use('/tour', tourRouter);

route.use('/cart', cartRouter);

route.use('/contact', contactRouter);

route.use('/category', categorytRouter);

route.use('/search', searchRouter);

route.use('/order', orderRouter);

module.exports = route;
