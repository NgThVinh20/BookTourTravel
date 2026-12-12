const Contact = require("../../models/contact.model");
const { sendMail } = require('../../helpers/mail.helper');

module.exports.createPost = async (req, res) => {
  const { email, numberPhone } = req.body;

  const exitEmail = await Contact.findOne({
    deleted: false,
    email: email,
  });
  const newRecord = new Contact({
    email: email,
    numberPhone: numberPhone,
  });
  await newRecord.save();
  const emailClient = req.body.email;
  const title = "Xác nhận đăng ký email";
  const content = `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;line-height:1.6">
      <p>Xin chào,</p>

      <p>
        Chúng tôi đã <b>nhận được yêu cầu tư vấn</b> của bạn.
        Đội ngũ hỗ trợ sẽ <b>sớm liên hệ</b> với bạn trong thời gian sớm nhất.
      </p>

      <p style="background:#f8f9fa;padding:12px;border-left:4px solid #0d6efd">
        📞 Vui lòng chú ý điện thoại hoặc email để không bỏ lỡ thông tin tư vấn.
      </p>

      <p>
        Trân trọng,<br/>
        <b>Đội ngũ Tư vấn Du lịch</b>
      </p>
    </div>
`;
  sendMail(emailClient, title, content);
  res.json({
    code: "success",
    message: "Đăng ký email thành công",
  });
};
