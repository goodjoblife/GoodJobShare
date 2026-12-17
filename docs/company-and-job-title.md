# Company & JobTitle 頁面架構 Convention

## 概覽

公司頁（Company）與職稱頁（JobTitle）共用一套 UI，架構分成兩層：

- **`src/pages/Company/`** 和 **`src/pages/JobTitle/`** — Provider 層，負責 data fetching
- **`src/components/CompanyAndJobTitle/`** — 共用 UI 層，公司頁與職稱頁共用

一頁的渲染鏈固定是「身分 → 外框 → 內容」：

```
routes.js  /companies/:companyName
└─ CompanyOverviewProvider          讀 route param、dispatch query、掛 fetchData
   └─ CompanyAndJobTitleWrapper     提供 PageContext；麵包屑、標題、tab 列
      └─ Overview                   內容元件，只收自己要用的資料
```

Provider 的 render 因此讀得出整頁的組成：

```tsx
<CompanyAndJobTitleWrapper
  pageType={pageType}
  pageName={companyName}
  tabType={TabType.OVERVIEW}
>
  <Overview overviewBox={overviewBox} statisticsBox={statisticsBox} />
</CompanyAndJobTitleWrapper>
```

---

## `components/CompanyAndJobTitle/` — 共用 UI 層

這裡的元件取得**資料**（box、分頁參數…）有兩條路：由 Provider 透過 props 傳入，或自己讀 store（見下方「讀 store 的元件自己抓」）；**頁面身分**（`pageType` / `pageName` / `tabType`）則來自 `PageContext`，不必逐層傳。

內容元件不渲染 `CompanyAndJobTitleWrapper` —— 外框由 Provider 渲染。內容元件回傳自己的片段即可。

### 不讀取 route params

UI 層元件**一律不讀 route params**（`useParams`、`useCompanyNameParam`、`useJobTitleParam`）。

這條規則由 eslint 強制：`.eslintrc.js` 的 `import/no-restricted-paths` 禁止 `src/components/` import `src/pages/`。文件擋不住 IDE 的自動 import，lint 可以。

這條規則的理由具體：這些元件多半同時服務公司頁與職稱頁，讀 `companyName` 在職稱頁會拿到 `decodeURIComponent(undefined)` 的結果 —— 字串 `"undefined"` —— 而型別仍是 `string`，TypeScript 攔不到，接著被當成 redux key 與 `generatePath` 的參數靜靜往下傳。

要公司名的元件改用 `PageContextProvider` 的 `useCompanyName()`，見下一節。

### 讀 store 的元件自己抓

以 `useSelector` 讀遠端資料 box 的元件，**自己負責在客戶端 dispatch**，最好把抓與讀包成同一個 hook（例如 `useCompanyPolicyReviewStatisticsBox`），呼叫端就不會只做一半。

理由：Provider 看不到元件樹深處讀了哪些 store 資料。若由 Provider 負責 dispatch，有人在元件裡多讀一個 box、或把元件掛到新頁籤，只要那頁的 Provider 沒跟著補，站內換頁時就是空白，型別、lint、測試都不會提醒。誰讀誰抓，新增讀取就等於新增抓取。

- 多處讀同一個 box 沒有關係：action 會跳過已在抓或已抓到的 box，只會發一次請求。
- 透過 props 拿到 box 的元件不用抓，責任在呼叫 `useSelector` 的那一層（例如 Provider 讀出 box 交給 `PageBoxRenderer`）。
- 讀 UI 狀態、登入狀態這類不需要向後端抓的 store 資料，不在此限。
- Helmet 只讀不抓：它的內容是給爬蟲的，要不要有資料取決於 SSR 的 `fetchData`，客戶端補抓幫不上忙。Helmet 讀了哪些資料，就要確認該頁的 `fetchData` 有列出。
- SSR 不適用：`fetchData` 只能掛在 route 元件上，要預先抓的資料仍由各頁 Provider 的 `fetchData` 列出（見下方 Provider 層）。

