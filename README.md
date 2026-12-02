# Fun Games · Neptune

可直接部署到 GitHub Pages 的單一遊戲入口。五個完整原始頁面都在同一個 repository，使用者不必跳往舊網站。

## 遊戲分區

- **Strategy & Logic**：Sudoku 數獨、Gomoku 五子棋、Go 圍棋、Gem 連連看
- **Reset Room**：Emoshredder 情緒粉碎機

## 資料夾結構

```text
fun-games/
├── index.html                 # Neptune 入口與遊戲舞台
├── app.js                     # 遊戲切換、網址狀態與 iframe 管理
├── styles.css                 # Neptune 專屬介面
├── tools/                     # 五個完整原始遊戲頁面
├── shared/game-audio.js       # 本機合成的棋盤遊戲音效
├── shared/legacy-ui.js        # 可存取提示視窗
└── content-manifest.json      # 遊戲與路徑清單
```

## 使用與發佈

直接以網站伺服器開啟根目錄，或將整個資料夾發佈為獨立 GitHub Pages repository。可用 `?game=go`、`?game=emoshredder` 等網址直接開啟指定遊戲；預設為 `?game=sudoku`。

原頁面未使用 CSV 或 PDF。Gomoku 與 Go 原本依賴外部音效網址，現在改為 repository 內的 Web Audio 合成音效。部分原始頁面仍透過 Google Fonts 與 Font Awesome 載入字型及圖示。
