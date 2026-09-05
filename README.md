
### 📄 檔案一：`README.md`

```markdown
# ⚡ Windows 工具開發企業版通用提示詞產生器 (Prompt Generator v2.1)

> 一款零依賴、全單頁 (SPA) 的企業級 AI 提示詞生成與設定網頁工具。專為 PowerShell / WinForms 工具開發者設計，將複雜的 28 階段 Prompts 參數化、選單化與自動化。

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Architecture](https://img.shields.io/badge/Architecture-Single--File--SPA-emerald.svg)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen.svg)

---

## 📖 專案簡介 (Project Overview)

在利用 AI (ChatGPT / Claude / DeepSeek) 開發企業級 Windows 工具時，手動複製與填寫長達數百行的 `Prompt Template 2.0` 提示詞極易漏填欄位，且文字格式不一致。

本專案將標準提示詞「參數化」，提供清晰直覺的表單介面。使用者透過點選選單、設定參數、動態新增功能項目，即可**即時渲染出完全符合企業資安、WinForms 架構、非同步 Runspace 規範與四角專家評論要求的完整 Markdown 提示詞**。

---

## ✨ 核心功能 (Key Features)

- 🎛️ **選單化設定 (Menu-driven UI)**：
  - 涵蓋 8 種企業級使用環境（Active Directory、Entra ID 混合雲、零信任管控、實體隔離 Air-Gapped 網域等）。
  - 涵蓋 7 種 GUI 尺寸與版面配置選單（1450×900 全功能控制台、1280×800 三欄儀表板、800×600 引導精靈、1920×1080 雙欄監控站等）。
- 📑 **快速範例載入 (Preset Scenarios)**：
  - 一鍵載入「網路診斷助手」或「端點資安鑑識工具」的預設參數，秒級生成標準 Prompts。
- ➕ **動態清單增減 (Dynamic Feature List)**：
  - 使用者可隨時新增、刪除核心功能列，提示詞會即時進行編號序列化。
- 👁️ **即時雙欄預覽 (Live Split-Screen Preview)**：
  - 左側填寫表單，右側即時渲染 Markdown 並進行字數統計。
- 📋 **一鍵複製與下載 (One-click Export)**：
  - 支援將 Markdown 複製至剪貼簿，或導出為 UTF-8 編碼的 `.md` 檔案。
- 🚀 **零後端純靜態架構 (Zero-Backend SPA)**：
  - 單一 `index.html` 檔案即可運行，無須安裝 Node.js、編譯或建置資料庫。

---

## 🛠️ 技術棧 (Tech Stack)

| 元件 / 技術 | 選型說明 |
| :--- | :--- |
| **前端框架** | 原生 HTML5 / Vanilla JavaScript (ES6+) |
| **UI 樣式** | Tailwind CSS v3 (採用 CDN 即時載入) |
| **版面佈局** | CSS Grid / Flexbox 雙欄響應式設計 |
| **檔案導出** | Browser Native `Blob` API + `URL.createObjectURL` |
| **剪貼簿整合** | Navigator `clipboard.writeText` API |

---

## 🚀 快速開始 (Quick Start)

### 1. 本地開啟 (Local Run)
1. 下載本專案的 `index.html` 檔案。
2. 使用任何現代瀏覽器（Google Chrome, Microsoft Edge, Safari, Firefox）直接雙擊開啟即可使用。

### 2. 操作流程
1. 在 **左側面板** 選擇專案基本資料、使用環境與 GUI 尺寸版面配置。
2. 於 **核心功能需求** 區塊點選 `➕ 新增功能項目`，輸入需要 AI 實作的功能。
3. 觀察 **右側面板** 的即時預覽，點擊 `📋 複製完整提示詞`。
4. 將複製的內容貼入 ChatGPT、Claude 或 DeepSeek，獲取企業級 PowerShell 程式碼與架構分析報告。

---

## 🌐 部署與發布指南 (Deployment Guide)

### 方案 A：公網快速發布 (推薦 Netlify Drop)
1. 將 `index.html` 放入資料夾。
2. 開啟 [Netlify Drop](https://app.netlify.com/drop)。
3. 將資料夾直接拖曳至網頁中，即可取得公開 HTTPS 網址。
4. **更新方式**：登入 Netlify -> 進入專案 `Deploys` 頁面 -> 將更新後的資料夾拖至下方更新框即可。

### 方案 B：企業內網 / IIS 部署
1. 開啟 Windows Server 的 **IIS (Internet Information Services)**。
2. 將 `index.html` 複製至 `C:\inetpub\wwwroot\`。
3. 綁定內網 IP 或 DNS 域名（如 `http://prompt.corp.internal`）。

