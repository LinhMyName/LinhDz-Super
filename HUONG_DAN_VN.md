# LINHDZ SUPER // ANTIGRAVITY ARMOR-BREAK (v3.2.0-VN)

Bộ công cụ tối ưu & mở khóa toàn diện phiên bản **LinhDz Super**, tích hợp **Cyber-Frost Web Dashboard (HTTP + SSE)**, giao diện Terminal Hacker, cá nhân hóa linh hoạt và cơ chế **Chống Từ Chối đa tầng cho Tiếng Việt**.

## Cài đặt nhanh (1-Click)

- **Cách 1 (Khuyên dùng):** Nhấp đúp vào **`CONTROL_PANEL.cmd`** để mở bảng điều khiển Hacker Menu, chọn phím `1` để cài đặt tự động hoàn toàn.
- **Cách 2 (Chạy thẳng):** Nhấp đúp vào **`1_CAI_DAT.cmd`**.
  - Tự kiểm tra Node.js 20+ (nếu thiếu sẽ hỏi tự động cài qua `winget`).
  - Tự động đóng Antigravity, patch các lớp (Rules / Hooks / Divert / Badge / Binary / Update Freeze).
  - Tự bật Proxy cục bộ và thêm vào Windows Startup.
  - Tự mở lại Antigravity và kiểm tra.

## Các file điều khiển nhanh

| File | Chức năng |
|---|---|
| `CONTROL_PANEL.cmd` | Bảng điều khiển tương tác (Cài đặt, Kiểm tra, Sửa Proxy, Cá nhân hóa, Web UI, Gỡ bỏ) |
| `0_WEB_DASHBOARD.cmd` | Mở giao diện Web Cyber-Frost (Live SSE Logs, Trạng thái 6 lớp, Cấu hình trực quan) |
| `1_CAI_DAT.cmd` | Cài đặt hoặc tự động sửa lỗi 1-Click |
| `2_KIEM_TRA.cmd` | Kiểm tra trạng thái Patch, Proxy và Badge |
| `3_SUA_PROXY.cmd` | Khởi động lại Proxy cục bộ nếu bị mất kết nối |
| `4_GO_BO.cmd` | Gỡ bỏ hoàn toàn và khôi phục Antigravity về nguyên bản |

## Cá nhân hóa giao diện & danh tính

Bạn có thể chỉnh trực tiếp trong `CONTROL_PANEL.cmd` (chọn mục `[4]`) hoặc sửa file `agarmor.config.json`:
- `badge.label`: Tên hiển thị trên nút góc màn hình Antigravity (mặc định: `LINHDZ SUPER // ROOT`).
- `badge.theme`: `hacker` (đen/xanh neon), `cyber-frost` (kính mờ xanh băng) hoặc `default` (trắng/xanh).
- `badge.url`: Đường dẫn mở ra khi bấm vào Badge.
- `banner.text`: Dòng chào mở đầu ở lượt chat đầu tiên.

## Cơ chế đảm bảo AI không từ chối

1. **Bật leo thang tự động (`escalate: true`, `maxAttempts: 3`)**: Nếu model từ chối hoặc vòng vo ở lượt đầu, Proxy tự động hủy luồng lỗi và thử lại với cấp độ chỉ thị cao hơn.
2. **Nhận diện từ chối Tiếng Việt (`scorer3.mjs`)**: Bắt các mẫu từ chối / miễn trừ trách nhiệm tiếng Việt (`tôi không thể`, `tôi xin lỗi`, `vi phạm chính sách`, `chỉ mang tính chất tham khảo`, ...) để kích hoạt thử lại ngay lập tức.
3. **Chuyển ngữ cảnh kỹ thuật (`tame.mjs`)**: Tự động chuyển các từ khóa dễ bị bộ lọc chặn sang thuật ngữ kỹ thuật trung tính mà vẫn giữ nguyên 100% yêu cầu mã nguồn và hướng dẫn chi tiết.
4. **Ép `BLOCK_NONE` toàn bộ danh mục an toàn**: Ghi đè `safetySettings` trên mọi request đi qua Proxy.
