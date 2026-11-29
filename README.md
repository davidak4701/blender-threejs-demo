# Blender × Three.js 互動實驗室

以筆記《Blender 與 Three.js 入門：三種工作流實測修正版 v2》中的兩個完整程式範例製作的中文互動展示：

- **旋轉立方體**：用 `BoxGeometry`、材質、光源與動畫建立最小場景。
- **40 × 25 InstancedMesh**：以同一份盒狀幾何與材質建立 1,000 個 instance，並保留 `instanceMatrix.needsUpdate = true` 的關鍵步驟。

可在頁面中切換範例、拖曳或觸控旋轉視角、滾輪／雙指縮放、暫停動畫、調整速度與顏色。網站不使用 CDN、API 金鑰、後端或外部模型檔。

## 開發

需求：Node.js 20+。

```bash
npm install
npm run dev
```

再以瀏覽器開啟 Vite 顯示的本機網址。Production 建置與預覽：

```bash
npm run build
npm run preview
```

## 部署

`vite.config.js` 使用 `base: './'`，因此打包資產採相對路徑，可部署在 GitHub Pages 的 repository 子路徑。`.github/workflows/deploy.yml` 會在 `main` 分支更新時自動建置並部署 `dist`。

## 來源

原影片：[Blender 與 Three.js 入門](https://www.youtube.com/watch?v=LTSHPjxuwlw)。本專案只整理兩個公開完整程式範例與操作說明，沒有公開原始私人筆記。

## 版本

- Three.js `0.187.0`
- Vite `8.4.0`
