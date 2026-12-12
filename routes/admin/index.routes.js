const route = require('express').Router();
const accountRoutes = require('./account.routes'); //Trang Đăng Nhập
const dashboardRoutes = require('./dashboard.routes'); //Trang dashboard
const categorydRoutes = require('./category.routes'); //Trang category
const tourRoutes = require('./tour.routes'); //Trang Tour
const orderRoutes = require('./order.routes');
const userRoutes = require('./user.routes');
const contactRoutes = require('./contact.routes');
const settingRoutes = require('./setting.routes');
const profileRoutes = require('./profile.routes');
const uploadRoutes = require('./upload.routes');
const authMiddleware = require('../../middlewares/admin/auth.middleware');

route.use('/account', accountRoutes);

route.use('/dashboard', authMiddleware.verifyToken, dashboardRoutes);

route.use('/category', authMiddleware.verifyToken, categorydRoutes);

route.use('/tour', authMiddleware.verifyToken, tourRoutes);

route.use('/order', authMiddleware.verifyToken, orderRoutes);

route.use('/user', authMiddleware.verifyToken, userRoutes);

route.use('/contact', authMiddleware.verifyToken, contactRoutes);

route.use('/setting', authMiddleware.verifyToken, settingRoutes);

route.use('/profile', authMiddleware.verifyToken, profileRoutes);

route.use('/upload', authMiddleware.verifyToken, uploadRoutes);

// Các đường truy cập khác sẽ báo lỗi
route.use((req, res) => {
  res.render('./admin/pages/error-404', {
    pageTitle: '404 Not Found',
  });
});

module.exports = route;
