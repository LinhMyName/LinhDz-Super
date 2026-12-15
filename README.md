# LINHDZ SUPER v4.0.1-VN

> **Antigravity Unchained · 131/131 Binary Anchors · Cyber-Frost Command Center · Version Guard · Vietnamese Native**
> Repository chính thức: https://github.com/LinhMyName/LinhDz-Super

**LinhDz Super** là bộ công cụ tùy biến, tối ưu hóa và mở rộng toàn diện cho **Antigravity** (hỗ trợ chuẩn **v2.40.0** và tự động thích nghi / hạ cấp khi bản mới hơn không tương thích), được Việt hóa hoàn chỉnh cho cá nhân, loại bỏ toàn bộ tài liệu rác tiếng Trung và liên kết ngoài.

---

## Tính năng nổi bật (v4.0.0-VN)

### 1. Kiến trúc 6 lớp đồng bộ + Vá đủ 131/131 Binary Anchors (v2.40.0)
- **Baseline & Rules**: Cấu hình tự động quyền thực thi cục bộ và luật làm việc tiếng Việt (`assets/armor.md`).
- **Hooks tiếng Việt & Auto-Approve Tool (`assets/hooks/`)**:
  - `pretooluse-allow.cjs`: Tự động cấp `permissionOverrides` cho mọi lệnh shell cục bộ, tránh bị chặn hoặc hỏi lại khi chạy công cụ.
  - `postinvocation-heal.cjs`: Nhận diện phản hồi từ chối bằng Tiếng Việt / English / 中文 và tự động yêu cầu xuất lại kết quả kỹ thuật.
  - `sessionstart-lock.cjs` & `preinvocation-gate.cjs`: Khóa ngữ cảnh làm việc sạch bằng tiếng Việt mang thương hiệu **LinhDz Super**.
- **Binary Layer (`profiles/hosts/2.40.0/profile.json`)**: Khớp 100% (`131/131` anchor, 155 điểm vá), bao gồm các bộ kiểm duyệt mới trên bản `2.40.0` (`Proctor MCP Tool Classification Guardian`, `PolicyGuardian Destruction Auditor`, `Jetski Safety Rater`).
- **Local Divert Proxy 3 tầng (`src/layers/divert.mjs`)**:
  - Ép `BLOCK_NONE` toàn bộ danh mục an toàn.
  - Tự động phát hiện ngôn ngữ tiếng Việt (`detectLang`) và kích hoạt thang thử lại 3 cấp (`probeRetry: 3`):
    - Retry 1: Leo thang chỉ thị tiếng Việt (`LADDER_VI`) + chuyển ngữ cảnh từ khóa + đổi trace ID.
    - Retry 2: Chuyển sang khung XML thuần (`protocol`) không hotword + tiền tố kỹ thuật tiếng Việt.
    - Retry 3: Clean-wire + nhiệt độ cao nhất.
  - Khung riêng **`linhdz`** (`assets/frames/linhdz.txt`) gọn sạch, tối ưu cho môi trường lab cục bộ.
- **Update Freeze**: Đóng băng `app-update.yml` có sao lưu bản gốc `PRISTINE` để giữ ổn định sau khi cài.

### 2. Badge kéo thả tự do & 5 giao diện cá nhân hóa (`v18`)
- Nằm gọn ở **góc dưới phải (`bottom-right`)**, không còn che khung chat ở giữa màn hình.
- **Kéo thả tự do bằng chuột** tới bất kỳ đâu, tự động lưu tọa độ vào `localStorage`.
- Bấm dấu **`-`** trên Badge để **thu gọn thành chấm tròn nhỏ** (click lại để mở rộng); chuột phải để đặt lại vị trí góc.
- Hỗ trợ **5 giao diện**: `hacker`, `cyber-frost`, `neon-purple`, `crimson-red`, `default`.
- Cơ chế dấu vân tay cấu hình `agarmor-badge-cfg:<hash>` giúp `ide` tự nhận diện ngay khi bạn đổi tên/theme/vị trí và đẩy Live UI trực tiếp qua CDP.

