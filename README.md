# ĐẤU TRƯỜNG AI – AI Buddy

Ứng dụng web mobile-first dành cho học sinh lớp 2. Có hai khu vực:

1. **Máy nhận diện:** camera, tải ảnh, nhận diện thử chó/mèo/gà/vịt, xem mức độ khớp và bổ sung ảnh mẫu.
2. **Đấu trường AI:** 5 thử thách mô phỏng, thi đấu 2–6 nhóm, mỗi thử thách tối đa 2 điểm theo hai tiêu chí độc lập.

## Bộ ảnh người dùng cung cấp

12 ảnh đã được cắt riêng từ ảnh SGK trong cuộc trò chuyện và gắn nhãn:

- Chó: b, e, n (3 ảnh)
- Mèo: a, i, m (3 ảnh)
- Gà: d, g, l (3 ảnh)
- Vịt: c, h, k (3 ảnh)

Ảnh nằm trong `src/assets/training/` và được đóng gói cùng mã nguồn. Không cần tải lại ảnh để bắt đầu.

## Về cách nhận diện và giới hạn cần hiểu rõ

Phiên bản này dùng **MobileNet V2 pretrained trên ImageNet chạy trong trình duyệt** kết hợp với **so sánh embedding/k-nearest-neighbor trên bộ 12 ảnh tham chiếu của người dùng**. Đây là phương pháp few-shot/reference matching để có bản thử nghiệm chạy ngay với ảnh mẫu đã gửi; nó **không phải** mô hình MobileNet được fine-tune riêng bằng 12 ảnh.

- Mô hình MobileNet được tải từ CDN khi mở ứng dụng, cần Internet ở lần tải đầu.
- 12 ảnh tham chiếu giúp ứng dụng có ví dụ cụ thể của bốn nhóm, nhưng chưa đủ đa dạng để bảo đảm nhận diện chính xác ảnh mới từ mọi góc chụp, ánh sáng hoặc giống vật nuôi.
- Phần trăm hiển thị là **độ khớp ước tính** của hệ thống kết hợp, không phải xác suất đã được hiệu chuẩn hay cam kết độ chính xác.
- Hệ thống có ngưỡng từ chối/không chắc chắn cho ảnh khác nhóm, nhưng đây vẫn là bản thử nghiệm; cần kiểm thử thêm bằng một tập ảnh mới độc lập trước khi dùng để đánh giá học sinh.
- Tab **Đấu trường AI** sử dụng kết quả mô phỏng có chủ đích theo kịch bản sư phạm, không gọi mô hình nhận diện thật. Phần này giúp tách bạch “dự đoán máy sẽ trả lời gì” và “kiểm tra máy trả lời đúng hay sai”.

### Bổ sung ảnh mẫu

Trong tab **Máy nhận diện**, nhấn **Bổ sung ảnh mẫu**, chọn ảnh và chọn nhãn chó/mèo/gà/vịt. Ứng dụng rút trích embedding và lưu ảnh + nhãn trên thiết bị bằng `localStorage`; lần sau mở ứng dụng sẽ nạp lại ảnh này vào thư viện tham chiếu. Giới hạn hiện tại: tối đa 24 ảnh bổ sung. Nên bổ sung ảnh từ nhiều giống, góc nhìn, khoảng cách và bối cảnh khác nhau.

## Chạy trên máy bằng Antigravity

Yêu cầu Node.js 20+ và Internet.

```bash
npm install
npm run dev
```

Mở URL Vite hiển thị trong Terminal (thường là `http://localhost:5173`).

Build kiểm tra:

```bash
npm run build
npm run preview
```

## Deploy Vercel

- Import repository GitHub vào Vercel.
- Framework preset: **Vite**.
- Build command: `npm run build`.
- Output directory: `dist`.
- Không cần biến môi trường.
- `vercel.json` đã có rewrite cho SPA.

Camera cần HTTPS; domain preview/production của Vercel đáp ứng yêu cầu này. Khi thử camera trên điện thoại, mở link HTTPS và cấp quyền camera.

## Thư viện ngoài

- Vite: dev server/build tool.
- TensorFlow.js: runtime browser.
- TensorFlow.js MobileNet model: tải từ jsDelivr/TF Hub khi chạy.

Nếu mạng trường học chặn CDN hoặc TF Hub, tab Máy nhận diện sẽ báo chưa kết nối; tab Đấu trường AI vẫn hoạt động vì phần trò chơi không phụ thuộc mô hình online.
