const Category = require("../../models/category.model");
const categoryHelper = require("../../helpers/category.helper");

module.exports.categoryClientList = async (req, res, next) => {
  //Tìm ra các danh mục có trong csdl
  const categoryList = await Category.find({
    deleted: false,
    status: "active",
  }).sort({
    position: "desc",
  });

  // 2. Gọi hàm buildCategoryTree để chuyển sang dạng cây
  const categoryTree = categoryHelper.buildCategoryTree(categoryList, "");
  //3. Gắn dữ liệu vào res.locals để view có thể dùng
  res.locals.categoryList = categoryTree;

  // 4. Chuyển tiếp cho middleware/route tiếp theo
  next();
};
