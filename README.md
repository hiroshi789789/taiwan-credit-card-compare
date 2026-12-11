# 台灣信用卡優惠比較

一個整理台灣信用卡回饋與申辦優惠的公開比較網站，涵蓋現金回饋、海外回饋（日本／韓國／其他海外）、網購、外送、交通、餐飲、哩程等 **23 個分類、144 筆卡片資料**，並提供銀行篩選與多重條件篩選，方便快速找到適合自己消費習慣的卡。

## 功能特色

- **23 個分類**：國內現金回饋、日本回饋、韓國回饋、其他海外、網購、外送平台、行動支付·超商、超商聯名、加油、交通卡、餐飲、百貨購物、保費回饋、影音串流、繳費回饋、紅利點數、寵物與生活、運動健身、飯店聯名、頂級卡、旅遊哩程、學生可申辦、新戶首刷禮
- **銀行篩選**：點選銀行色標晶片，跨分類列出該銀行全部卡片
- **條件篩選（可疊加）**：免年費、回饋無上限、熱門討論
- **完整條件彈窗**：每張卡的回饋率拆解、上限、關鍵條件、年費與減免條件、首刷禮、截止日，以及連到發卡銀行官網的連結
- **深色模式**：跟隨系統偏好，可手動切換並記住選擇
- **響應式版面**：卡片統一等寬等高，手機與桌機皆可順暢瀏覽

## 本機執行

本站是純前端靜態頁面，不需要建置步驟。在 repo 根目錄啟動任一靜態伺服器即可：

```bash
python3 -m http.server 8000
# 開啟 http://localhost:8000
```

或使用 Node：

```bash
npx serve .
```

直接以瀏覽器開啟 `index.html` 也可瀏覽（資料已內嵌於頁面）。

## 資料更新 SOP

卡片資料的唯一來源是 [`data/cards-data-1.json`](data/cards-data-1.json) 與 [`data/cards-data-2.json`](data/cards-data-2.json)（`categories` 只放在第 1 個檔，`records` 分散在兩檔），`index.html` 內嵌的資料（deflate 壓縮後以 base64 儲存、頁面載入時解壓）由腳本產生，**請勿直接編輯 `index.html` 裡的 DATA_B64 區塊**。

1. 編輯兩個 data 檔：
   - `categories`：分類定義（`label` 分類名稱、`intro` 分類簡介），鍵值即分類代碼，順序即頁面分頁順序
   - `records`：卡片紀錄陣列，陣列順序即分類內排名順序。每筆欄位：
     - `card` 卡名、`issuer` 發卡銀行
     - `rate` 回饋率（疊加型回饋請拆解寫明，避免「最高 X%」誤導）
     - `cap` 回饋上限、`conditions` 關鍵條件（登錄、通路、門檻等）
     - `annual_fee` 年費與減免條件、`signup_offer` 新戶首刷禮、`deadline` 活動截止日
     - `category_tags` 所屬分類代碼陣列
     - `nocap` 主回饋是否無上限（`1`/`0`，供「回饋無上限」篩選使用；主回饋有任何月上限即填 `0`）
     - `trending`（選填）近期討論度高填 `true`，並以 `buzz_note` 寫一線討論重點
     - `official_source`（選填）發卡銀行官方卡片／活動頁連結；查不到官方頁時省略此欄，不要放第三方連結
2. 執行注入腳本，把資料重新寫入 `index.html`：

   ```bash
   node scripts/embed-data.mjs
   ```

3. 本機啟動伺服器檢查：分類分頁、銀行篩選、三個條件篩選、深色模式與彈窗是否正常。
4. 提交並推送，GitHub Pages 會自動部署（見下節）。

> 資料維護原則：回饋率、年費與截止日一律以發卡銀行官網公告為準；不同來源數字不一致時，採較保守的數字並註明「以官網為準」。多數 2026 年下半年活動於 **2026-12-31** 截止，2027 年權益需在各銀行公告後重新查證更新。

## 部署到 GitHub Pages

本網站是純靜態頁面，直接以分支部署即可，不需建置流程：

1. 將 repo 推送到 GitHub（見下方「推送到你的 GitHub」）。
2. 到 GitHub repo 的 **Settings → Pages**，將 **Build and deployment → Source** 設為 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
3. 之後每次推送到 `main`，GitHub Pages 會自動更新，網站網址為 `https://<你的帳號>.github.io/<repo 名稱>/`。

## 推送到你的 GitHub

```bash
# 1. 先在 GitHub 建立一個空的 repo（不要勾選 README 初始化）
# 2. 在本機 repo 目錄執行：
git remote add origin https://github.com/<你的帳號>/<repo 名稱>.git
git branch -M main
git push -u origin main
```

## 免責聲明

本站非銀行官方網站，資料整理自各發卡銀行公開公告與活動頁面，僅供參考。回饋活動、年費與申辦條件以發卡銀行官網公告為準，申辦前請務必至官網確認最新資訊；本站不保證資料即時性與完整性，亦不對依本站資訊申辦之結果負責。

## 授權

MIT License，詳見 [LICENSE](LICENSE)。
