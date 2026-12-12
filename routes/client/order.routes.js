const route = require('express').Router();
const orderControllers = require('../../controllers/client/order.controllers');

route.post('/create', orderControllers.createPost);

route.get('/success', orderControllers.success);

route.get('/payment-zalopay', orderControllers.paymentZaloPay);

route.post('/payment-zalopay-result', orderControllers.paymentZaloPayResultPost);

route.get('/payment-vnpay', orderControllers.paymentVnPayPay);

route.get('/payment-vnpay-result', orderControllers.paymentVnPayResult);

module.exports = route;
