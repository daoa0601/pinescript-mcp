# TradingView PineScript MCP Server - Hướng Dẫn Cài Đặt

## Tổng Quan

Đây là một MCP (Model Context Protocol) server cho phép Claude tạo, kiểm tra và hỗ trợ code PineScript v6 cho TradingView. Server cung cấp các công cụ để tạo indicator, strategy, tích hợp webhook và nhiều tính năng khác.

## Mục Lục

1. [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
2. [Phương Pháp Cài Đặt](#phương-pháp-cài-đặt)
3. [Cấu Hình](#cấu-hình)
4. [Kiểm Tra](#kiểm-tra)
5. [Xử Lý Sự Cố](#xử-lý-sự-cố)

---

## Yêu Cầu Hệ Thống

### Phần Mềm Cần Thiết

| Phần Mềm | Phiên Bản | Mục Đích |
|----------|-----------|----------|
| Node.js | v18+ (khuyến nghị LTS) | Runtime cho MCP server |
| npm | v9+ | Quản lý package |
| Claude Desktop | Phiên bản mới nhất | MCP client |

### Kiểm Tra Cài Đặt

```bash
# Kiểm tra Node.js
node -v
# Kết quả mong đợi: v18.x.x hoặc cao hơn

# Kiểm tra npm
npm -v
# Kết quả mong đợi: 9.x.x hoặc cao hơn
```

---

## Phương Pháp Cài Đặt

### Phương Pháp 1: Dành Cho Người Dùng Thông Thường (Bản Release Có Sẵn)

1. **Tải xuống** file `.zip` mới nhất từ GitHub Releases
2. **Giải nén** vào một vị trí cố định (ví dụ: `~/Applications/` hoặc `C:\Programs\`)
3. **Chạy script cài đặt**:
   - **macOS**: Mở Terminal, chạy `bash /đường/dẫn/đến/setup-mac.sh`
   - **Windows**: Nhấp đúp vào `setup-windows.bat`
4. **Khởi động lại Claude Desktop**

### Phương Pháp 2: Dành Cho Lập Trình Viên (Từ Mã Nguồn)

```bash
# Clone repository
git clone <repository-url>
cd pinescript-mcp

# Cài đặt dependencies
npm install

# Build TypeScript
npm run build

# Kiểm tra build
ls dist/index.js
```

Sau đó cấu hình Claude Desktop thủ công (xem phần [Cấu Hình](#cấu-hình)).

---

## Cấu Hình

### Cấu Hình Claude Desktop

MCP server phải được đăng ký trong file cấu hình của Claude Desktop.

#### Vị Trí File Cấu Hình

| Hệ Điều Hành | Đường Dẫn |
|--------------|-----------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |

#### Định Dạng Cấu Hình

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["/đường/dẫn/tuyệt/đối/đến/pinescript-mcp/dist/index.js"]
    }
  }
}
```

**Quan trọng**: Sử dụng đường dẫn tuyệt đối, không dùng đường dẫn tương đối.

#### Ví Dụ Cấu Hình

**macOS**:
```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["/Users/username/pinescript-mcp/dist/index.js"]
    }
  }
}
```

**Windows**:
```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["C:\\Users\\username\\pinescript-mcp\\dist\\index.js"]
    }
  }
}
```

### Cấu Hình Claude Code

Để sử dụng với Claude Code CLI, thêm vào `.claude/settings.json` trong project:

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["./pinescript-mcp/dist/index.js"]
    }
  }
}
```

---

## Kiểm Tra

### Bước 1: Kiểm Tra Server Khởi Động

```bash
cd pinescript-mcp
node dist/index.js
# Server sẽ khởi động không có lỗi (chờ kết nối từ MCP client)
# Nhấn Ctrl+C để dừng
```

### Bước 2: Xác Nhận Trong Claude Desktop

1. Khởi động lại Claude Desktop hoàn toàn (Cmd+Q / Alt+F4, sau đó mở lại)
2. Bắt đầu một cuộc hội thoại mới
3. Hỏi: "What PineScript tools do you have available?" (Bạn có những công cụ PineScript nào?)
4. Claude sẽ liệt kê các công cụ như `generate_indicator`, `validate_pinescript`, v.v.

### Bước 3: Thử Nghiệm Công Cụ

Hỏi Claude: "Create a simple RSI indicator for TradingView" (Tạo một indicator RSI đơn giản cho TradingView)

Kết quả mong đợi: Claude sử dụng công cụ `generate_indicator` và trả về code PineScript v6.

---

## Xử Lý Sự Cố

### "Công cụ không hiển thị trong Claude"

1. **Kiểm tra đường dẫn cấu hình**: Đảm bảo `claude_desktop_config.json` ở đúng vị trí
2. **Kiểm tra cú pháp JSON**: Sử dụng JSON validator để đảm bảo JSON hợp lệ
3. **Kiểm tra đường dẫn tuyệt đối**: Đường dẫn đến `dist/index.js` phải là đường dẫn tuyệt đối
4. **Khởi động lại Claude Desktop**: Đóng hoàn toàn và mở lại

### "node not found" (Không tìm thấy node)

Node.js không có trong PATH. Giải pháp:
- **macOS**: Cài đặt qua `brew install node` hoặc tải từ nodejs.org
- **Windows**: Cài đặt lại Node.js và chọn "Add to PATH" trong quá trình cài đặt

### Lỗi "Cannot find module"

```bash
cd pinescript-mcp
npm install
npm run build
```

### "Permission denied" (Từ chối quyền truy cập) - macOS/Linux

```bash
chmod +x setup-mac.sh
chmod +x scripts/build-release.sh
```

### Server crash khi khởi động

Kiểm tra lỗi cú pháp trong cấu hình:
```bash
# macOS
cat ~/Library/Application\ Support/Claude/claude_desktop_config.json | python -m json.tool

# Windows (PowerShell)
Get-Content $env:APPDATA\Claude\claude_desktop_config.json | ConvertFrom-Json
```

---

## Các Công Cụ Có Sẵn

Sau khi cấu hình, Claude có quyền truy cập các công cụ sau:

| Công Cụ | Mục Đích |
|---------|----------|
| `generate_indicator` | Tạo indicator PineScript v6 |
| `generate_strategy` | Tạo strategy có thể backtest |
| `validate_pinescript` | Kiểm tra lỗi code |
| `migrate_to_v6` | Nâng cấp script v5 lên v6 |
| `analyze_complexity` | Phân tích sử dụng tài nguyên |
| `export_script` | Lưu code ra file .pine |
| `generate_deployment_guide` | Hướng dẫn triển khai |
| `generate_testing_checklist` | Tạo danh sách kiểm tra |
| `analyze_backtest` | Phân tích kết quả strategy |
| `generate_alert_message` | Tạo template message webhook |
| `generate_webhook_server` | Tạo code server webhook |
| `generate_alert_condition` | Tạo code alertcondition() |

---

## Tạo Bản Release

Dành cho người duy trì tạo package phân phối:

```bash
# Build và tạo zip release
npm run release

# Kết quả: tradingview-pinescript-mcp-v1.0.0.zip
```

Package release bao gồm:
- Thư mục `dist/` đã compile
- `node_modules/` cho production
- Script cài đặt cho Mac và Windows
- Tài liệu hướng dẫn người dùng

---

## Hỗ Trợ

- **Báo lỗi**: Tạo issue trên GitHub Issues
- **Tài liệu**: Xem README.md và README-USERS.md
- **Tham khảo PineScript**: Xem `.claude/skills/pinescript-v6.md`
