const { generateRandomNumber } = require('../../helpers/generate.helper');
const Tour = require('../../models/tour.model');
const Order = require('../../models/order.model');
const City = require('../../models/city.model');
const { paymentMethodList, paymentStatusList, statusList } = require('../../config/variable.config');
const moment = require('moment');
const axios = require('axios'); // npm install axios
const CryptoJS = require('crypto-js'); // npm install crypto-js
const { sortObject } = require('../../helpers/sort.helper');
const { sendMail } = require('../../helpers/mail.helper');

module.exports.createPost = async (req, res) => {
  try {
    //Mã đơn hàng
    req.body.code = 'OD' + generateRandomNumber(10);
    if (req.body.code)
      //thềm phần kiểm tra nhỡ mã trùng lặp
      //End Mã đơn hàng

      //Tạm tính
      req.body.subTotal = 0;

    //Danh sách Tour
    for (const item of req.body.items) {
      const itemInfo = await Tour.findOne({
        _id: item.tourId,
        deleted: false,
        status: 'active',
      });
      if (itemInfo) {
        //Thêm giá
        item.priceNewAdult = itemInfo.priceNewAdult;
        item.priceNewChildren = itemInfo.priceNewChildren;
        item.priceNewBaby = itemInfo.priceNewBaby;

        //Tạm tính
        req.body.subTotal += item.quantityAdult * item.priceNewAdult + item.quantityChildren * item.priceNewChildren + item.quantityBaby * item.priceNewBaby;

        // //Thêm ngày khởi hành
        item.departureDate = itemInfo.departureDate;

        //Cập nhật lại số lượng còn lại của Tour (Số lượng ban đầu trừ đi số lượng đã đặt)
        await Tour.updateOne(
          {
            _id: item.tourId,
          },
          {
            stockAdult: itemInfo.stockAdult - item.quantityAdult,
            stockChildren: itemInfo.stockChildren - item.quantityChildren,
            stockBaby: itemInfo.stockBaby - item.quantityBaby,
          }
        );
      }
    }
    //End Danh sách Tour

    //Thanh Toán

    //Tạm tính
    //Giảm giá
    req.body.discount = 0;
    //Tổng tiền
    req.body.total = req.body.subTotal - req.body.discount;
    //End Thanh Toán

    //Trạng thái thanh toán
    req.body.paymentStatus = 'unpaid'; //unpaid : chưa thanh toán , paid : đã thanh toán

    //Trạng thái đơn hàng
    req.body.status = 'initial'; //Khởi tạo

    //Lưu dữ liệu vào csdl
    const newRecord = new Order(req.body);
    await newRecord.save();

    // Lấy thông tin chi tiết tour cho email
    let tourDetails = '';
    for (const item of newRecord.items) {
      const tourInfo = await Tour.findOne({
        _id: item.tourId,
      });
      if (tourInfo) {
        tourDetails += `
          <tr>
            <td>${tourInfo.name}</td>
            <td>${item.quantityAdult} người lớn, ${item.quantityChildren} trẻ em, ${item.quantityBaby} em bé</td>
            <td>${(item.quantityAdult * item.priceNewAdult + item.quantityChildren * item.priceNewChildren + item.quantityBaby * item.priceNewBaby).toLocaleString('vi-VN')} VND</td>
          </tr>
        `;
      }
    }

    // Gửi email xác nhận
    const email = req.body.email;
    const title = 'Xác nhận đặt tour thành công';
    const content = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Xác nhận đặt tour thành công</h2>
        <p>Bạn đã đặt tour thành công. Dưới đây là chi tiết đơn hàng:</p>

        <h3>Thông tin đơn hàng</h3>
        <p><strong>Mã đơn hàng:</strong> ${newRecord.code}</p>
        <p><strong>Ngày đặt:</strong> ${moment(newRecord.createdAt).format('DD/MM/YYYY HH:mm')}</p>
        <p><strong>Email:</strong> ${newRecord.email}</p>
        <p><strong>Số điện thoại:</strong> ${newRecord.phone}</p>

        <h3>Chi tiết tour</h3>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd;">
          <thead>
            <tr style="background-color: #f2f2f2;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Tên tour</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Số lượng</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Giá</th>
            </tr>
          </thead>
          <tbody>
            ${tourDetails}
          </tbody>
        </table>

        <h3>Tóm tắt thanh toán</h3>
        <p><strong>Tạm tính:</strong> ${newRecord.subTotal.toLocaleString('vi-VN')} VND</p>
        <p><strong>Giảm giá:</strong> ${newRecord.discount.toLocaleString('vi-VN')} VND</p>
        <p><strong>Tổng tiền:</strong> ${newRecord.total.toLocaleString('vi-VN')} VND</p>
        <p><strong>Trạng thái thanh toán:</strong> ${newRecord.paymentStatus === 'unpaid' ? 'Chưa thanh toán' : 'Đã thanh toán'}</p>
        <p><strong>Trạng thái đơn hàng:</strong> ${newRecord.status === 'initial' ? 'Khởi tạo' : newRecord.status}</p>
        <h3>Thông tin thanh toán</h3>
        <p><strong>Phương thức thanh toán:</strong> ${paymentMethodList.find(item => item.value === newRecord.paymentMethod)?.label || 'N/A'}</p>
        <p>Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!</p>
        <p>Nếu có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi.</p>
      </div>
    `;
    sendMail(email, title, content);
    res.json({
      code: 'success',
      message: 'Đặt hàng thành công',
      orderCode: req.body.code,
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 'error',
      message: 'Đặt hàng không thành công!',
    });
  }
};

module.exports.success = async (req, res) => {
  const { orderCode, phone } = req.query;

  const orderDetail = await Order.findOne({
    code: orderCode,
    phone: phone,
  });

  if (!orderCode) {
    res.redirect('/');
    return;
  }
  //Làm phương thức thanhh toán
  orderDetail.paymentMethodName = paymentMethodList.find((item) => item.value == orderDetail.paymentMethod).label;
  //làm Trạng thái thanh toán
  orderDetail.paymentStatusName = paymentStatusList.find((item) => item.value == orderDetail.paymentStatus).label;
  //Trạng thái
  orderDetail.statusName = statusList.find((item) => item.value == orderDetail.status).label;

  //Ngày đặt
  orderDetail.createdAtFormat = moment(orderDetail.createdAt).format('HH:mm - DD/MM/YYYY');

  //Lấy ra avatar , tên , ngày khởi hành , khởi hành tại của từng Tour
  for (const item of orderDetail.items) {
    const tourInfo = await Tour.findOne({
      _id: item.tourId,
    });
    if (tourInfo) {
      item.avatar = tourInfo.avatar;
      item.name = tourInfo.name;
      item.slug = tourInfo.slug;
      item.departureDateFormat = moment(item.departureDate).format('DD/MM/YYYY');
      const city = await City.findOne({
        _id: item.locationFrom,
      });
      item.cityName = city.name;
    }
  }

  res.render('client/pages/order-success', {
    pageTitle: 'Đặt hàng thành công',
    orderDetail: orderDetail,
  });
};

module.exports.paymentZaloPay = async (req, res) => {
  const { orderCode, phone } = req.query;

  const orderDetail = await Order.findOne({
    code: orderCode,
    phone: phone,
  });

  if (!orderCode) {
    res.redirect('/');
    return;
  }

  // APP INFO
  const config = {
    app_id: process.env.ZALOPAY_APPID,
    key1: process.env.ZALOPAY_KEY1,
    key2: process.env.ZALOPAY_KEY2,
    endpoint: `${process.env.ZALOPAY_DOMAIN}/v2/create`,
  };
  //Zalopay sẽ call đến đường link này
  //Nhưng link này là ở dưới localhost nên chỉ máy mk dùng được
  //Phải dùng đường link online
  //Tức là khi thanh toán xong zalopay sẽ chuyển về trang này
  const embed_data = {
    redirecturl: `${process.env.WEBSITE_DOMAIN}/order/success?orderCode=${orderCode}&phone=${phone}`,
  };

  const items = [{}];
  const transID = Math.floor(Math.random() * 1000000);
  const order = {
    app_id: config.app_id,
    app_trans_id: `${moment().format('YYMMDD')}_${transID}`, // translation missing: vi.docs.shared.sample_code.comments.app_trans_id
    app_user: `${phone}-${orderCode}`,
    app_time: Date.now(), // miliseconds
    item: JSON.stringify(items),
    embed_data: JSON.stringify(embed_data),
    amount: orderDetail.total,
    description: `Thanh toán đơn hàng ${orderCode}`,
    bank_code: '',
    //link kết quả trả về với phương thức là pt post tức là controller payment-zalopay-result sẽ cập nhật các thứ cần cập nhật
    callback_url: `${process.env.WEBSITE_DOMAIN}/order/payment-zalopay-result`,
  };

  // appid|app_trans_id|appuser|amount|apptime|embeddata|item
  //Dùng để mã hóa đơn hàng trước khi gửi lên hệ thống của nó
  const data = config.app_id + '|' + order.app_trans_id + '|' + order.app_user + '|' + order.amount + '|' + order.app_time + '|' + order.embed_data + '|' + order.item;
  order.mac = CryptoJS.HmacSHA256(data, config.key1).toString();

  //call API
  const response = await axios.post(config.endpoint, null, { params: order });
  if (response.data.return_code == 1) {
    res.redirect(response.data.order_url);
  }
};

module.exports.paymentZaloPayResultPost = async (req, res) => {
  const config = {
    key2: process.env.ZALOPAY_KEY2,
  };

  let result = {};

  try {
    let dataStr = req.body.data;
    let reqMac = req.body.mac;

    let mac = CryptoJS.HmacSHA256(dataStr, config.key2).toString();

    // kiểm tra callback hợp lệ (đến từ ZaloPay server)
    if (reqMac !== mac) {
      // callback không hợp lệ
      result.return_code = -1;
      result.return_message = 'mac not equal';
    } else {
      // thanh toán thành công
      // merchant cập nhật trạng thái cho đơn hàng
      let dataJson = JSON.parse(dataStr, config.key2);
      const [phone, orderCode] = dataJson.app_user.split('-');
      await Order.updateOne(
        {
          phone: phone,
          code: orderCode,
        },
        {
          paymentStatus: 'paid',
        }
      );

      result.return_code = 1;
      result.return_message = 'success';
    }
  } catch (ex) {
    result.return_code = 0; // ZaloPay server sẽ callback lại (tối đa 3 lần)
    result.return_message = ex.message;
  }

  // thông báo kết quả cho ZaloPay server
  res.json(result);
};

module.exports.paymentVnPayPay = async (req, res) => {
  const { phone, orderCode } = req.query;

  const orderDetail = await Order.findOne({
    code: orderCode,
    phone: phone,
  });

  if (!orderDetail) {
    res.redirect('/');
    return;
  }

  let date = new Date();
  let createDate = moment(date).utcOffset(7).format('YYYYMMDDHHmmss');

  let ipAddr = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || req.connection.socket.remoteAddress;

  let tmnCode = process.env.VNPAY_TMNCODE;
  let secretKey = process.env.VNPAY_SECRET_KEY;
  let vnpUrl = process.env.VNPAY_URl;
  let returnUrl = `${process.env.WEBSITE_DOMAIN}/order/payment-vnpay-result`;
  let orderId = `${phone}-${orderCode}-${Date.now()}`;
  let amount = orderDetail.total;
  let bankCode = '';

  let locale = 'vn';
  if (locale === null || locale === '') {
    locale = 'vn';
  }
  let currCode = 'VND';
  let vnp_Params = {};
  vnp_Params['vnp_Version'] = '2.1.0';
  vnp_Params['vnp_Command'] = 'pay';
  vnp_Params['vnp_TmnCode'] = tmnCode;
  vnp_Params['vnp_Locale'] = locale;
  vnp_Params['vnp_CurrCode'] = currCode;
  vnp_Params['vnp_TxnRef'] = orderId;
  vnp_Params['vnp_OrderInfo'] = 'Thanh toan cho ma GD:' + orderId;
  vnp_Params['vnp_OrderType'] = 'other';
  vnp_Params['vnp_Amount'] = amount * 100;
  vnp_Params['vnp_ReturnUrl'] = returnUrl;
  vnp_Params['vnp_IpAddr'] = ipAddr;
  vnp_Params['vnp_CreateDate'] = createDate;
  if (bankCode !== null && bankCode !== '') {
    vnp_Params['vnp_BankCode'] = bankCode;
  }

  vnp_Params = sortObject(vnp_Params);

  let querystring = require('qs');
  let signData = querystring.stringify(vnp_Params, { encode: false });
  let crypto = require('crypto');
  let hmac = crypto.createHmac('sha512', secretKey);
  let signed = hmac.update(new Buffer(signData, 'utf-8')).digest('hex');
  vnp_Params['vnp_SecureHash'] = signed;
  vnpUrl += '?' + querystring.stringify(vnp_Params, { encode: false });

  res.redirect(vnpUrl);
};

module.exports.paymentVnPayResult = async (req, res) => {
  let vnp_Params = req.query;

  let secureHash = vnp_Params['vnp_SecureHash'];

  delete vnp_Params['vnp_SecureHash'];
  delete vnp_Params['vnp_SecureHashType'];

  vnp_Params = sortObject(vnp_Params);

  let secretKey = 'OZDM25D0QI7VJJ4YNLZVJWFMRQMTLD3T';

  let querystring = require('qs');
  let signData = querystring.stringify(vnp_Params, { encode: false });
  let crypto = require('crypto');
  let hmac = crypto.createHmac('sha512', secretKey);
  let signed = hmac.update(new Buffer(signData, 'utf-8')).digest('hex');

  if (secureHash === signed) {
    //Kiem tra xem du lieu trong db co hop le hay khong va thong bao ket qua
    if (vnp_Params['vnp_TransactionStatus'] == '00' && vnp_Params['vnp_ResponseCode'] == '00') {
      const [phone, orderCode] = vnp_Params['vnp_TxnRef'].split('-');
      await Order.updateOne(
        {
          phone: phone,
          code: orderCode,
        },
        {
          paymentStatus: 'paid',
        }
      );
      //Chuyển dẫn sang trang thành công
      res.redirect(`${process.env.WEBSITE_DOMAIN}/order/success?orderCode=${orderCode}&phone=${phone}`);
    }
  } else {
    res.render('success', { code: '97' });
  }
};
