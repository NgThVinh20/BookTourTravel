const Contact = require("../../models/contact.model");
const moment = require("moment");

module.exports.contactList = async (req, res) => {
  const find = {
    deleted: false
  };

  const dateFilter = {};

  if (req.query.startDate) {
    const startDate = new Date(req.query.startDate);
    dateFilter.$gte = startDate;
  }

  if (req.query.endDate) {
    const endDate = new Date(req.query.endDate);
    endDate.setDate(endDate.getDate() + 1);
    endDate.setMilliseconds(endDate.getMilliseconds() - 1);
    dateFilter.$lte = endDate;
  }

  if (Object.keys(dateFilter).length > 0) {
    find.createdAt = dateFilter;
  }

  if (req.query.keyword) {
    const keyword = req.query.keyword;
    const keywordRegex = new RegExp(keyword, "i");
    find.$or = [
      { email: keywordRegex },
    ];
  }

  const limitItem = 4;
  let page = 1;
  if (req.query.page && parseInt(req.query.page) > 0) {
    page = parseInt(req.query.page);
  }
  const skip = (page - 1) * limitItem;
  const totalRecord = await Contact.countDocuments(find);
  const totalPage = Math.ceil(totalRecord / limitItem);
  const pageNation = {
    skip: skip,
    totalRecord: totalRecord,
    totalPage: totalPage,
  };

  const contactList = await Contact
    .find(find)
    .sort({
      createdAt: "desc",
    })
    .limit(limitItem)
    .skip(skip);

  for (const item of contactList) {
    item.createdAtFormat = moment(item.createdAt).format("HH:mm - DD/MM/YYYY");
  }

  res.render("admin/pages/contact-list", {
    pageTitle: "Thông tin liên hệ",
    contactList: contactList,
    pageNation: pageNation
  });
};

module.exports.contactDeletePatch = async (req, res) => {
  try {
    const id = req.params.id;
    await Contact.deleteOne(
      {
        _id: id,
      }
    );
    res.json({
      code: "success",
      message: "Xóa thành công!",
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};

module.exports.changeMultiPatch = async (req, res) => {
  try {
    const { option, ids } = req.body;
    console.log(req.body);

    switch (option) {
      case "delete":
        await Contact.updateMany(
          {
            _id: { $in: ids },
          },
          {
            deleted: true,
            deletedBy: req.account.id,
            deletedAt: Date.now()
          }
        );
        res.json({
          code: "success",
          message: "Xóa thành công!",
        });
        break;

      default:
        res.json({
          code: "error",
          message: "Hành động không hợp lệ!",
        });
        break;
    }
  } catch (error) {
    res.json({
      code: "error",
      message: "Bản ghi không hợp lệ",
    });
  }
};
