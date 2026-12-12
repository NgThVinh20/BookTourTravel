const Category = require("../models/category.model");

//buildCategoryTree
const buildCategoryTree = (categories, parentId_ = "") => {
  const tree = []; // Tạo mảng chứa danh mục con

  categories.forEach((item) => {
    if (item.parent === parentId_) {
      const children = buildCategoryTree(categories, item.id);
      tree.push({
        id: item.id,
        name: item.name,
        slug: item.slug,
        children: children,
      });
    }
  });
  return tree;
};
module.exports.buildCategoryTree = buildCategoryTree;

const getCategoryChild = async (parentId) => {
  // Mảng lưu trữ TẤT CẢ danh mục con
  let result = [];

  // 1. Truy vấn các danh mục con trực tiếp (cấp 1)
  const childList = await Category.find({
    status: "active",
    parent: parentId, // Tìm con trực tiếp
    deleted: false,
  });

  // 2. Lặp qua danh mục con cấp 1
  for (const item of childList) {
    // Thêm danh mục con cấp 1 vào kết quả
    result.push({
      id: item.id,
      name: item.name,
      slug: item.slug,
    });

    // 3. Gọi đệ quy để lấy các danh mục con SÂU HƠN của item
    const deepChildren = await getCategoryChild(item.id);

    // 4. NỐI (concat) kết quả từ các cấp sâu hơn vào mảng chính
    result = result.concat(deepChildren);
  }

  // 5. Trả về toàn bộ danh mục con tìm được
  return result;
};
module.exports.getCategoryChild = getCategoryChild;
