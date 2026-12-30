# AI 工具開發工作台 V3.0.1

- [開啟 V3.0.1 線上版](https://hou-yuch.github.io/my-prompt-tool/AI_TOOL_DEVELOPMENT_STUDIO_V3.0.1.html)
- [開啟舊版 Windows 工具 AI 提示詞產生器](https://hou-yuch.github.io/my-prompt-tool/)

## V3.0.1 版本說明

V3.0.1 是供初學者、自學者、講師與工具開發者使用的 AI 協作開發工作台，整合教材、開發精靈、提示詞整理與測試驗收，提供 Windows PowerShell 與 Web 兩條開發軌道。新版以獨立網頁發布，舊版首頁與程式檔保留。

### 主要功能

- **教材學習**：通用開發模型、需求分析、技術選擇、六層架構、八階段流程、AI 協作、案例與名詞解說。
- **實作演練**：存檔與 F12 排錯、支出工具實作、AI 翻車急救卡、案例庫及教育訓練工作單。
- **開發精靈**：逐步整理需求、技術選型、輸入／處理／輸出、提示詞與實測驗收紀錄。
- **通用提示詞**：使用日常範本整理需求卡，產生分階段開發提示詞。
- **專業工作台**：Windows PowerShell 與 Web 軌道各提供新專案、除錯流程；可由首頁開啟對應軌道。
- **測試與驗收**：提供測試、缺陷回報、交付檢查與觀念檢核，協助記錄實際驗證結果。

### 初學者介面與導覽

- 首頁統一「試玩 → 存檔與測試 → 使用 AI → 建立自己的工具」路線；先讀教材仍是選用路線。
- 跟做步驟明示本頁與下載工具的操作視窗、正常範例重設及 350／1450 元核對點。
- 精靈第 4 步可預覽並確認載入完整支出需求與三類待驗證案例；不改軌道或其他工作區，沿用原資料格式。
- 第 5～6 步補上「確認需求 → 改選核心 MVP → 取得完整程式 → 存檔實測」指引；工作台不代為取得程式或自動通過驗收。
- 左側可搜尋教材標題與操作關鍵字；搜尋不讀取或保存專案輸入與實測證據。
- 可使用鍵盤「跳到主要內容」，並支援減少動態偏好。
- 教材保留已開啟章節進度，另提供本次頁面有效的「已閱讀」手動勾選；後者不寫入草稿或 JSON。
- 精靈提供白話說明及可展開的進階選項；既有專業功能與資料格式保留。
- 第 6 章補上新對話、貼提示詞、敏感資料、分階段／分段與截斷處理，並從首頁及實作串接。
- 存檔、副檔名、F12 與下載位置附操作示意圖；圖解不是實機截圖。
- 支出輸入旁提供常見錯誤對照表，保留原有嚴格驗證，不自動猜測或清理資料。

### 如何使用

1. 點選上方「開啟 V3.0.1 線上版」。
2. 第一次使用可由首頁「10 分鐘跟做」開始，依需要查閱教材；已有需求可進入「開發精靈」。
3. 選擇 Windows 或 Web 軌道，填寫需求與限制，檢查產生的提示詞。
4. 將提示詞交給自行選用的 AI，審查產出程式後，在自己的測試環境執行。
5. 將實際測試結果、問題與證據填入驗收紀錄；尚未測試的項目保持待驗證。

### 資料保存與使用限制

- 工作台在瀏覽器中整理與產生文字，不會代為呼叫 AI API 或執行產出的程式。
- 本機暫存提供分級設定；預設不保存需求文字、程式碼、日誌等內容。請先閱讀頁面上的保存說明再提高保存等級。
- 本機儲存與手動匯出的備份未加密，請勿填入密碼、Token、個資或機密證據。
- V3.0.1 沿用 V2.5-05 JSON／草稿資料格式；產品版本與資料格式版本分開管理。
- 本頁提供線上使用入口，不另列新版 HTML 下載連結。公開網頁及公開儲存庫仍可被瀏覽器另存或取得原始碼，無法以移除連結保證禁止下載。
- 本次發布已確認公開網址回應 HTTP 200、發布內容與本機檔案一致，並通過三段內嵌 JavaScript 語法檢查；本次另以 Windows 無頭 Edge 完成 65 項瀏覽器檢查，涵蓋新導覽、搜尋、精靈選項、教學圖解、支出錯誤案例、實際示範檔下載、列印結構與窄視窗，另完成本次四項修正的 66 項針對性檢查（含載入取消、工作區隔離、實測狀態重設與新舊版資料相容），並重跑既有整合自測 143/143。尚未完成全部人工操作、實體列印與跨瀏覽器驗收。

---

以下保留舊版使用說明。

# Windows 工具 AI 提示詞產生器 v3

這是一個在瀏覽器中執行的提示詞產生器，協助整理 Windows、PowerShell 與 WinForms 新專案或除錯維護需求。它會產生 Markdown 提示詞，不會呼叫 AI API，也不會執行產出的 PowerShell。

目前架構是 **no build、no CDN、no backend**：正式頁面只使用原生 HTML、CSS、JavaScript 與瀏覽器 API，不需要 Node.js 或套件安裝。

## 專案網址

- 固定專案網址：<https://hou-yuch.github.io/my-prompt-tool/>
- 此 v3 功能分支尚未執行公開部署與部署後驗證；以上是專案固定入口，不代表公開頁目前已是 v3。

## 本機使用

將下列五個執行檔放在同一資料夾，保持檔名不變：

```text
index.html
styles.css
prompt-engine.js
storage.js
app.js
```

直接用現代瀏覽器開啟 `index.html` 即可，不需要本機伺服器。若要連同授權、歷程與測試一起保存或移交，請複製整個專案資料夾，而不是只複製 `index.html`。

## 主要功能

- 「新專案」與「除錯維護」兩種提示詞模式。
- 表單必填驗證、預設範例、動態功能清單及即時 Markdown 預覽。
- 複製提示詞、下載 UTF-8 Markdown、手動匯出與匯入 JSON。
- 將多行使用者輸入、錯誤訊息與程式碼標記為不可信資料；此邊界用來降低提示詞注入風險，不保證完全阻止攻擊。
- 將執行階段第三方模組與建置／封裝工具分開描述，避免把 `Invoke-PS2EXE` 誤列為目標電腦的執行階段相依性。
- 可要求具規則版本、權重、原始證據、資料缺口、信心與 MITRE ATT&CK 來源的 0–100 風險評分；資料不足或規則無法驗證時要求輸出「不可評分」。

## 目標 AI 設定檔

工具只提供以下四個設定檔；它們共用安全與交付規則，只調整互動節奏及輸出分段方式：

- `generic`（通用 AI）：先摘要理解，再按階段輸出。
- `chatgpt`（ChatGPT）：使用可續接章節並保留驗收與未完成項。
- `claude`（Claude）：先界定既有程式範圍並逐檔說明，再提出必要變更。
- `gemini`（Gemini）：先列出檔案與上下文邊界，再列產物並分段驗證。

設定檔不保證模型一定遵循。產生提示詞後，仍由使用者自行送交所選 AI。

## 隱私與本機保存

### 自動保存是選擇加入

頁面初始不保存表單。只有使用者明確勾選「在此瀏覽器保存一般專案設定」後，工具才會使用 LocalStorage，鍵名為：

```text
my-prompt-tool:v3:project
```

保存記錄包含版本、模式及目標模型中繼資料；`formData` 只允許下列一般新專案欄位：

```text
toolName, toolEnName, toolType, targetUsers, environment, deployScale,
purpose, osEnv, psVersion, guiTech, adminPrivilege, runtimeThirdParty,
packagingTool, features, queryTargets, actionTypes, outputResults,
guiLayout, guiPresentation, exportFormats, riskAssessment,
mitreIntelligence, specialConstraints
```

除錯資料不會自動保存，尤其是錯誤／異常內容 `errorDesc`、相關程式碼 `codeSnippet` 與已嘗試修法 `attempted`；其他除錯欄位、事件紀錄及原始證據也不在自動保存清單。取消勾選或使用「清除本機保存資料」都會移除上述鍵、停止後續保存，且不改動目前畫面中的表單內容。若瀏覽器拒絕移除資料，頁面會保持取消勾選、停止本次頁面的後續寫入，並警告重新載入仍可能從殘留資料恢復保存。

LocalStorage 留在目前瀏覽器設定檔中，但同一電腦上的其他使用者、瀏覽器擴充功能或具本機存取權的程式仍可能讀取它；不要在一般專案欄位填入密碼、Token、個資或機密證據。

### 手動 JSON 匯出

手動 JSON 匯出與自動保存不同：它會包含目前作用中的文件，包含除錯模式下已輸入的錯誤內容、程式碼與已嘗試修法。檔案由使用者自行下載、保存與分享；分享前必須檢查並移除敏感資料。工具不會自動上傳 JSON。

啟用本機保存時，成功匯入「新專案」JSON 會立即以安全欄位清單更新本機保存；匯入「除錯」JSON 不會保存任何除錯證據。若匯入後的保存失敗，匯入內容仍保留在目前畫面，但本機保存會關閉並顯示失敗訊息。

## JSON 相容政策

- 目前格式為 `schemaVersion: 1`。
- 匯入資料必須是 JSON 物件；格式錯誤、欄位型別錯誤、未來版本及 `schemaVersion: 0` 都會拒絕，且不套用部分內容。
- 頂層或 `formData` 的未知欄位會忽略並顯示警告。
- 匯入內容只當作資料解析，不使用 `eval`、`Function` 或 HTML 注入執行。
- 匯出檔也會包含 `generatorVersion`、`createdAt`、`targetModel`、`mode` 與 `formData`。不要手動改成不存在的 schema 版本。

## 測試

測試同樣不需要安裝套件或啟動伺服器：

1. 以瀏覽器直接開啟 `tests/test-runner.html`，確認單元測試結果沒有失敗。
2. 在網址列直接開啟本機 `index.html?smoke=1`，確認頁面 smoke 結果沒有失敗；例如 `file:///D:/path/to/my-prompt-tool/index.html?smoke=1`。

測試數會隨回歸案例調整；請以兩個測試頁面的即時結果為準，不把歷史測試數視為固定承諾。

維護文件時可再執行：

```bat
git diff --check
git status --short
git ls-files README.md DEVELOPMENT-HISTORY.md LICENSE
```

## 檔案地圖

| 路徑 | 責任 |
| --- | --- |
| `index.html` | 語意化表單、模式、預覽、狀態及本機資產載入 |
| `styles.css` | 本機手工 CSS、響應式版面、焦點、錯誤與列印樣式 |
| `prompt-engine.js` | 驗證、資料邊界、AI 設定檔、相依性與風險規格、提示詞產生 |
| `storage.js` | schema、允許欄位、LocalStorage、JSON 匯入匯出驗證 |
| `app.js` | DOM 事件、模式切換、重設、預設範例、複製與下載 |
| `tests/test-runner.html` | 瀏覽器單元測試入口 |
| `tests/test-harness.js` | 最小測試與結果呈現工具 |
| `tests/prompt-engine.test.js` | 提示詞引擎單元測試 |
| `tests/storage.test.js` | 保存與 JSON 單元測試 |
| `tests/app-smoke.test.js` | 真實頁面 smoke 測試 |
| [`DEVELOPMENT-HISTORY.md`](DEVELOPMENT-HISTORY.md) | v1.0–v3.0 歷程、決策與證據界線 |
| [`LICENSE`](LICENSE) | MIT 授權全文 |

## 已知限制與驗證邊界

- AI 產出必須經過人工審查；本工具與產出都不是安全認證。
- 尚未執行真實 PowerShell 程式、Defender／AMSI、數位簽章、App Control／Constrained Language Mode 或大量端點部署驗證。
- 尚未驗證此分支的 GitHub Pages 發布、HTTP 狀態或公開頁核心流程。
- 無後端、帳戶、雲端同步、AI API 串接或 PWA Service Worker。
- 瀏覽器測試只能證明目前前端資料流與 DOM 行為，不代表企業環境相容性或產出程式安全。

## 授權

本專案採 [MIT License](LICENSE)。
