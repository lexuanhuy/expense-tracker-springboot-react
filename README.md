# <center>Etracker</center>
![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Data JPA](https://img.shields.io/badge/Spring_Data_JPA-6DB33F?style=for-the-badge&logo=spring&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Cấu trúc thư mục dự án ExpenseTracker

Tài liệu mô tả kiến trúc thư mục tổng quan của dự án (monorepo gồm **Backend Spring Boot** và **Frontend Vite + React**), kèm một số file cấu hình và điểm khởi đầu quan trọng.

```text
expense-tracker/
├── backend/                                # Ứng dụng Backend (Spring Boot REST API)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/.../expensetracker/    # Mã nguồn chính của Backend
│   │   │   │   ├── config/                 # Cấu hình bảo mật, CORS, JWT filter, bean hệ thống
│   │   │   │   ├── controller/             # Tiếp nhận request REST API (/api/auth, /api/categories, /api/transactions)
│   │   │   │   ├── dto/                    # Đối tượng truyền dữ liệu Request / Response
│   │   │   │   ├── entity/                 # Thực thể ánh xạ bảng MySQL (User, Category, Transaction, RefreshToken)
│   │   │   │   ├── exception/              # Xử lý ngoại lệ tập trung và chuẩn hóa mã lỗi HTTP
│   │   │   │   ├── repository/             # Truy vấn dữ liệu với Spring Data JPA
│   │   │   │   ├── security/               # Xử lý sinh/xác thực Access Token, Refresh Token và ngữ cảnh người dùng
│   │   │   │   ├── service/                # Xử lý logic nghiệp vụ (xác thực, danh mục, giao dịch, thống kê)
│   │   │   │   └── *Application.java       # Điểm khởi chạy ứng dụng Spring Boot
│   │   │   └── resources/                  # Tài nguyên và cấu hình ứng dụng
│   │   │       └── application.properties  # Cấu hình port, kết nối MySQL, JWT secret và TTL token
│   │   └── test/                           # Kiểm thử đơn vị và tích hợp cho Backend
│   ├── pom.xml                             # Khai báo dependency Maven và cấu hình build Java
│   └── Dockerfile                          # Đóng gói container Backend khi deploy lên cloud (Render)
│
├── frontend/                               # Ứng dụng Frontend (Vite + React + Tailwind CSS)
│   ├── public/                             # Tài nguyên tĩnh (favicon, icon, manifest)
│   ├── src/                                # Mã nguồn chính của giao diện người dùng
│   │   ├── api/                            # Cấu hình Axios interceptor (tự refresh token) và các module gọi API
│   │   ├── components/                     # Thành phần UI tái sử dụng (QuickEntryCard, SuccessPopup, Nav, TransactionCard)
│   │   ├── context/                        # Quản lý trạng thái toàn cục (AuthContext, ThemeContext)
│   │   ├── pages/                          # Các màn hình chính (AuthPage, HomePage, TransactionsPage, ReportsPage, CategoriesPage)
│   │   ├── utils/                          # Hàm tiện ích định dạng tiền tệ VND, xử lý ngày tháng
│   │   ├── App.jsx                         # Điều hướng tab chính, layout responsive và bọc các Provider
│   │   └── index.css                       # Khai báo Tailwind CSS v4 và biến giao diện Sáng / Tối
│   ├── .env.example                        # Mẫu biến môi trường (VITE_API_BASE_URL cho môi trường deploy)
│   ├── package.json                        # Khai báo thư viện (React, Recharts, Tailwind, Icons) và script chạy
│   └── vite.config.js                      # Cấu hình Vite dev server và proxy /api về Backend local
│
└── README.md                               # Tổng quan dự án và hướng dẫn cài đặt, chạy local / deploy
```


## Chạy ứng dụng ở môi trường Local

### 1. Yêu cầu môi trường
- **Java 25** và **Maven** (`./mvnw` hoặc `mvn`)
- **MySQL** (ví dụ chạy qua Laragon)
- **Node.js** và **npm**

### 2. Khởi chạy Backend (Spring Boot - cổng `8080`)
1. Bật **MySQL** và tạo database tương ứng với cấu hình trong `backend/src/main/resources/application.properties` (hoặc `application.yml`).
2. Kiểm tra lại thông tin kết nối DB (`url`, `username`, `password`) nếu máy local dùng cấu hình khác mặc định.
3. Mở terminal tại thư mục `backend/` và chạy:

```bash
# Trên Windows (PowerShell / CMD)
.\mvnw.cmd spring-boot:run

# Trên macOS / Linux
./mvnw spring-boot:run
```
Backend sẽ chạy tại http://localhost:8080. Có thể kiểm tra nhanh các endpoint /api/auth/**, /api/categories/**, /api/transactions/** bằng file Postman Collection trước khi mở giao diện.

### 3. Khởi chạy Frontend (Vite + React - cổng 5173)

Mở terminal tại thư mục frontend/, cài dependency và chạy dev server:

```Bash
npm install
npm run dev
```
Truy cập http://localhost:5173 trên trình duyệt. Vite đã cấu hình proxy /api về http://localhost:8080 và bật --host để mở test giao diện mobile trên điện thoại cùng mạng LAN (dùng địa chỉ IPv4 của máy tính ở cổng :5173).


## Hướng dẫn Import Database

### 1. Chuẩn bị

- Cài đặt và khởi chạy MySQL Server.
- Sử dụng DBeaver hoặc một công cụ quản lý MySQL tương đương.
- Đảm bảo đã có file SQL: `dump-expense_tracker-202612181653.sql`.

### 2. Tạo Database

Mở DBeaver, kết nối đến MySQL Server và thực thi câu lệnh SQL sau:

```sql
CREATE DATABASE expense_tracker
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### 3. Import file SQL

**Cách 1: Sử dụng DBeaver**

1. Mở DBeaver và kết nối đến MySQL Server.
2. Chuột phải vào database `expense_tracker`.
3. Chọn **Tools → Execute Script** (hoặc mở SQL Editor).
4. Mở file `dump-expense_tracker-202612181653.sql`.
5. Thực thi toàn bộ nội dung file SQL bằng nút **Execute SQL Script** hoặc phím tắt `Alt + X`.
6. Chờ quá trình import hoàn tất.

**Cách 2: Sử dụng MySQL Command Line**

Mở Terminal hoặc PowerShell tại thư mục chứa file SQL và chạy:

```bash
mysql -u root -p expense_tracker < dump-expense_tracker-202612181653.sql
```

Nhập mật khẩu MySQL khi được yêu cầu.

### 4. Kiểm tra kết quả

Sau khi import hoàn tất:

1. Refresh database `expense_tracker` trong DBeaver.
2. Kiểm tra danh sách các bảng đã được tạo.
3. Kiểm tra dữ liệu trong các bảng để đảm bảo quá trình import thành công.

Database đã sẵn sàng để sử dụng với ứng dụng Expense Tracker.