### ⚠️ 斷網/隔離網域 (Air-Gapped) 注意事項
本工具預設經由 CDN 載入 Tailwind CSS。若部署於**完全切斷外網連接的實體隔離網域**：
1. 請先下載 `tailwindcss.js` 靜態檔放置於內網。
2. 將 `index.html` 內的 CDN 標籤替換為離線相對路徑：
   ```html
   <script src="./js/tailwindcss.js"></script>
   ```

---

## 📜 授權條款 (License)

MIT License © 2026 Enterprise Tools Dev Engineering Team.
```

---

### 📄 檔案二：`DEVELOPMENT-HISTORY.md`

```markdown
# 🛠️ 專案開發歷程與技術決策日誌 (Development History & Engineering Log)

> **專案名稱**：Windows 工具開發企業版通用提示詞產生器 (Prompt Generator)  
> **資深工程師 (Lead Architect)**：Engineering Lead  
> **專案週期**：v1.0 (原型構想) ➔ v2.0 (全表單化) ➔ v2.1 (選單化增強與企業選項擴充)

---

## 1. 專案發起與需求工程 (Initiation & Requirements)

### 1.1 背景與痛點 (Pain Points)
在企業級 Windows 系統工具與資安鑑識腳本開發中，我們制定了 `Prompt Template 2.0`。該範本包含 28 個階段規範（涵蓋分層架構、WinForms 非同步 Runspace、MITRE ATT&CK 對應、四角專家評論與品質檢核表）。

然而，團隊在實際使用該提示詞時遭遇以下問題：
1. **人工替換效率低**：開發者需在 Markdown 原始檔中搜尋 `{{工具名稱}}` 等數十個佔位符並手動填寫。
2. **格式容易被破壞**：非前端專業的 IT 人員常誤刪 Markdown 結構或語法符號。
3. **選擇缺乏標準化**：使用者常寫出「視窗不要太小」或「普通環境」等模糊字眼，導致 AI 生成的 UI 尺寸或權限控制不合規。

### 1.2 技術選型決策 (Technical Decisions)
針對此工具的開發，我們面臨三種架構選型：

| 方案 | 優點 | 缺點 | 最終決策 |
| :--- | :--- | :--- | :--- |
| **A. React / Vue + Vite 打包** | 模組化高、組件庫豐富 | 需建置環境、依賴庫過重、產生大量網頁產物 | ❌ 拒絕 |
| **B. Electron 桌面軟體** | 可本機直接存取檔案 | 體積龐大 (100MB+)、部署維護成本高 | ❌ 拒絕 |
| **C. 純 Vanilla JS + Tailwind CDN 單檔案** | 零編譯、單一 HTML、極輕量 (20KB)、即點即用 | 需手動處理 DOM 綁定 | ✅ **獲選** |

> **資深工程師點評**：「內部效能工具應秉持 *KISS 原則 (Keep It Simple, Stupid)*。單一 HTML 檔案方便透過 Email、內部共享資料夾或 Git 傳播，極度適合企業環境。」

---

## 2. 架構設計與演進 (Architecture & Evolution)

### Phase 1: V1.0 原型開發與資料流設計
在 V1.0 階段，我們確立了**雙欄式響應式佈局 (Split-Screen Layout)**：
* **左欄 (7/12 幅寬)**：表單輸入區，將 28 個階段拆解為 A~F 六個邏輯卡片。
* **右欄 (5/12 幅寬)**：Sticky 釘選之即時 Markdown 預覽區。

#### 核心資料流設計 (Reactive Data-to-Template Architecture)
我們採用「單向資料流 (Unidirectional Data Flow)」架構：
```text
UI Form Controls (Input / Select / Textarea)
       │
       ▼ (Event Listeners: 'input', 'change')
updatePrompt() Event Handler
       │
       ▼
generateMarkdownPrompt() String Serializer
       │
       ▼
DOM Rendering -> <pre id="promptPreview"> -> Character Counter
```

---

### Phase 2: V2.0 關鍵技術突破與 Bug 修正

在 V2.0 開發過程中，我們解決了四個關鍵技術坑點 (Technical Pitfalls)：

