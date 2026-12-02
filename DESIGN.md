# Fun Games Design Notes

## Direction

Neptune 僅是第一層入口身分。進入後，遊戲以功能分區與平面遊戲卡呈現，不再把 Sudoku、Gomoku 等內容畫成另一批星球。英雄區保持精簡，遊戲舞台是主要視覺重心。

## Palette

- Space: `#060b1d`
- Panel: `#101d43`
- Neptune: `#5aa8ff`
- Aqua: `#65e4ff`
- Reset mint: `#54f0bf`
- Text: `#f5f8ff`

## Structure

- Compact Neptune identity
- Strategy & Logic：2 × 2 遊戲卡
- Reset Room：Emoshredder 獨立編輯式區塊
- One same-page stage for every complete game
- Mobile keeps the same two-part information hierarchy

## Interaction

目前遊戲以 `aria-current` 標示，鍵盤焦點清楚可見，瀏覽器歷史會跟隨 `?game=`，載入失敗時提供重試。頁面也尊重 reduced-motion 設定。

`styles.css` 是入口介面的設計規範來源。
