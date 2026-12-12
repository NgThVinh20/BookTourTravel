# WebDuLich

Website đặt tour du lịch được xây dựng bằng Node.js, Express, MongoDB và Pug. Hệ thống hỗ trợ người dùng tìm kiếm tour, đặt tour và quản trị viên quản lý tour, đơn hàng, tài khoản cùng hệ thống phân quyền.

## Công nghệ sử dụng

- Node.js
- Express.js
- MongoDB và Mongoose
- Pug Template Engine
- JWT và Cookie Authentication
- Joi Validation
- BcryptJS
- Cloudinary và Multer
- Nodemailer
- ZaloPay và VNPay
- TinyMCE
- FilePond

## Chức năng chính

### Phía khách hàng

- Xem danh sách tour.
- Xem chi tiết tour.
- Tìm kiếm tour.
- Lọc tour theo danh mục, địa điểm và khoảng giá.
- Thêm tour vào giỏ hàng.
- Cập nhật số lượng tour.
- Đặt tour.
- Nhập thông tin khách hàng và phương thức thanh toán.
- Nhận thông báo kết quả đặt tour.

### Phía quản trị viên

- Đăng nhập và đăng xuất tài khoản quản trị.
- Quản lý tour.
- Quản lý danh mục tour.
- Quản lý đơn hàng.
- Quản lý tài khoản quản trị.
- Quản lý nhóm quyền.
- Quản lý thông tin website.
- Quản lý thông tin liên hệ.
- Quản lý tài khoản cá nhân.
- Upload ảnh lên Cloudinary.
- Tìm kiếm, lọc và phân trang dữ liệu.

## Kiến trúc dự án

```text
WebDuLich/
├── config/                 # Cấu hình hệ thống và database
├── controllers/            # Xử lý nghiệp vụ
│   ├── admin/
│   └── client/
├── helpers/                # Các hàm hỗ trợ dùng chung
├── middlewares/            # Xác thực và kiểm tra dữ liệu
├── models/                 # Mongoose models
├── public/                 # CSS, JavaScript và hình ảnh
├── routes/                 # Khai báo các tuyến đường
│   ├── admin/
│   └── client/
├── validates/              # Kiểm tra dữ liệu đầu vào
├── views/                  # Giao diện Pug
│   ├── admin/
│   └── client/
├── .env.example            # Các biến môi trường mẫu
├── index.js                # File khởi động ứng dụng
└── package.json
```

## Cài đặt

### Yêu cầu

- Node.js từ phiên bản 18 trở lên.
- MongoDB.
- Tài khoản Cloudinary nếu sử dụng upload ảnh.
- Tài khoản email nếu sử dụng chức năng gửi mail.

### Cài đặt thư viện

```bash
npm install
```

Hoặc:

```bash
yarn install
```

### Cấu hình môi trường

Tạo file `.env` từ `.env.example`:

```env
DATABASE=mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email
EMAIL_PASS=your_email_password

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

ZALOPAY_APPID=your_zalopay_app_id
ZALOPAY_KEY1=your_zalopay_key_1
ZALOPAY_KEY2=your_zalopay_key_2
ZALOPAY_DOMAIN=your_zalopay_domain

VNPAY_TMNCODE=your_vnpay_terminal_code
VNPAY_SECRET_KEY=your_vnpay_secret_key
VNPAY_URL=your_vnpay_url

WEBSITE_DOMAIN=http://localhost:2000
```

Không commit file `.env` lên Git hoặc chia sẻ file này trong archive.

### Khởi chạy

```bash
npm start
```

Ứng dụng chạy mặc định tại:

```text
http://localhost:2000
```

Trang đăng nhập quản trị:

```text
http://localhost:2000/admin123/account/login
```

## Luồng nghiệp vụ

### Luồng khách hàng đặt tour

```text
Xem danh sách tour
        ↓
Tìm kiếm hoặc lọc tour
        ↓
Xem chi tiết tour
        ↓
Chọn số lượng và thêm vào giỏ hàng
        ↓
Nhập thông tin đặt tour
        ↓
Chọn phương thức thanh toán
        ↓
Tạo đơn hàng
        ↓
Hiển thị kết quả đặt tour
```

### Luồng quản trị tour

```text
Đăng nhập quản trị
        ↓
Xác thực JWT
        ↓
Kiểm tra trạng thái tài khoản
        ↓
Kiểm tra quyền tour-view/tour-create/tour-edit
        ↓
Thực hiện thao tác quản lý tour
```

### Luồng phân quyền

```text
Tài khoản quản trị
        ↓
Được gán một nhóm quyền
        ↓
Nhóm quyền chứa danh sách permissions
        ↓
Middleware đọc permissions từ database
        ↓
Cho phép hoặc từ chối request
```

Ví dụ một số quyền:

```text
tour-view
tour-create
tour-edit
tour-delete
role-view
role-create
role-edit
role-delete
order-view
account-admin-edit
```

## API và routes chính

Ứng dụng sử dụng các route server-side kết hợp với các request JSON hoặc multipart form-data cho thao tác tạo, sửa và xóa dữ liệu.

### Client routes

| Nhóm chức năng | Prefix |
|---|---|
| Trang chủ | `/` |
| Tour | `/tour` |
| Danh mục | `/category` |
| Tìm kiếm | `/search` |
| Giỏ hàng | `/cart` |
| Đơn hàng | `/order` |
| Liên hệ | `/contact` |

