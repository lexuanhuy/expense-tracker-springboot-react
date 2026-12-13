# expense-tracker-springboot-react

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