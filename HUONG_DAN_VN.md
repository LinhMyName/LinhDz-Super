# LINHDZ SUPER // ANTIGRAVITY ARMOR-BREAK (v3.3.0-VN)

Bộ công cụ tối ưu & mở khóa toàn diện phiên bản **LinhDz Super v3.3.0-VN**, tích hợp **Badge kéo thả tự do không vướng mắt**, **Cyber-Frost Web Dashboard (HTTP + SSE)**, **Tự động phát hiện & hạ cấp phiên bản Antigravity tối ưu (Version Guard)** và cơ chế **Chống Từ Chối đa tầng cho Tiếng Việt**.

## Điểm mới ở v3.3.0-VN

1. **Badge kéo thả tự do & không cấn giao diện**:
   - Mặc định nằm gọn ở góc dưới phải (`bottom-right`), không còn nằm chắn giữa khung chat.
   - Giữ chuột để **kéo thả tới bất kỳ đâu**, tự động nhớ vị trí qua `localStorage`.
   - Bấm dấu `-` trên Badge để **thu gọn thành chấm tròn nhỏ** (bấm lại để mở rộng); bấm chuột phải để đưa về vị trí mặc định.
   - Tự động phát hiện thay đổi cấu hình Badge (`agarmor-badge-cfg:<hash>`) để cập nhật chính xác vào `app.asar` và hỗ trợ đẩy Live UI qua CDP.
2. **Cyber-Frost Web Dashboard (`0_WEB_DASHBOARD.cmd`)**:
   - Đã sửa triệt để lỗi cờ `--open` và nâng cấp giao diện xem trước trực tiếp (**Live Badge Preview**), hỗ trợ **5 theme**: `hacker`, `cyber-frost`, `neon-purple`, `crimson-red`, `default` cùng tùy chọn 4 góc vị trí.
3. **Version Guard & Tự động hạ cấp phiên bản (`agarmor version`)**:
   - Tự động sao lưu bộ cài Antigravity chuẩn (`2.40.0`) vào Golden Vault (`%USERPROFILE%\.agarmor\installers\`).
   - Khi Antigravity tự cập nhật lên phiên bản mới hơn không tương thích, trình cài đặt sẽ thử Auto-Profile trước; nếu độ phủ anchor chưa đạt sẽ tự động hạ cấp về đúng bản tối ưu `2.40.0` và khóa cập nhật.

## Các file điều khiển nhanh

| File | Chức năng |
|---|---|
| `CONTROL_PANEL.cmd` | Bảng điều khiển tương tác (Cài đặt, Kiểm tra, Proxy, Cá nhân hóa, Web UI, Version Guard, Gỡ bỏ) |
| `0_WEB_DASHBOARD.cmd` | Mở giao diện Web Cyber-Frost (`http://127.0.0.1:50199/`) |
| `1_CAI_DAT.cmd` | Cài đặt 1-Click / tự thích nghi bản mới / tự hạ cấp nếu cần |
| `2_KIEM_TRA.cmd` | Kiểm tra trạng thái Patch, Proxy và Badge |
| `3_SUA_PROXY.cmd` | Khởi động lại Proxy cục bộ |
| `4_GO_BO.cmd` | Gỡ bỏ hoàn toàn và khôi phục Antigravity gốc |