### Admin routes

Tất cả admin route sử dụng prefix:

```text
/admin123
```

| Nhóm chức năng | Prefix |
|---|---|
| Tài khoản quản trị | `/admin123/account` |
| Dashboard | `/admin123/dashboard` |
| Tour | `/admin123/tour` |
| Danh mục | `/admin123/category` |
| Đơn hàng | `/admin123/order` |
| Người dùng | `/admin123/user` |
| Liên hệ | `/admin123/contact` |
| Cài đặt | `/admin123/setting` |
| Hồ sơ cá nhân | `/admin123/profile` |
| Upload | `/admin123/upload` |

## API quản lý tour

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/admin123/tour/list` | Danh sách tour | `tour-view` |
| GET | `/admin123/tour/create` | Giao diện tạo tour | `tour-create` |
| POST | `/admin123/tour/create` | Tạo tour mới | `tour-create` |
| GET | `/admin123/tour/edit/:id` | Giao diện chỉnh sửa tour | `tour-edit` |
| PATCH | `/admin123/tour/edit/:id` | Cập nhật tour | `tour-edit` |
| GET | `/admin123/tour/trash` | Danh sách tour trong thùng rác | `tour-trash` |
| PATCH | `/admin123/tour/delete/:id` | Xóa mềm tour | `tour-delete` |
| PATCH | `/admin123/tour/undo/:id` | Khôi phục tour | `tour-undo` |
| DELETE | `/admin123/tour/destroy/:id` | Xóa vĩnh viễn tour | `tour-destroy` |
| PATCH | `/admin123/tour/change-multi` | Thao tác nhiều tour | `tour-delete` |

### Dữ liệu tạo hoặc cập nhật tour

Các trường chính:

```json
{
  "name": "Tour Đà Nẵng 3 ngày 2 đêm",
  "category": "category_id",
  "status": "active",
  "featured": "true",
  "priceAdult": 3000000,
  "priceChildren": 2000000,
  "priceBaby": 500000,
  "stockAdult": 20,
  "stockChildren": 10,
  "stockBaby": 5,
  "locations": ["city_id"],
  "locationsEnd": ["national_id"],
  "time": "3 ngày 2 đêm",
  "vehicle": "Máy bay",
  "departureDate": "2026-12-20",
  "information": "Thông tin tour",
  "schedules": []
}
```

Request tạo và cập nhật tour sử dụng `multipart/form-data` do có upload ảnh.

## API quản lý nhóm quyền

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/admin123/setting/role/list` | Danh sách nhóm quyền | `role-view` |
| GET | `/admin123/setting/role/create` | Giao diện tạo nhóm quyền | `role-create` |
| POST | `/admin123/setting/role/create` | Tạo nhóm quyền | `role-create` |
| GET | `/admin123/setting/role/edit/:id` | Giao diện chỉnh sửa nhóm quyền | `role-edit` |
| PATCH | `/admin123/setting/role/edit/:id` | Cập nhật nhóm quyền | `role-edit` |
| PATCH | `/admin123/setting/role/delete/:id` | Xóa nhóm quyền | `role-delete` |

Ví dụ dữ liệu nhóm quyền:

```json
{
  "name": "Nhân viên quản lý tour",
  "description": "Được xem và chỉnh sửa tour",
  "permissions": [
    "tour-view",
    "tour-create",
    "tour-edit"
  ]
}
```

## API quản lý tài khoản quản trị

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/admin123/setting/account-admin/list` | Danh sách tài khoản quản trị |
| GET | `/admin123/setting/account-admin/create` | Giao diện tạo tài khoản |
| POST | `/admin123/setting/account-admin/create` | Tạo tài khoản quản trị |
| GET | `/admin123/setting/account-admin/edit/:id` | Giao diện chỉnh sửa tài khoản |
| PATCH | `/admin123/setting/account-admin/edit/:id` | Cập nhật tài khoản |
| DELETE | `/admin123/setting/admin-delete/:id` | Xóa tài khoản |

Mật khẩu được mã hóa bằng `bcryptjs` trước khi lưu vào database.

## Định dạng response

Response thành công:

```json
{
  "code": "success",
  "message": "Thao tác thành công"
}
```

Response lỗi:

```json
{
  "code": "error",
  "message": "Dữ liệu không hợp lệ"
}
```

## Database models

Một số collection chính:

- `tour`
- `categories`
- `accounts-admin`
- `roles`
- `orders`
- `contacts`
- `setting-website-info`
- `cities`
- `nationals`

## Bảo mật

- JWT được lưu trong cookie.
- Mật khẩu được mã hóa bằng BcryptJS.
- Các route quản trị yêu cầu tài khoản đăng nhập.
- Các thao tác quan trọng được kiểm tra theo permission.
- Thông tin nhạy cảm phải được cấu hình qua `.env`.
- Không lưu API key, mật khẩu hoặc secret trực tiếp trong mã nguồn.

## Hướng phát triển

- Bổ sung test tự động cho các API quan trọng.
- Hoàn thiện middleware phân quyền cho tất cả module.
- Bổ sung xử lý lỗi tập trung.
- Tối ưu truy vấn MongoDB bằng `populate` và index.
- Bổ sung Docker và cấu hình triển khai production.
- Thêm logging và monitoring.
- Hoàn thiện tài liệu API bằng Swagger/OpenAPI.

## License

Dự án được phát triển cho mục đích học tập và thực hành môn Công nghệ phần mềm.