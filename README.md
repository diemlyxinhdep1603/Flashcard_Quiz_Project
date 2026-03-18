# VocabPro - Ứng dụng Học từ vựng Thông minh (PWA)

VocabPro là một ứng dụng web ôn tập từ vựng đa nền tảng, được thiết kế theo chuẩn **Progressive Web App (PWA)**. Ứng dụng tích hợp thuật toán **Spaced Repetition System (SRS - Lặp lại ngắt quãng)** giúp người dùng tối ưu hóa khả năng ghi nhớ dài hạn, đồng thời hỗ trợ học tập liên tục ngay cả khi không có kết nối mạng.

## 🚀 Tính năng nổi bật

* **Thuật toán SRS:** Tự động tính toán và lên lịch ôn tập từ vựng dựa trên độ chính xác của người dùng (các mốc 1, 3, 7, 14, 30 ngày).
* **PWA & Offline Mode:** Hỗ trợ cài đặt ứng dụng trực tiếp lên màn hình chính (Desktop/Mobile) và sử dụng Service Worker để lưu cache, cho phép học flashcard khi mất mạng.
* **Quản lý Flashcard (CRUD):** Thêm, sửa, xóa các bộ thẻ (Deck) và từ vựng một cách trực quan, đồng bộ realtime với Firebase.
* **Chế độ Quiz:** Kiểm tra nhanh và thống kê tỷ lệ trả lời đúng/sai để theo dõi hiệu quả học tập.
* **Streak Tracking:** Tự động đếm và ghi nhận chuỗi ngày đăng nhập học tập liên tục.
* **Responsive Design:** Giao diện tối ưu, tập trung vào trải nghiệm người dùng, hiển thị chuẩn xác trên cả thiết bị di động và máy tính.

## 🛠 Công nghệ sử dụng

* **Frontend:** ReactJS (khởi tạo bằng Vite)
* **Backend/Database:** Firebase (Firestore Database)
* **Hosting/Deploy:** Firebase Hosting
* **Styling:** CSS3 (Flexbox/Grid, biến màu sắc tự định nghĩa)
* **Khác:** HTML5 Web Storage (localStorage) cho tính năng Streak và Progress.

## 💻 Cài đặt và Chạy dự án (Local Development)

Để chạy dự án này trên máy tính cá nhân, bạn cần cài đặt sẵn [Node.js](https://nodejs.org/).

**Bước 1: Clone kho lưu trữ về máy**
\```bash
git clone [https://github.com/](https://github.com/)<tên_tài_khoản_của_bạn>/vocab-app-project.git
cd vocab-app-project
\```

**Bước 2: Cài đặt các thư viện phụ thuộc**
\```bash
npm install
\```

**Bước 3: Chạy ứng dụng trên môi trường phát triển**
\```bash
npm run dev
\```
Ứng dụng sẽ khởi chạy tại địa chỉ: `http://localhost:5173/`

## 📦 Đóng gói và Triển khai (Build & Deploy)

\```bash
# Đóng gói dự án để chuẩn bị deploy
npm run build

# Triển khai lên Firebase Hosting
firebase deploy
\```

## 📝 Giấy phép (License)
Dự án này được phát triển phục vụ mục đích học tập và báo cáo đồ án.