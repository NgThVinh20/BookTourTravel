// 1.4. Tích hợp giao diện trang Tổng quan
const route = require('express').Router();
const dashboardControllers = require('../../controllers/admin/dashboard.controllers');

route.get('/', dashboardControllers.dashboard);

route.post('/revenue-chart', dashboardControllers.revenueChartPost);

module.exports = route;
