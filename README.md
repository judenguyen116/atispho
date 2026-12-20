# Atispho: trang menu và đặt bàn

Khách đặt bàn và chọn món trước. Đơn vào Google Sheet, rồi bot báo cho nhân viên qua Zalo.

| File | Dùng để làm gì |
| --- | --- |
| `index.html` | Trang menu. Đổi giá thì sửa thẳng trong file |
| `img/` | Logo và ảnh món, ảnh quán |
| `dat-ban/index.html` | Trang đặt bàn |
| `apps-script/Code.gs` | Mã dán vào Apps Script của Google Sheet |

Khi `var API` trong `dat-ban/index.html` còn trống, trang chạy thử với menu ghi sẵn và không gửi đơn đi đâu.

## Nối vào Google Sheet và Zalo

1. Tạo Google Sheet, mở Tiện ích mở rộng > Apps Script, dán `Code.gs`, chạy `caiDat`.
2. `caiDat` đã nạp sẵn 41 món vào tab Menu. Kiểm tra lại giá, chỉnh giờ ở tab Cài đặt.
3. Vào Cài đặt dự án > Thuộc tính tập lệnh, thêm `ZALO_BOT_TOKEN`.
4. Nhắn một tin cho bot, chạy `layChatId`, thêm mã nhận được vào `ZALO_CHAT_ID`, rồi chạy `thuGuiZalo`.
5. Triển khai > Ứng dụng web. Thực thi bằng: Tôi. Quyền truy cập: Bất kỳ ai.
6. Dán link `/exec` vào `var API` trong `dat-ban/index.html`.
7. Trước khi mở cho khách, xóa dòng `noindex` trong `index.html` và `dat-ban/index.html`.

Không đưa token Zalo vào repo này.
