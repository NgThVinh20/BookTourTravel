module.exports.pathAdmin = 'admin123';

module.exports.permissionsList = [
  {
    label: 'Xem Trang Tổng Quan',
    value: 'dashboard-view',
  },
  {
    label: 'Xem Danh Mục',
    value: 'category-view',
  },
  {
    label: 'Tạo Danh Mục',
    value: 'category-create',
  },
  {
    label: 'Sửa Danh Mục',
    value: 'category-edit',
  },
  {
    label: 'Xóa Danh Mục',
    value: 'category-delete',
  },
  {
    label: 'Xem Tour',
    value: 'tour-view',
  },
  {
    label: 'Tạo Tour',
    value: 'tour-create',
  },
  {
    label: 'Sửa Tour',
    value: 'tour-edit',
  },
  {
    label: 'Xóa Tour',
    value: 'tour-delete',
  },
  {
    label: 'Thùng rác Tour',
    value: 'tour-trash',
  },
  {
    label: 'Khôi phục tour',
    value: 'tour-undo',
  },
  {
    label: 'Xoá vĩnh viễn tour',
    value: 'tour-destroy',
  },
  {
    label: 'Xem đơn hàng',
    value: 'order-view',
  },
  {
    label: 'Xoá đơn hàng',
    value: 'order-delete',
  },
  {
    label: 'Sửa đơn hàng',
    value: 'order-edit',
  },
  {
    label: 'Xem thông tin liên hệ',
    value: 'contact-view',
  },
  {
    label: 'Xoá thông tin liên hệ',
    value: 'contact-delete',
  },
  {
    label: 'Chỉnh sửa Thông tin website',
    value: 'website-edit',
  },

  {
    label: 'Xem tài khoản quản trị',
    value: 'account-admin-view',
  },
  {
    label: 'Tạo tài khoản quản trị',
    value: 'account-admin-create',
  },
  {
    label: 'Sửa tài khoản quản trị',
    value: 'account-admin-edit',
  },
  {
    label: 'Xoá tài khoản quản trị',
    value: 'account-admin-delete',
  },
  {
    label: 'Xem Nhóm Quyền',
    value: 'role-view',
  },
  {
    label: 'Tạo Nhóm Quyền',
    value: 'role-create',
  },
  {
    label: 'Sửa Nhóm Quyền',
    value: 'role-edit',
  },
  {
    label: 'Xoá Nhóm Quyền',
    value: 'role-delete',
  },


];

module.exports.paymentMethodList = [
  {
    label: 'Tiền Mặt',
    value: 'money',
  },
  {
    label: 'Chuyển khoản',
    value: 'bank',
  },
  {
    label: 'Zalo pay',
    value: 'zalopay',
  },
  {
    label: 'VNPay',
    value: 'vnpay',
  },
];

module.exports.paymentStatusList = [
  {
    label: 'Chưa thanh toán!',
    value: 'unpaid',
  },
  {
    label: 'Đã thanh toán',
    value: 'paid',
  },
];

module.exports.statusList = [
  {
    label: 'Khởi tạo',
    value: 'initial',
    color: 'orange',
  },
  {
    label: 'Xác nhận',
    value: 'confirm',
    color: 'green',
  },
  {
    label: 'Hoàn thành',
    value: 'done',
    color: 'green',
  },
  {
    label: 'Đã Hủy',
    value: 'cancel',
    color: 'red',
  },
];

const discount = [
  {
    code:'abc',
    value:"10%"
  },
  {
    code:'bcd',
    value:"20%"
  }

]