`StatisticsCard`、`SubscribeNotificationButton` 已照此辦理；面向評分（`AspectScoreCard`、`useAspectsData`）與 ESG（`useFemaleManagerStatisticsItem`）仍靠 Provider 抓，尚待遷移。

### `PageContextProvider` — 頁面身分

`CompanyAndJobTitleWrapper` 提供 `PageContext`，內容是 `{ pageType, pageName, tabType }` —— 三者都由 route 決定、在頁面生命週期內固定。UI 層任何元件都可以 `usePageContext()` 取得。

- **它不是資料通道**。除了頁面身分之外的資料，一律走 props。
- `useCompanyName()`（`components/CompanyAndJobTitle/PageContextProvider`）在非公司頁會 throw。這是刻意的：需要公司名的元件若被掛到職稱頁，應該當場失敗，而不是靠「redux 剛好查無資料」而看起來正常。
- **只有公司才有的區塊**（面向評分、ESG）直接用 `useCompanyName()`，不必逐層收 `companyName` prop。相對地，這些元件的呼叫端要負責只在公司頁渲染它們 —— 條件寫成 `pageType === PageType.COMPANY &&`（見 `SummaryBlock`、`OverviewSection`、`WorkExperiences`），而不是傳一個可有可無的 `companyName` 當旗標。

---

## `pages/Company/` 與 `pages/JobTitle/` — Provider 層

負責讀取 route params、抓取並讀出本頁內容要用的資料、掛 `fetchData`（SSR 用，見 [ssr-fetch-data.md](ssr-fetch-data.md)），再將資料傳給對應的 UI 元件。

`fetchData` 要列出整頁需要 SSR 的資料，包括 UI 層元件自己抓的部分（例如外框 `StatisticsCard` 的公司評分）。客戶端漏抓會讓使用者看不到；`fetchData` 漏列只會讓 SSR 的 HTML 少一塊（影響 SEO 與首屏），hydrate 後元件仍會自己補抓。

Provider 不寫 UI 邏輯，但**負責組合**：把內容元件包進 `CompanyAndJobTitleWrapper`，並提供 `pageType` / `pageName` / `tabType`。

外框由 Provider 而非內容元件渲染，有兩個理由：`tabType` 是 route 的性質，不該先傳給內容元件再由它轉手給外框；而內容元件因此位於 `PageContext` 之內，不必逐層收頁面身分。

### route param 的雙匯出

每個目錄各有一組：hook（給 component 用）與 selector（給 `fetchData` 的 SSR 環境用）。例如 `useCompanyNameParam` / `companyNameSelector`、`useJobTitleParam` / `jobTitleSelector`。

這組雙匯出**只在 Provider 層使用**。兩者在 param 不存在時都會 throw，而不是回傳字串 `"undefined"`；掛在 `/companies/:companyName`、`/job-titles/:jobTitle` 之下的 Provider 必然滿足，掛錯地方則當場失敗。

hook 名字帶 `Param` 是為了與 `PageContextProvider` 的 `useCompanyName` 區分 —— 兩者都回傳公司名，但一支讀 URL、一支讀頁面身分，適用的層也不同。同名時 IDE 自動 import 挑錯一支不會有任何徵兆，而那正是這個 bug 原本的來源。

---

## `src/constants/companyJobTitle.ts` — 共用常數與 URL 工具

架構的單一真相來源，定義 `PageType`、`TabType`、`Aspect` 等 enum 及文案對應，並提供 URL 生成工具函式。新增 tab 或調整 URL 結構時，從這裡改起。

---

## 新增 tab 的步驟

1. 在 `constants/companyJobTitle.ts` 加上新的 `TabType` 與對應的 URL 工具
2. 在 `components/CompanyAndJobTitle/` 建立 UI 元件。不渲染外框，頁面身分用 `usePageContext()`
3. 在 `pages/Company/` 與 `pages/JobTitle/` 各新增對應 Provider，掛上 `fetchData`，render 包成 `<CompanyAndJobTitleWrapper pageType pageName tabType><新元件 …/></CompanyAndJobTitleWrapper>`
4. 在 `src/routes.js` 的 Company 與 JobTitle route 群組各加入新路由