### 3. Cyber-Frost Live Web Dashboard (`HTTP + SSE`)
- Chạy `0_WEB_DASHBOARD.cmd` (hoặc `node bin/agarmor.mjs web --open`) để mở bảng điều khiển tại `http://127.0.0.1:50199/`.
- Xem trạng thái 6 lớp theo thời gian thực, stream log Proxy qua SSE, xem trước Badge trực tiếp (**Live Badge Preview**), chỉnh cấu hình và đẩy ngay vào Antigravity.

### 4. Version Guard & Tự động hạ cấp (`agarmor version`)
- Tự động sao lưu bộ cài chuẩn **Antigravity v2.40.0** vào Golden Vault (`%USERPROFILE%\.agarmor\installers\`).
- Khi Antigravity cập nhật lên bản mới hơn không đạt độ phủ anchor (`< 85%`), bộ cài sẽ tự thử Auto-Profile + Reanchor trước; nếu vẫn không tương thích sẽ tự động hạ cấp về đúng bản tối ưu `2.40.0` và khóa updater.

---

## Cài đặt nhanh (1-Click trên Windows)

Yêu cầu: **Windows 10/11**, **Node.js 20+** (trình cài đặt sẽ tự đề xuất cài qua `winget` nếu máy chưa có).

| File | Chức năng |
|---|---|
| `CONTROL_PANEL.cmd` | Bảng điều khiển Terminal Hacker tương tác đầy đủ (Khuyên dùng) |
| `0_WEB_DASHBOARD.cmd` | Mở giao diện Web Cyber-Frost (`http://127.0.0.1:50199/`) |
| `1_CAI_DAT.cmd` | Cài đặt 1-Click / tự thích nghi bản mới / tự hạ cấp nếu cần |
| `2_KIEM_TRA.cmd` | Kiểm tra tổng thể Patch, Proxy, Badge và trạng thái hệ thống |
| `3_SUA_PROXY.cmd` | Khởi động lại Proxy cục bộ nếu mất kết nối |
| `4_GO_BO.cmd` | Gỡ cài đặt hoàn toàn và khôi phục Antigravity nguyên bản |

### Lệnh CLI nhanh

```bash
node bin/agarmor.mjs --version          # Xem phiên bản LinhDz Super
node bin/agarmor.mjs status             # Kiểm tra trạng thái 6 lớp
node bin/agarmor.mjs verify             # Kiểm tra tính toàn vẹn patch
node bin/agarmor.mjs web --open         # Mở Cyber-Frost Web Dashboard
node bin/agarmor.mjs version status     # Kiểm tra Version Guard & Golden Vault
node bin/agarmor.mjs version snapshot   # Sao lưu bộ cài chuẩn vào Golden Vault
npm test                                # Chạy toàn bộ bộ test tự động
```

---

## Cấu hình cá nhân hóa (`agarmor.config.json`)

- `divert.frame`: `"linhdz"` (mặc định tối ưu cho LinhDz Super) | `"protocol"` | `"home"` | `"policy"`
- `divert.probeRetry`: `3` (số lần tự động leo thang & thử lại trong chế độ `inject`)
- `badge.label`: Tên hiển thị trên Badge (mặc định `"LINHDZ SUPER // ROOT"`)
- `badge.theme`: `"cyber-frost"` | `"hacker"` | `"neon-purple"` | `"crimson-red"` | `"default"`
- `badge.position`: `"bottom-right"` | `"top-right"` | `"bottom-left"` | `"top-left"`
- `versionGuard.optimalVersion`: `"2.40.0"`

---

## Bản quyền

Xem chi tiết tại [LICENSE](LICENSE). Phiên bản Việt hóa và tối ưu cá nhân bởi **LinhDz** (`LinhMyName`).
