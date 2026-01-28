# CLAUDE.vi.md - Hướng Dẫn Cho AI Agent về PineScript MCP Server

## Tổng Quan Dự Án

Đây là một **MCP (Model Context Protocol) server** cung cấp các công cụ tạo và kiểm tra code PineScript v6 cho TradingView. Server cho phép Claude Desktop và Claude Code hỗ trợ người dùng tạo indicator và strategy giao dịch.

## Thông Tin Nhanh

| Khía Cạnh | Chi Tiết |
|-----------|----------|
| **Ngôn ngữ** | TypeScript (compile sang JavaScript) |
| **Runtime** | Node.js v18+ |
| **Giao thức** | MCP (Model Context Protocol) |
| **Đối tượng người dùng** | Người dùng TradingView muốn tạo code PineScript |
| **Đầu ra** | Code PineScript v6 cho indicator/strategy |

## Cấu Trúc Dự Án

```
pinescript-mcp/
├── src/
│   ├── index.ts              # Điểm vào MCP server
│   ├── tools/
│   │   ├── generation.ts     # Công cụ tạo code
│   │   ├── validation.ts     # Công cụ kiểm tra code
│   │   ├── deployment.ts     # Công cụ hỗ trợ triển khai
│   │   └── webhook.ts        # Công cụ tích hợp webhook
│   ├── templates/
│   │   ├── index.ts          # Export template
│   │   └── components/       # File template PineScript
│   │       ├── indicators/   # Template indicator
│   │       ├── strategies/   # Template strategy
│   │       ├── mean-reversion.pine
│   │       └── trend-following.pine
│   └── runtime/              # Mô phỏng thực thi PineScript
├── dist/                     # JavaScript đã compile (sau khi build)
├── tests/                    # File test (Vitest)
├── scripts/
│   └── build-release.sh      # Script đóng gói release
├── .claude/
│   ├── plugin.json           # Manifest plugin Claude Code
│   └── skills/
│       └── pinescript-v6.md  # Tham khảo ngôn ngữ PineScript
├── setup-mac.sh              # Tự động cấu hình macOS
├── setup-windows.bat         # Tự động cấu hình Windows
├── README.md                 # Tài liệu cho lập trình viên
├── README-USERS.md           # Hướng dẫn người dùng không chuyên kỹ thuật
├── INSTRUCTIONS.md           # Hướng dẫn cài đặt (Tiếng Anh)
├── INSTRUCTIONS.vi.md        # Hướng dẫn cài đặt (Tiếng Việt)
├── package.json
└── tsconfig.json
```

## Các Lệnh Chính

```bash
# Cài đặt dependencies
npm install

# Build TypeScript
npm run build

# Chạy chế độ phát triển (hot reload)
npm run dev

# Chạy test
npm test
npm run test:run      # Chạy một lần
npm run test:watch    # Chế độ theo dõi

# Tạo package release
npm run release

# Kiểm tra lint
npm run lint
```

## Kiến Trúc Công Cụ

MCP server cung cấp các nhóm công cụ sau:

### Công Cụ Tạo Code (`src/tools/generation.ts`)
- `generate_indicator` - Tạo indicator từ mô tả
- `generate_strategy` - Tạo strategy có thể backtest
- `modify_script` - Phân tích yêu cầu chỉnh sửa
- `explain_script` - Giải thích code hiện có

### Công Cụ Kiểm Tra (`src/tools/validation.ts`)
- `validate_pinescript` - Kiểm tra cú pháp và best practice
- `analyze_complexity` - Phân tích sử dụng tài nguyên
- `migrate_to_v6` - Chuyển đổi từ v5 sang v6

### Công Cụ Triển Khai (`src/tools/deployment.ts`)
- `export_script` - Lưu ra file .pine
- `generate_deployment_guide` - Hướng dẫn triển khai TradingView
- `generate_testing_checklist` - Đề xuất kiểm tra
- `analyze_backtest` - Phân tích hiệu suất strategy

### Công Cụ Webhook (`src/tools/webhook.ts`)
- `generate_alert_message` - Template message webhook
- `generate_webhook_server` - Boilerplate server (Express/FastAPI/Flask)
- `generate_alert_condition` - Code alertcondition()

## Khi Hỗ Trợ Người Dùng

### Vấn Đề Cài Đặt

1. **Kiểm tra yêu cầu hệ thống**: Node.js v18+, npm v9+
2. **Xác minh vị trí cấu hình**:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
3. **Đảm bảo đường dẫn tuyệt đối** trong cấu hình
4. **Nhắc khởi động lại Claude Desktop** sau khi thay đổi cấu hình

### Vấn Đề Cài Đặt Thường Gặp

| Vấn Đề | Giải Pháp |
|--------|-----------|
| Công cụ không hiển thị | Kiểm tra cú pháp JSON, khởi động lại Claude |
| "node not found" | Cài đặt Node.js từ nodejs.org |
| "Cannot find module" | Chạy `npm install && npm run build` |
| Permission denied | Chạy `chmod +x` trên shell script |