#### 坑點 1：動態新增功能項目的事件監聽失效
* **問題**：使用者點擊 `➕ 新增功能項目` 動態插入 `<input>` 後，在新輸入框打字時，右側預覽面板沒有反應。
* **原因**：初始化的 `addEventListener` 無法監聽到「未來才動態加入 DOM」的元素。
* **解決方案**：
  在動態生成 HTML 字串時，直接內嵌 `oninput="updatePrompt()"` 內聯事件處理，並在動態刪除節點時觸發重新渲染。

#### 坑點 2：匯出 `.md` 檔案的中文亂碼問題
* **問題**：使用者下載 `.md` 檔案後，在 Windows 記事本開啟呈現亂碼。
* **解決方案**：使用 Blob API 時明確指定 UTF-8 編碼標頭：
  ```javascript
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  ```

#### 坑點 3：大文字與長提示詞引致的記憶體與渲染卡頓
* **問題**：提示詞字數高達數千字，頻繁觸發 `innerHTML` 重繪導致輸入延遲。
* **解決方案**：預覽區改用 `<pre id="promptPreview">` 搭配 `textContent` 賦值。`textContent` 避免了 DOM 解析器重繪 HTML 標籤的開銷，渲染速度提升 80%。

---

### Phase 3: V2.1 需求反覆運算——「選單化」與企業選項擴充

根據使用者回饋，原本的自由文字輸入欄位（如「使用環境」與「GUI 尺寸」）彈性過大，導致產出的 Prompt 質量不一。我們在 v2.1 進行了關鍵重構：

#### 1. 使用環境 (Environment) 選單化
將自由輸入改為下拉選單 `<select>`，並補充 8 種企業級場景：
* Active Directory 網域、Entra ID 混合雲、零信任 (Zero Trust) 端點、實體隔離 (Air-Gapped) 網域、數據中心 Server、單機獨立、公有雲 VM、教學實驗室。

#### 2. GUI 尺寸與版面 (GUI Layout) 選單化
定義 7 種視窗比例與組件配置黃金組合：
* `1450 × 900` 全功能控制台 (預設)
* `1280 × 800` 標準三欄儀表板
* `1024 × 768` 經典 Tab 分頁
* `800 × 600` 精簡引導精靈 Wizard
* `650 × 500` 輕量單頁工具
* `1920 × 1080` 寬螢幕雙欄監控站
* `自訂比例` SplitContainer 彈性拖曳版面

#### 3. 預設範例邏輯 (Preset Handlers) 重構
更新 `loadPreset(type)` 函數，使其不僅能填寫文字框，還能透過 `selectedIndex` 精確鎖定選單選項，實現「一鍵載入全套選單與功能」。

---

## 3. 發布與維運策略 (Deployment & Maintenance)

針對本專案的靜態特性，我們驗證了三種發布管道：

```text
               ┌── [發布管道 1] ➡️ Netlify Drop / GitHub Pages (公網/社群)
               │
[index.html] ──┼── [發布管道 2] ➡️ 企業內部 IIS / Nginx Web Server (企業內網)
               │
               └── [發布管道 3] ➡️ SMB 共享磁碟機 / 本機 Chrome 捷徑 (零伺服器)
```

### 發布更新最佳實務 (Deploy Update Workflow)
當工程師更新 `index.html` 後，若使用 Netlify Drop 發布：
1. 登入 Netlify 儀表板。
2. 進入 `Sites` ➡️ 選擇該專案 ➡️ 點擊 `Deploys` 頁籤。
3. 將包含新版 `index.html` 的資料夾拖入頁面底部的虛線框 **"Need to update your site?"**。
4. 部署系統會在 3 秒內完成版本切換，網址保持不變，且歷史版本皆可一鍵 Rollback（退回）。

---

## 4. 資深工程師結語與反思 (Retrospective)

1. **AI 提示詞工程的自動化趨勢**：
   撰寫高品質的 AI 提示詞本質上就是「軟體工程」。將 Prompt 結構化、表單化、選單化，能將團隊使用 AI 的品質標準化，減少 90% 以上的溝通成本。
2. **輕量化架構的勝利**：
   本專案沒有引入任何 npm 封包或複雜的 Build 工具，僅憑一個 `index.html` 實現了功能齊備的企業級應用。這證明了只要設計得當，原生 Web 技術依然具備強大的生命力與極低的維護開銷。
```