### Yêu Cầu Tạo Code

Khi người dùng yêu cầu code PineScript:
1. Dùng `generate_indicator` cho công cụ hiển thị (RSI, MACD, bands)
2. Dùng `generate_strategy` cho logic giao dịch có backtest
3. Luôn tạo **PineScript v6** (bắt đầu với `//@version=6`)
4. Dùng hàm có namespace (`ta.rsi()` không phải `rsi()`)

### Yêu Cầu Kiểm Tra

Khi người dùng chia sẻ code:
1. Dùng `validate_pinescript` để kiểm tra lỗi
2. Dùng `analyze_complexity` cho vấn đề hiệu suất
3. Dùng `migrate_to_v6` cho script v5 cũ

## Điểm Chính PineScript v6

Cú pháp cần thiết để tạo code:

```pinescript
//@version=6
indicator("Tên", overlay=true)  // hoặc strategy()

// Input
length = input.int(14, "Độ dài", minval=1)

// Tính toán dùng namespace ta.*
rsi = ta.rsi(close, length)
[macd, signal, hist] = ta.macd(close, 12, 26, 9)

// Vẽ đồ thị
plot(rsi, "RSI", color=color.blue)
plotshape(condition, style=shape.triangleup, location=location.belowbar)

// Lệnh vào (chỉ cho strategy)
strategy.entry("Long", strategy.long, when=longCondition)
strategy.exit("Exit", "Long", stop=stopPrice, limit=targetPrice)

// Multi-timeframe (luôn dùng lookahead_off)
htfClose = request.security(syminfo.tickerid, "D", close, lookahead=barmerge.lookahead_off)

// Alert
alertcondition(condition, "Tiêu đề", "Tin nhắn với {{ticker}}")
```

## Thay Đổi v6 so với v5

| v5 (Cũ) | v6 (Hiện tại) |
|---------|---------------|
| `study()` | `indicator()` |
| `security()` | `request.security()` |
| `na` cho boolean | Boolean không thể là na |
| `dynamic_requests=true` | Đã xóa (mặc định là dynamic) |

## Kiểm Tra Sau Khi Thay Đổi

Sau khi chỉnh sửa tools:

```bash
# Chạy tất cả test
npm run test:run

# Chạy file test cụ thể
npm test -- tests/unit/validation.test.ts

# Kiểm tra TypeScript compile
npm run build
```

## Tạo Bản Release

Để phân phối cho người dùng không chuyên kỹ thuật:

```bash
npm run release
# Tạo ra: tradingview-pinescript-mcp-v1.0.0.zip
```

Release bao gồm dist/ đã build sẵn, node_modules/, và script cài đặt.

## File Quan Trọng Cần Biết

| File | Mục Đích |
|------|----------|
| `src/index.ts` | Khởi tạo MCP server |
| `src/tools/*.ts` | Triển khai công cụ |
| `src/templates/index.ts` | Template tạo code |
| `.claude/skills/pinescript-v6.md` | Skill tham khảo ngôn ngữ |
| `setup-mac.sh` | Tự động cấu hình macOS |
| `setup-windows.bat` | Tự động cấu hình Windows |

## Best Practices

1. **Luôn dùng cú pháp v6** - Không bao giờ tạo code v5
2. **Bao gồm giới hạn tài nguyên** - `max_lines_count`, `max_labels_count`
3. **Tránh repainting** - Dùng `lookahead=barmerge.lookahead_off`
4. **Xử lý giá trị na** - Dùng `nz()` hoặc kiểm tra `na()`
5. **Comment theo section** - Tổ chức code với phần rõ ràng
6. **Test trên nhiều timeframe** - Code tạo ra phải hoạt động phổ quát

## Nhận Hỗ Trợ

- **Tham khảo PineScript**: `.claude/skills/pinescript-v6.md`
- **Hướng dẫn người dùng**: `README-USERS.md`
- **Hướng dẫn cài đặt**: `INSTRUCTIONS.md` hoặc `INSTRUCTIONS.vi.md`
- **Tài liệu TradingView**: https://www.tradingview.com/pine-script-docs/

---

## Thuật Ngữ Tiếng Việt - Tiếng Anh

| Tiếng Việt | Tiếng Anh |
|------------|-----------|
| Chỉ báo | Indicator |
| Chiến lược | Strategy |
| Backtest | Backtesting |
| Điểm vào | Entry |
| Điểm thoát | Exit |
| Cắt lỗ | Stop Loss |
| Chốt lời | Take Profit |
| Khung thời gian | Timeframe |
| Xu hướng | Trend |
| Đường trung bình động | Moving Average |
| Mức quá mua | Overbought |
| Mức quá bán | Oversold |
