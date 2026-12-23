# @handy-jp/smologi-ui

スモロジ系列アプリ（**Logistic**=smologi / **Seller**=amazon-app / **ポータル**=handy-internal-app /
**B2B**=smologi-b2b）で共有する UI 部品とデザイントークン。

2026-09 に smologi で完成したトップバー再設計・枠なし一覧・浮遊ガラスドックを、
コピーではなくパッケージとして配る。アプリ間の決めごと（複製禁止）に従うための土台。
設計の経緯は smologi の `docs/smologi-ui-package-design-2026-09.md`。

- 中身は **純 UI だけ**。通知・ヘルプ・権限・セッション・お客様キャッシュに触るものは入れない。
- 色は CSS 変数 13 個だけを参照する。アプリは `tokens/` のプリセットを 1 つ読み込む。
- アプリ画面用の意味名パレット（22＋識別色 24、7 テーマ）は `tokens/palette.css`（→「最小パレット」節）。
- React 19 / Next 16（App Router）前提。`react` / `react-dom` は peerDependencies。
- 中身は smologi `main` の同名ファイルと**機能的に同一**（差分は import だけ。→ 末尾の対応表）。

---

## 導入（消費側のアプリ）

npm レジストリには出していない。**git 参照で入れる**（リポジトリは public なので
トークンも `.npmrc` も要らない）。`dist/` はコミットしてあるので、入れた側でのビルドも不要。

### 1. 依存に足す

```sh
npm i "github:HandY-JP/smologi-ui#v0.1.0"
```

`package.json` にはこう入る:

```json
"dependencies": {
  "@handy-jp/smologi-ui": "github:HandY-JP/smologi-ui#v0.1.0"
}
```

**バージョンは必ずタグで固定する**（`#v0.1.0`）。ブランチ名（`#main`）を指すと
`npm i` の実行タイミングでビルドが変わり、Vercel の本番と手元がずれる。
上げるときは `#v0.1.1` に書き換えて `npm i` し、`package-lock.json` ごとコミットする。

Vercel 側の設定は**何も要らない**（public リポジトリの git 参照なので環境変数もトークンも不要）。

### 2. Tailwind に dist を見せる

クラス名はパッケージの中にあるので、`tailwind.config.ts` の `content` に足す。
足し忘れると**スタイルが当たらない**（部品は出るが見た目が素になる）。

```ts
content: [
  './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  './node_modules/@handy-jp/smologi-ui/dist/**/*.js',   // ← これ
],
```

### 3. `globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import '@handy-jp/smologi-ui/tokens/seller.css';   /* logistic | seller | portal | research */
@import '@handy-jp/smologi-ui/styles.css';          /* 部品が要るカスタム CSS */
@import '@handy-jp/smologi-ui/dark-compat.css';     /* html.theme-dark の互換層（任意。入力欄を自前で持つなら dark-compat-core.css） */
```

`styles.css` と `dark-compat.css` は `@tailwind utilities` の**あと**に置くこと
（生のユーティリティを上書きする層なので、先に置くと詳細度の勝負で負けて効かない）。

ダークモードの切り替えは `document.documentElement.classList.toggle('theme-dark')`。
アプリ側の ThemeProvider が行う（**パッケージは DOM を触らない**）。

### 4. ローカルで直しながら試す

公開しないで試すときは、アプリの `package.json` で

```json
"@handy-jp/smologi-ui": "file:../smologi-ui"
```

に差し替えて `npm i`（smologi-ui 側で `npm run build` してから。`dist/` が無いと解決できない）。
`npm link` でもよい。どちらも**コミットしない**こと。

---

## リリース（このリポジトリ）

配布は git 参照なので、**`dist/` をコミットしたうえでタグを打つ**のが 1 リリース。
消費側ではビルドが走らない（`prepare` も `prepack` も置いていない）ので、`dist/` が古いまま
タグを打つと**古いコードが配られる**。順番を守ること。

```sh
# 1. version を上げる
npm version patch --no-git-tag-version   # or minor / major

# 2. ビルドして dist / tokens ごとコミット
npm run build
git add -A
git commit -m "chore: v0.1.1 リリース"

# 3. タグを打って push
git tag v0.1.1
git push origin main
git push origin v0.1.1
```

その後、各アプリの `package.json` の `#v0.1.0` を `#v0.1.1` に書き換えて `npm i`。

---

## トークン

部品が読む CSS 変数は 13 個。`src/tokens/_contract.css` に一覧と意味がある。

| プリセット | アクセント | 用途 |
| --- | --- | --- |
| `tokens/logistic.css` | 青 `#2563eb` | smologi（管理・お客様） |
| `tokens/seller.css` | 橙 `#ea580c` | amazon-app |
| `tokens/portal.css` | スレート `#475569` | handy-internal-app |
| `tokens/research.css` | 金 `#b7791f` | Research 拡張 |
| `tokens/b2b.css` | 青 `#2563eb` | smologi-b2b（売り手画面） |
| `tokens/mobile.css` | （ガラス変数のみ） | smologi-mobile（v0.5.0。`--surface: r g b` から面を引く） |

各ファイルは `:root`（ライト）と `html.theme-dark`（ダーク）の 2 ブロックを持つ。

`--accent-ring` を**値として**持っているのが要点。Tailwind v3 は `ring-[var(--x)]/15` のような
`var()` 相手の透過修飾子を黙って捨てる（ユーティリティごと出力されない）ので、
透過はトークン側で用意しないと効かない。

> **B2B のダークだけ発火クラスが2つある。** smologi-b2b は `html.dark` でダークにしており、
> アプリ側の変数（Tailwind の gray を差し替える `--neutral-*` の反転ランプ・`--surface`）も
> `html.dark` に紐付いている。部品 CSS（`styles.css`）は系列共通の `html.theme-dark` で書いて
> あるので、`tokens/b2b.css` は **両方のセレクタ**を受けるようにしてあり、
> smologi-b2b 側の ThemeToggle が `dark` と `theme-dark` を**同時に**付け外しする。
>
> また smologi-b2b は `dark-compat.css` を**読み込まない**。B2B は gray を反転ランプへ
> 差し替える方式なので、生の gray ユーティリティを暗転させる互換層を重ねると二重反転になる
> （代わりに、部品が使う素の `bg-white` だけを b2b の globals.css が売り手スコープで受ける）。

### 文字（書体・サイズ・太さ）（v0.17.0）

書体 1 つ・サイズ 8 段・太さ 3 段に揃える。アプリごとに `text-[13.5px]` や `font-bold` を足さない。

| 段 | px / 行の高さ | 用途 |
|---|---|---|
| `meta` | 11 / 16 | バッジ・タグ・小さな注記 |
| `note` | 12 / 18 | 注釈・ヘルプ文・表の補助行 |
| `label` | 13 / 20 | 項目名・表の見出し・フォームのラベル |
| `body` | 14 / 22 | 本文・表のセル・入力欄 |
| `item` | 15 / 22 | 一覧の主役（商品名・コード）・サイドバー項目 |
| `title` | 18 / 26 | カード・モーダルの見出し |
| `heading` | 22 / 30 | ページの見出し |
| `figure` | 28 / 36 | ダッシュボードの大きな数字 |

太さは `normal`（400）・`medium`（500）・`strong`（600）の 3 つだけ。`font-bold` 以上は使わない（強調は `strong`）。

**書体**（`tokens/typography.css`。`globals.css` で 1 回読む）

```css
@import '@handy-jp/smologi-ui/tokens/typography.css';
```

`--sm-font-sans`（Hiragino → Noto Sans JP → Yu Gothic の順）・`--sm-font-mono`・`--sm-text-<段>` / `--sm-leading-<段>`・`--sm-weight-*` を定義し、`html, body` に `font-family: var(--sm-font-sans)` を当てる。コード類は等幅にせず、本文の書体に `tabular-nums`（`NUM_CLASS`）で桁をそろえる。

**クラス**（`TEXT` / `WEIGHT`。Tailwind の任意値なので preset が無いアプリでも効く）

```tsx
import { TEXT, WEIGHT, NUM_CLASS } from '@handy-jp/smologi-ui';

<h2 className={`${TEXT.title} ${WEIGHT.strong}`}>…</h2>
<span className={`${TEXT.body} ${NUM_CLASS}`}>1,234</span>
```

クラス文字列はリテラルのまま（`text-[14px] leading-[22px]` の形）残る。アプリの Tailwind `content` にこのパッケージの `dist` が入っていれば拾われる。

**Tailwind の設定ファイルがあるアプリ**は preset も使える（`text-body` `text-title` `font-sans` `font-mono`。既存の `text-sm` などは消えないので併用できる）。

```js
// tailwind.config.js（Tailwind v3）
module.exports = { presets: [require('@handy-jp/smologi-ui/tailwind-preset')] };
```

**既存コードの寄せ方**（コードモッド・点検用の対応表）: `TYPE_SIZE_MAP`（旧 px → 段、`typeStepForPx(13.5)` → `'label'`、Tailwind 名は `typeStepForTailwind('sm')` → `'body'`）と `WEIGHT_MAP`（`font-bold` → `strong` など）。

- 7〜11.5px → meta / 12〜12.5 → note / 13〜13.5 → label / 14〜14.5 → body / 15〜16 → item / 17〜19 → title / 20〜27 → heading / 28 以上 → figure
- `text-xs`→note / `text-sm`→body / `text-base`→item / `text-lg`→title / `text-xl`・`2xl`→heading / `text-3xl` 以上→figure
- `font-light`・`normal`→normal / `font-medium`→medium / `font-semibold`・`bold`・`extrabold`・`black`→strong

**点検**（どのアプリからでも）

```bash
npx smologi-check-typography                    # 既定は src/**/*.{ts,tsx}。外れた指定があれば exit 1
npx smologi-check-typography "app/**/*.tsx" --report   # 件数だけ見る（exit 0）
```

`text-[Npx]`（8 段の値以外）・`text-xs`〜`text-4xl`・`font-bold/extrabold/black/light/thin` を探す。どうしても段に収まらない箇所は、その行に `// 独自サイズ: 理由` と書くと対象外になる。このパッケージでは `npm run build` の前に自動で走る。

### ガラスのクラスとトークン（v0.5.0）

Web Seller の「質のいいガラス」を全アプリへ一本化する（2026-10-24 ユーザー決定）。既存クラス名は変えていない。

| クラス | 用途 | 縁 |
| --- | --- | --- |
| `.sb-glass-surface` | border ユーティリティと併用する面（既存） | 呼び出し側の `border` |
| `.sb-glass-surface-ringed` | border を持たない丸ピル（既存）。影のリングで縁を足す | `box-shadow` のリング |
| `.sb-glass-chip` **新** | 丸ボタン・ピル。見た目は ringed と同じ。Tailwind の `border` の有無に関わらず同じ見え方 | 自前の `border: 1px solid var(--sb-glass-border)`（ring なし） |
| `.sb-glass-field` **新** | 入力欄。面あり（`--sb-glass-field-bg`、約 78%）で読みやすさ優先。落ち影は小さい | 同上 |

`.sb-glass-chip` / `.sb-glass-field` は `prefers-reduced-transparency: reduce` と `backdrop-filter` 非対応で
`--sb-glass-bg-opaque` に退避する。ダークは下辺に `inset 0 -1px 0 var(--sb-glass-edge-lo)` を足す。

| トークン（v0.5.0 追加） | ライト | ダーク |
| --- | --- | --- |
| `--sb-glass-edge-lo` | 暖色（Seller/Research）`rgba(60,40,20,.06)` / 寒色（Logistic/Portal/B2B/Mobile）`rgba(15,23,42,.06)` | `rgba(0,0,0,.30)` |
| `--sb-glass-field-bg` | `rgba(255,255,255,.78)` | 各テーマの `--sb-glass-bg` の面色を 78%（Seller `rgba(23,26,33,.78)`、Portal `rgba(15,23,42,.78)`、B2B `rgba(20,18,33,.78)` ほか） |

**`tokens/mobile.css`**（smologi-mobile 用、`@handy-jp/smologi-ui/tokens/mobile.css`）: ガラス変数だけを持つ。
色は `rgb(var(--surface) / α)`（ダーク系 dark・midnight は `html.theme-dark` で 72%、入力欄は全テーマ 78%、
`--sb-glass-bg-opaque` は `rgb(var(--surface))`）。ライト系（light/sepia/forest/sakura）は面を塗らない。
`theme-contrast` は透かさず不透明＋濃い縁。影色は**中立のスレート `15,23,42`**: スマホはモードごとにアクセントが変わり
テーマも 7 色なので、暖色（Seller）・寒色（Logistic）のどちらかに寄せると他テーマで濁るため。既存 `.glass-chip` の影と同値。

### スージー（AI サポートチャット）の共通部品（v0.21.0）

Seller・スモロジ・モバイルのスージー（起動ボタン・見出しの丸・質問候補の印）はここの部品を使う。**アプリで星の SVG・月アイコン・起動ボタンの見た目を手書きしない**（過去に 3 アプリへ複製して直しが漏れたため）。スタイルは `@handy-jp/smologi-ui/styles.css`（`.suzy-*`）。`styles.css` を丸ごと読まないアプリ（スモロジ本体）は `@handy-jp/smologi-ui/suzy.css` を読む（読み忘れると起動ボタンが素の文字で出る）。

| 部品 | 役割 |
| --- | --- |
| `SuzySparkle` | 星アイコン。`size`、`tone: 'color' \| 'white'`、`state: 'idle' \| 'notice' \| 'thinking' \| 'night'`。`size <= 13` は面を省いた簡略形に自動で切り替わる。SVG の id は `useId` で一意 |
| `SuzyLauncher` | 右下の起動ボタン（44px の丸＋星 22px）。`state`、`badge`（文字列）、`showLabel`（「スージーに質問」のピルにする）、`open`、`hidden`、`bubble`、`bounce`、`placement: 'fixed' \| 'inline'`。`fixed` は従来どおり下部バー（`data-bottom-bar`）をよける。`inline` はボタンだけを返す（モバイルのように置き場所を自前で持つ場合。`className` はボタンに付く） |
| `SuzyOrb` | チャット見出しの丸（32px・白い星 16px）。`thinking` で縁の輪が回る |
| `useSuzyPane` / `useSuzyPaneActive` | 右ペインの開閉（下記） |

動き: `idle` は完全に静止。`notice` は大きな星に光が走り小さな星がまたたく（約 2.5 秒周期。「スージーから伝えたいことがある」合図）。`thinking` は光が速く走り、丸のふちを色の線が回る（約 1.1 秒）。`night` は少し暗く（opacity 0.55）止まる。月マークは出さない。`prefers-reduced-motion` では全部止まる。旧「初回だけ光る輪」は廃止。

大きさの約束: 起動ボタン 44px／星 22px、見出しの丸 32px／星 16px、ウェルカム表示の星 56px（`<SuzySparkle size={56} />`）、質問候補の印 12px（`<SuzySparkle size={12} />`）。

```tsx
<SuzyLauncher
  state={sending ? 'thinking' : night ? 'night' : pendingCount > 0 ? 'notice' : 'idle'}
  showLabel={!hasAsked}        // まだスージーに質問したことのない人だけ。アカウント単位で決める
  badge={badgeText}
  open={open}
  hidden={open}
  onClick={toggle}
/>
```

**右ペイン（1440px 以上）**: 広い画面ではチャットを本文に重ねず、右に 380px の固定ペインとして開き、本文を縮める。1440px 未満・スマホは従来のポップオーバー／シート。アプリ側は次の 3 点だけ。

1. チャット本体で `const { isPane } = useSuzyPane({ open })`。`isPane`（画面が 1440px 以上）のとき、外枠を `className="suzy-pane" data-open={open}` にしてポップオーバーの位置指定をやめる（上端は `--suzy-pane-top` で調整、既定 0）。`useSuzyPane` は開いている間だけ `<html>` に `--suzy-pane-w: 380px` と `data-suzy-pane="open"` を立てる（閉じたら `0px`）
2. 本文を包む要素（サイドバーの右の領域）に `className="suzy-pane-pad"`（= `margin-right: var(--suzy-pane-w, 0px)`、200ms の transition。Tailwind の `px-*` と競合しないよう padding ではなく margin。既に `transition-[margin-left]` のような transition を持つ要素は `transition-[margin-left,margin-right]` にする）
3. 商品詳細など「右ペインを持つ画面」は `useSuzyPaneActive()` を見て、true になったら自分の右ペインを閉じる（二重に並べない）

しきい値と幅は `useSuzyPane({ open, breakpoint, width })` で変えられる（既定 `SUZY_PANE_BREAKPOINT = 1440`、`SUZY_PANE_WIDTH = 380`。CSS 側の幅は `--suzy-pane-width`）。

### スージーのブラウザ側の小さな部品（`@handy-jp/smologi-ui/suzy-chat`、v0.38.0）

Seller とスモロジに写しがあったものを 1 本にした。メインの index には混ぜていない（使わないアプリに重さを足さない）。
置くのは**画面・ブラウザで動くものだけ**。文言の表・案内の表・アプリの API・サーバーの処理は各アプリに残す。

| 中身 | 書き出し |
|---|---|
| 「スージーに質問」ラベルを出すか | `fetchHasAsked(apiBase, fetch)`（`{apiBase}/status` の `asked`）/ `readAskedLocal` / `markAskedLocal` / `shouldShowSuzyLabel` |
| 声かけの既読（localStorage） | `readSeenFollowups` / `isFollowupSeen` / `markFollowupSeen` / `remainingFollowups` / `SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY` |
| 添付の上限と印 | `SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS` / `SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES` / `SUPPORT_CHAT_CSV_*` / `withAttachmentMarker` |
| CSV の見本（UTF-8 / Shift_JIS 判定、見出し＋5行） | `sampleCsvBytes` / `sampleCsvText` / `decodeCsvBytes` / `detectDelimiter` / `classifyAttachmentFile` / `SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES` |
| 画像の縮小（長辺 1280px・JPEG） | `resizeImageForChat(file)` |
| いま開いている画面（画面名・タブ・エラー文。マスク付き） | `collectScreenContext` / `SUPPORT_CHAT_PANEL_ATTR` / `cleanScreenText` / `maskPersonalText` / `SupportChatScreenContext` |
| エラーの声かけ | `pickSecondBubble` / `buildErrorAskTalk` / `buildErrorAskQuestion` |
| チャットを外から開く・閉じる | `openSupportChat` / `closeSupportChat` / `OPEN_SUPPORT_CHAT_EVENT` / `CLOSE_SUPPORT_CHAT_EVENT` |
| 右ペインの詳細とスージーの入れ替え | `useSuzyPaneHandoff(closeDetail, shouldClose)`（`'use client'`） |

### ダーク互換層の配色（`--dc-*`、v0.1.9）

`dark-compat.css`（= `dark-compat-fields.css` 入力欄 → `dark-compat-core.css` ユーティリティ・自前クラス の連結）の色は、
すべて `var(--dc-<slot>, <Logistic の値>)`。slot 名は「ダーク時にそのユーティリティを何色へ塗り替えるか」
（`--dc-bg-gray-50` / `--dc-border-blue-200` / `--dc-text-red-700` / `--dc-hover-bg-gray-50` / `--dc-popover-bg` …。
一覧は `dark-compat-core.css` の中の `var(--dc-` を検索）。変数を定義しなければ Logistic の配色のまま。

**新しいテーマ（配色）を足す手順** — 変数ブロックを 1 つ足すだけ:

1. `src/tokens/<app>.css` に `html.theme-dark { --dc-bg-white: …; --dc-text-gray-700: …; … }` を 1 ブロック足す（変えたい slot だけでよい）。
2. アプリは `tokens/<app>.css` と `dark-compat.css`（入力欄も自前ならば `dark-compat-core.css`）を読み込む。
3. 規則（セレクタ）はパッケージ側で共通。暗転させたくないユーティリティは slot にライトと同じ値を入れる（例: `tokens/seller.css` の「未暗転」）。
4. 例: `tokens/seller.css` の末尾ブロック（Seller の現行ダーク配色。amazon-app はこれで自前のダーク層 179 セレクタを削除した）。
5. アプリ固有の暗転（任意値クラス・画面固有クラス）は従来どおりアプリの globals.css に置く（パッケージより後に読むので同じ詳細度なら勝つ）。

### サイドバー共通部品（v0.4.0）

smologi と smologi-b2b のサイドバーで共通に使う 3 部品。next / next-auth には依存しない（遷移・データ取得は呼び出し側）。

- `WorkspaceSwitch` を汎用化: `items: {kind, label, title?, icon}[]` / `current` / `onSelect`（`onSwitch` も可）/ `pending`（`pendingTarget` も可）/ `ariaLabel`。`items` 省略時は従来どおり倉庫/お客様（既定アイコンは smologi 本体の段ボール箱／店構え）。`DEFAULT_WORKSPACE_ITEMS` `WAREHOUSE_ICON` `STOREFRONT_ICON` も export。
- `AppLauncherPopover`（色は任意変数 `--sb-popover-bg/-line/-ink/-muted/-current-bg/-current-ink/-focus` 経由。body へポータルするのでスコープ付きテーマが届かないため。未定義なら白・gray。`tokens/b2b.css` が値を持つ。smologi は globals.css でパレット意味名へ割当）: smologi の `ContractedAppsPopover` の枠（幅 340px・body へポータル・fixed）。`apps` / `loading` / `failed` / `header` / `anchorRef` / `open` / `onClose` / `renderIcon` / `renderNewDot` / `renderLink` / `regionProps` ほか。
- `SidebarAccountRow`（＋ `SidebarAccountAvatar`）: アバター＋名前＋歯車の行。`extraActions` は歯車の左。

---

### 列見出しの ⋮ メニュー（`ColumnHeaderCell`、v0.3.0）

一覧の `<th>` の中に置く。見出しの文字クリック＝並び替えトグル（1回目→逆順→解除）、右端の ⋮ で
並び替え・絞り込み・表示切替・左右移動・列を隠す・表示設定… のポップオーバー。状態は持たない
（値は画面の既存 state をそのまま渡す＝上部の絞り込みメニュー・保存ビュー・チップと同じ 1 か所）。

```tsx
import { ColumnHeaderCell, singleEnumValue, singleEnumFromValues } from '@handy-jp/smologi-ui';

<th><ColumnHeaderCell
  label="売価" labelText="売価" align="right"
  sort={{ dir, labels: { asc: '安い順', desc: '高い順' }, firstDir: 'desc', onSort, onClear }}
  filters={[{ kind: 'numberRange', min: priceMin, max: priceMax, unit: '¥', onChange: ({ min, max }) => … }]}
  move={{ onMoveLeft, onMoveRight }}
  onHide={() => hide('price')}
/></th>
```

- 絞り込みの種類: `text`（含む）/ `numberRange` / `enum`（`multiple: false` で単一）/ `boolean`（`falseLabel` 省略で「すべて / はい」）/ `dateRange`。
  入力系は下書きを持ち Enter か「適用」で確定、選択系はその場で反映。
- 画面で計算する値など並び替えできない列は `sort` を渡さず `sortUnavailableReason` を渡す（メニューに理由を出す）。
- 片方の向きしか無い並びは `sort.available: ['desc']`。
- 写像のテスト用に純関数を出している: `nextColumnSortDir` / `isColumnFilterActive` / `clearColumnFilter` /
  `columnFilterSummary` / `normalizeColumnNumberInput` / `singleEnumValue` ほか。
- smologi 本体の同名部品と props 互換（smologi は import 先を差し替えるだけで載せ替えられる）。

### 行の右クリックメニュー（`useRowContextMenu`、smologi-b2b から移設）

一覧の行・カードを右クリック（または Menu キー / Shift+F10）すると、その行の操作をその場に出す。
body へポータルするので `<tr>` の中でも切れない。**`ConfirmProvider` の中で使う**（`confirm` 付きの項目のため）。

```tsx
import { useRowContextMenu, RowMenuIcon } from '@handy-jp/smologi-ui';

const rowMenu = useRowContextMenu<Order>(({ row }) => [
  { kind: 'header', label: row.number },
  { kind: 'action', label: '出荷を登録…', emphasis: true, icon: <RowMenuIcon name="truck" />, onSelect: () => ship(row) },
  { kind: 'link', label: '納品書を開く', href: notePath(row), newTab: true, icon: <RowMenuIcon name="doc" /> },
  { kind: 'separator' },
  { kind: 'action', label: '受注番号をコピー', icon: <RowMenuIcon name="copy" />, onSelect: () => copy(row.number) },
  row.canCancel && { kind: 'action', label: '受注をキャンセル…', danger: true, icon: <RowMenuIcon name="x" />, onSelect: () => cancel(row) },
], { ariaLabel: '受注の操作' });

<tr {...rowMenu.getRowProps(order)}>…</tr>
{rowMenu.menu}
```

- 項目: `header`（行の名前）/ `separator` / `action`（`disabled` + `disabledReason` で薄くして理由を 1 行、`danger` で赤、`confirm` で実行前に確認）/
  `link`（`newTab` で ↗、`download` で保存）。`action` / `link` は `icon`（16px。`RowMenuIcon` の名前は `ROW_MENU_ICON_NAMES`）と
  `emphasis`（太字＝その行でいちばんよくやること）を持てる。`false` / `null` を混ぜて条件付きで書ける（区切りの重なりは自動で詰める）。
- 並びの決めごと: 開く・進める → 書類 → コピー → 取り消し（赤）。多くても 10 項目まで。今できない項目は消さずに理由を添える。
- 入力欄・ボタンの上と、文字を選んでいるときはブラウザのふつうのメニューのまま。リンク・画像の上もふつうのメニューだが、
  カード全体がリンクの一覧では `allowOnLinks: true` で行のメニューを出す。行全体を覆う透明なボタンには `data-row-menu-surface` を付ける。
- タッチ端末（`pointer: fine` でない）では何もしない。「…」ボタンなどほかの入口からは `openMenuAt(row, x, y)` で開く。
- 色は `--sb-popover-*`（アプリのプリセット）→ palette（`--surface` / `--ink` / `--danger-ink` …）の順に引く。ダークの既定値は
  `styles.css` の `.sb-row-menu` が持つ。純関数 `buildRowMenuItems` / `nextRowMenuIndex` / `edgeRowMenuIndex` / `computeRowMenuPlacement` はテスト済み。

### 列幅のドラッグ変更（v0.20.0）

見出しの境目をマウスでドラッグして列幅を変える部品。幅は端末ごとに localStorage へ**黙って**保存する（保存通知は出さない）。
`useColumnWidths(storageKey, specs)` が状態と保存、`ColumnResizeGrip` が見出し右端のつまみ、
`ColumnWidthResetPill` が「列幅を変えています ／ 元に戻す」の下中央ピル。純関数は `lib/column-widths.ts`。
`ColumnHeaderCell` には任意の `onResetWidth`（メニューに「列幅を元に戻す」）を足した。PC 専用（`pointer: coarse` ではつまみを隠す）。

```tsx
const SPECS = [
  { key: 'asin', defaultWidth: 160, minWidth: 100 },
  { key: 'name', defaultWidth: null, minWidth: 160 },   // null＝残りを取る伸縮列
];
const cw = useColumnWidths('seller.listing.columnWidths.v1', SPECS);

<table style={{ tableLayout: 'fixed' }}>
  <colgroup>
    <col style={cw.widthOf('asin') ? { width: cw.widthOf('asin')! } : undefined} />
    <col />
  </colgroup>
  <thead><tr>
    <th className="relative">
      <ColumnHeaderCell label="ASIN・SKU" labelText="ASIN・SKU" onResetWidth={() => cw.resetColumn('asin')} />
      <ColumnResizeGrip label="ASIN・SKU" width={cw.widthOf('asin')} minWidth={100}
        onResize={(px) => cw.setWidth('asin', px)} onReset={() => cw.resetColumn('asin')} />
    </th>
    …
  </tr></thead>
</table>
<ColumnWidthResetPill customized={cw.isCustomized} onReset={cw.resetAll} suppress={selectedCount > 0} />
```

#### auto レイアウトの表を「最初のドラッグで固定化」する（`seedWidths` / `measureColumnWidths`）

もともと `table-layout: auto` の表は、ドラッグするまで今の見た目のままにしたい。`<table>` を auto のままにしておき、
最初のドラッグ（キーボードの ←→ も含む）の瞬間に全列の実寸を測って `seedWidths` で固定化する。
`ColumnResizeGrip` の `onDragStart` は自分の `<th>` を測る前に同期で呼ばれ、このとき grip は `<th>` の実寸を起点にする。

```tsx
const ref = useRef<HTMLTableElement>(null);
const cw = useColumnWidths('app.page.columnWidths.v1', SPECS);

<table ref={ref} className={cw.isCustomized ? 'table-fixed' : undefined}>
  {cw.isCustomized && (
    <colgroup>{SPECS.map((s) => <col key={s.key} style={cw.widthOf(s.key) ? { width: cw.widthOf(s.key)! } : undefined} />)}</colgroup>
  )}
  <thead><tr>
    <th data-col-key="name" className="relative">
      …
      <ColumnResizeGrip label="商品名" width={cw.widthOf('name')} onResize={(px) => cw.setWidth('name', px)}
        onReset={() => cw.resetColumn('name')}
        onDragStart={() => { if (!cw.isCustomized) cw.seedWidths(measureColumnWidths(ref.current)); }} />
    </th>
  </tr></thead>
</table>
```

- `measureColumnWidths(table, attr = 'data-col-key')` は thead の最初の行の `th[attr]` を `getBoundingClientRect().width` の四捨五入で返す（table が null なら `{}`）。
- `seedWidths({ key: px })` は渡した全列を一度に上書き（各列の最小幅へ丸め、`setWidth` と同様に保存）。
- `resetAll`（または最後に変えた列を戻す）で `isCustomized` が false になり、表は auto レイアウトへ戻る。

### 最小パレット（意味名トークン・複数テーマ、v0.2.0）

`tokens/palette.css` は、アプリの画面（表・バッジ・入力欄）を生の Tailwind 色（gray/slate/blue-50…）ではなく
**意味名**で塗るためのトークン。既存の 13 変数（部品用）とは別の層で、スモロジ本体・モバイルの色置き換えの土台。

- 値は `r g b` の 3 値（`#hex` 禁止）。CSS では `rgb(var(--ink))`、`rgb(var(--accent) / .15)`。
- 意味名 22: `canvas` / `surface` `surface-subtle` `surface-muted` / `ink` `ink-muted` `ink-faint` /
  `line` `line-strong` / `accent` `accent-soft` `accent-ink` `on-accent` /
  `success|warning|danger` × `soft`（地）`ink`（文字）`solid`（ドット・塗り）。**info は accent に吸収**。
- 識別色 24: `cat-1`〜`cat-8` × `soft` `ink` `solid`（出荷グループ等の区別用。番号は併記しない）。
- `ink-faint` はプレースホルダ・「—」など読めなくても困らない文字専用（コントラスト検証の対象外）。

| キー | 表示名 | 系 | 雰囲気 |
| --- | --- | --- | --- |
| `light` | ライト | ライト | 既定。白い面と青のアクセント |
| `dark` | ダーク | ダーク | 暗い地に濃い青（ライトと同じ blue-600 相当） |
| `midnight` | ミッドナイト | ダーク | 紺の地に藍色。夜間向け |
| `sepia` | セピア | ライト | 紙とインク。まぶしさを抑えた暖色 |
| `forest` | フォレスト | ライト | 生成りの地に深緑 |
| `sakura` | サクラ | ライト | 白地に淡いピンク |
| `contrast` | ハイコントラスト | ライト | 黒文字・濃い罫線。本文と状態色は 7:1（AAA） |

**導入**

```css
/* globals.css — アプリのプリセット → パレット →（移行が済んだら）互換エイリアス */
@import '@handy-jp/smologi-ui/tokens/logistic.css';
@import '@handy-jp/smologi-ui/tokens/palette.css';
@import '@handy-jp/smologi-ui/tokens/palette-compat.css'; /* 任意: 13 変数を新トークンから引く */
```

```js
// tailwind.config.js — 1 行。bg-surface / text-ink-muted / bg-accent/15 / text-cat-3-ink …
const { tailwindPreset } = require('@handy-jp/smologi-ui'); // ESM なら import
module.exports = { presets: [tailwindPreset], /* … */ };
// または theme.extend.colors に paletteColors を展開
```

```ts
import { PALETTE_THEMES, applyPaletteTheme } from '@handy-jp/smologi-ui';
applyPaletteTheme('midnight'); // <html class="theme-dark theme-midnight">
```

ダーク系テーマは `html` に `theme-dark` も付ける（部品 CSS と `dark-compat.css` がそれで暗転するため）。
`paletteThemeClassNames(key)` / `applyPaletteTheme(key)` がそうする。
B2B は globals.css で `--surface` を同じ形式（`r g b`）で持っているので、パレットを読むときは読み込み順に注意。

**テーマを足す手順**（ブロック 1 つ）

1. `src/tokens/palette.css` に `html.theme-<key> { … }` を 1 ブロック足す。**意味名 22 ＋ cat 24 を全部**書く（欠けると検証で落ちる）。ダーク系は `html.theme-dark` ブロックより後ろに置く。
2. `src/lib/palette.ts` の `PALETTE_THEMES` に 1 行（key・表示名・scheme・説明・見本色）。
3. `npm test`（= `node scripts/check-palette.mjs`、`--verbose` で全ペアの比）。CSS と TS の対応、全トークンの有無と形式、
   WCAG AA（4.5:1）を検証する: `ink`・`ink-muted` × `surface`/`canvas`/`surface-subtle`、`on-accent`/`accent`、
   `accent-ink` × `accent-soft`/`surface`、各状態 `ink` × `soft`/`surface`、`cat-n-ink`/`cat-n-soft`。
   `contrast` テーマは cat 以外 7:1。`npm run build` も最初にこれを走らせるので、落ちたままではビルドできない。

---

### v0.18.0 の変更点（スモロジ本体の新しい部品の機能・色を取り込み）

スモロジ本体の `components/ui|layout` の複製にだけあった機能を、**任意の props**として共通パーツへ入れた。
既定値は変えていない（変えたものは下の「既定が変わるもの」）。

- **色**: `gray-*` / `rose-*` / `emerald-*` などの固定色をやめ、`palette.css` の意味名トークンへ。
  Tailwind の preset が無いアプリ（amazon-app）でも効くよう、`text-[rgb(var(--ink))]` の任意値形式で書いてある
  （`palette.css` に無いトークンは使っていない＝追加なし）。
- **Modal**: `dirty`（入力途中は背景クリック・Escape の前に「入力内容が失われます。閉じますか」の確認バー）/
  `headerAside`（タイトルの右に補足）/ `compactHeader`（薄いヘッダー。既定 false）。
  mousedown は capture フェーズで拾うようにした（`useDismiss`）。
- **LargeModal**: `dirty` / `size='wide'`（幅 min(1280px,94vw)）/ `showCloseButton` / `compactHeader`。
- **ConfirmDialog**: `closeOnBackdrop`（false で背景クリックでは閉じない。省略時は従来どおり閉じる）。
  `hideCancel`（キャンセルを出さずボタン1つのお知らせにする）。
- **ConfirmProvider / useConfirm / useNotice**: `window.confirm` / `alert` の置き換え（Promise 版）。
  アプリの根元（ToastProvider の隣）に `<ConfirmProvider>` を1つ置き、
  `const confirm = useConfirm(); if (!(await confirm({ title, description?, confirmLabel, cancelLabel = 'あとで', tone?: 'danger' | 'default' }))) return;`。
  読んでから進んでほしい案内だけ `await useNotice()({ title, description?, closeLabel = 'OK' })`（短い成功・失敗のお知らせはトースト）。
  呼び出しが重なったら順番待ち。Escape・背景クリック・キャンセルは false。見た目は ConfirmDialog と同じ（既定の重ね順は `over`）。
  初期フォーカスは danger がキャンセル、それ以外は実行ボタン（Enter = OK）、`usePrompt` は入力欄。
  `useConfirmOnce()`: 使い方は useConfirm と同じで、開いている間の再呼び出しは積まずに false（連打・キー連打での二重確認→二重実行を防ぐ。金額・在庫・出荷の操作向け）。
  `isConfirmDialogOpen()`: 確認（useConfirm / useNotice / usePrompt / ConfirmDialog）が開いている間 true。
  window の capture フェーズで Escape を拾う自前リスナーは、先頭で `if (isConfirmDialogOpen()) return;` として確認の Escape を確認側に任せる
  （しないと、確認を閉じる Escape で下のモーダルまで閉じる）。
- **Toast**: `showSuccess/showError/showInfo/showWarning/show` の最後の引数に `{ action: { label, onClick }, durationMs }`
  （従来の数値 ms もそのまま）。`<ToastProvider defaultDurationMs actionDurationMs>`。ホバー中は消えない。
  `data-bottom-bar` の要素があれば、その上に出る（`--bottom-bar-h`。`useBottomBarHeightVar` も export）。
- **SummaryTile**: `variant='flat'`（枠なし）。
- **BulkActionPill**: `statusText`（「N件選択」の代わりの状態テキスト）/ `selectedCount` を省略可 / ルートに `data-bottom-bar`。
  `StickyPagerBar`（Pagination.tsx）のルートにも `data-bottom-bar`。
- **FloatingGlassDock**: `viewControl`。**TopToolCapsule**: `TopToolItem.extraDot`。
- **FilterPopover**: `triggerBadge='count'`（`FilterTriggerButton` は `iconBadge`）。外側クリック・Escape は `useDismiss`
  （モーダルの中で Escape するとポップオーバーだけ閉じる）。
- **SearchableSelect**: `option.title`（ホバー補足）。開くのは同時に 1 つ・Tab で他へ移ったら閉じる・祖先のスクロールで閉じる。
- **SettingsRow / SettingsSection**: `layout='wide'`（xl 以上で 2 カラム・コントロール 720px 上限・区画の余白）。
  `SettingsValue` / `SettingsSubheading` / `SettingsDisclosure` / `SETTINGS_TEXTAREA_CLASS` / `SETTINGS_PRIMARY_BUTTON_CLASS` /
  `SETTINGS_LABEL_CLASS` / `SETTINGS_DANGER_BUTTON_CLASS` / `SETTINGS_INPUT_H9_CLASS` / `SETTINGS_GHOST_BUTTON_H9_CLASS` /
  `SETTINGS_CONTROL_MAX_W` を追加。

- **Modal**（追加）: `mobileSheet`（sm 未満だけ画面の下端に寄せる。B2B の下からせり上がる配置）/ `footerClassName`
  （フッターの並べ方。既定 `'flex justify-end gap-2'`、左に補足・右にボタンを幅いっぱいに組むときは `'block'`）。
  `subtitle` は `<div>` で包む（中に要素を入れても入れ子の警告が出ない）。
- **ProductThumb**（追加）: `framed`（画像とプレースホルダーに細い枠線と地を付ける。既定 false＝従来どおり囲いなし）。

**既定が変わるもの**: 色（上記）/ TopToolCapsule のメニュー幅 208→264px / SearchableSelect の候補行が Tab 順から外れる
/ Toast の z-index 60→100 とホバー中は消えない。**入れていないもの**: `StickySectionHeader`（押し出し・trailing 1 本化は
アプリの globals.css と一体）、`GuideTour`、`ColumnHeaderMenu`。

### v0.47.0 の変更点（エラーの画面: `ErrorScreen`）

404・403・そのほかのエラーの画面を共通にした。上に数字のブロックとボールが落ちて崩れる絵、下に言葉とボタン。
既定が変わるものはなし（足すだけ）。CSS は `styles.css` に含む（単独なら `error-screen.css` と `controls.css`）。

- `ErrorScreen`: `kind`（`'404' | '403' | 'error'`）で言葉と数字が決まる。`title`・`body` で差し替え、`primary`・`secondary` は
  `{ label, href }` か `{ label, onClick }`、`contact` は「連絡する」のメール、`fullPage` は枠の無い画面で縦の真ん中に置く。
  何も取りに行かない。塗りのボタンは 1 つだけ（403 で `primary` が無いときは連絡が主。ほかは `primary` が主で、連絡は小さいリンク）。
- `adminContact(emails, { app, screen, name })`: 403 の「管理者に連絡する」。`supportContact(email, kind, { app, screen, name })`:
  スモロジの窓口。どちらも宛先が空なら `undefined`＝リンクを出さない。
  **管理者のアドレスは、ログイン中の人の自分の会社の分だけをサーバー側で調べて渡す**（ログイン前・ほかの会社の画面では渡さない）。
- `FallingDigits`: 絵だけ。色は `--sb-accent-bg` と最小パレット（`--ink`・`--line`）から取り、`html` の class・style・data-theme の変化で塗り直す。
  落ち着いたら止まり、触る・押すとまた動く。動きを減らす設定では止まった絵。
- `MailIcon`（封筒）を共通アイコンに足した。

```tsx
<ErrorScreen
  fullPage
  kind="404"
  primary={{ label: 'ホームへ戻る', href: '/' }}
  contact={supportContact(process.env.NEXT_PUBLIC_SUPPORT_EMAIL, '404', { app: 'Smologi Factory', screen: path })}
/>
```

### v0.47.0 の変更点（スタッフを追加: `StaffAddDialog`）

「スタッフを追加」のポップアップを全アプリで共通にした。元の一覧はポータルの会社のスタッフ。
「ポータルから選ぶ」（複数可）と「メールで招待」を持ち、ポータルを呼ぶこと・できたあとの知らせ・一覧の読み直しはアプリが持つ。

- `StaffAddDialog`: `appName`・`roles`（`{ value, label, hint }`。種類はアプリが決める）・`candidates`（`StaffCandidate[]`。読み込み中は null）・
  `canInvite`（ポータルが返す値。false なら「メールで招待」を出さない）・`onGrant({ ids, role })`・`onInvite({ email, role })`。
  送る関数は `{ ok: true }` か `{ ok: false, error }` を返す。だめなら理由をボタンの横に出し、開いたままにする。
- 招待のメールアドレスがもうポータルにいる人なら、招待メールを送らず `onGrant` を呼ぶ。
- `appFields`: 権限の隣に足すアプリだけの欄（工場の拠点）。`extraWay`: アプリだけの足し方（工場の「番号で登録」）。
- `StaffRoleField`: 権限の選択だけを、直すポップアップなどでも使うとき用。

### v0.48.0 の変更点（`SearchableSelect` の候補を大きく）

枠付き（既定）の `SearchableSelect` の候補パネルを、幅 400px 以上・高さ 560px まで（画面に収まるぶん）にした。以前は欄と同じ幅・高さ 224px。
使う側の変更は要らない。

- パネルは body へ portal する。モーダルの中の狭い列でも切れない。重ね順は欄が乗っている面のすぐ上（祖先の z-index の最大 + 1）。
- 下の空きが 240px 未満で上のほうが広いときは、上へ開く。
- `useDismiss`・`useOutsideDismiss` は、このパネルの中のクリックを「外側」と見なさない（絞り込みポップオーバーの中に置いても閉じない）。
  **アプリ側で外側クリックを手書きしている入れ物の中に置くとき**は `[data-sm-select-panel]` の中を除外する。
- 候補を開いたまま Escape を押したときは候補だけが閉じる（以前は、置いてあるモーダルごと閉じていた）。
- トップバーに埋め込む `variant="inline"` の大きさは変わらない。

### v0.46.0 の変更点（アップデート情報: `ReleaseNotesList`）

Seller で作った「アップデート情報」（リリース・お知らせ・障害・メンテナンスの一覧）を共通にした。スモロジでも使う。
中身の一覧（`ReleaseNote[]`、新しい順）と、上の道具バー（「すべて既読にする」と検索）・ホームの帯の置き場所はアプリが持つ。

- `ReleaseNotesList`: `notes`・`store`（`{ namespace, owner }`。既読の覚え方の鍵）・`query`（呼ぶ側は `key={query}` で渡す）・
  `pageSizeStorageKey`・`LinkComponent`（詳細の「〇〇を開く」に Next.js の `Link` を渡す）。月→日の見出し、1件1行、
  未読は薄い青＋太字（初回は最新日の分だけ）、詳細のある行は押すと `ReleaseNoteDetailModal`（開いた行は既読）。
- `useReleaseNotesSeen(store, 'opened' | 'read', notes)`: 見た日と「いちばん新しい日まで見た」にする関数（「すべて既読にする」に使う）。
- `useReleaseNotesHasNew(store, notes, onlyNotify)`: 帯（`notify` の行だけ）・メニューの青い点を出すか。
- 行の `tag` は種類のピルの横の小さな札（「Amazon」「楽天」「お客様にも」など）。`detail` は使い方が変わった行だけに書く。
- 鍵は `<namespace>:release-notes:<opened|read|rows>:<owner>`（Seller は `seller`＝単体版と同じ鍵なので既読は引き継がれる）。
- `detail.points`（短い箇条書き。見分け方など）と `detail.image`（`{ src, alt }`）: 新しい機能の写真。詳細のポップアップの題名の下に出す（各アプリの public に置く）。
- `RELEASE_NOTE_KIND_TONE`: 種類ごとの `TonePill` の色。一覧の外（モバイルの「新しい機能」の説明など）で同じ色にするときに使う。

### v0.44.0 の変更点（画面を変えたときの案内: `ChangeCallout`）

ボタンの移動・名前の変更・操作の変更・なくした機能の代わりを、移動先を指す吹き出しで 1 回だけ知らせる。
見た目だけの変更・速さ・不具合直し・新機能だけのときは出さない。

- `ChangeCallout`: `change`（`UiChange`）・`seenState`（`{ createdAt, seen }`。分からない間は null）・`onSeen(id)`・`active`。
  周りを暗くして対象だけ明るく見せる。「わかりました」・暗い所・Esc で消え、明るい所はそのまま押せる。同時に出るのは 1 つ。
- 出る条件は `shouldShowChangeCallout`: 変更（`changedAt`）より前からのアカウント・未読・`days`（既定 30）日以内。
  `onSeen` は**出した時点**で呼ばれる（何も押さず画面を閉じても次は出ない）。
- 見直しは `requestChangeCallout(id)`。次に対象が画面に出たとき、見た後・期限後でももう一度出る。
- `title` は 1 行、`body` は 2 行まで。`target` は `[data-change="…"]` のような専用の属性を付けて指す。

```tsx
const change: UiChange = {
  id: 'admin:change-attachment-tabs',
  title: '書類の切り替えは、ここに移りました',
  body: '押すと1つずつ大きく出ます。',
  target: '[data-change="attachment-tabs"]',
  changedAt: '2026-12-23T00:00:00+09:00',
};
<ChangeCallout change={change} seenState={server} onSeen={markSeen} />
```

`GuideTour` と位置決めを共用にした（`anchored-card.ts`）。`useEscapeDismiss` を書き出した。


### v0.45.0 の変更点（アプリ連携の案内: `AppLinkUpsell`）

Seller とスモロジの**片方だけ**を使っている会社に「つなぐとできること」を見せる部品。文言・出す相手の判定・行き先は
アプリ側が渡す。日常の画面に出すので**値段は書かない**（料金は Portal の申し込み画面だけ）。既定が変わるものはなし（足すだけ）。
意味名の色クラス（`bg-accent-soft` など）を使うので、Tailwind の `colors` に意味名が要る（「最小パレット」の節）。

- `AppLinkUpsellCard` — 設定・連携の画面のカード。`badge` `title` `self: 'seller'|'smologi'` `points` `primaryLabel` `onPrimary`
  `secondary?`（`{label, href}` か `{label, onClick}`）`footnote?`。
- `AppLinkHintLine` — その機能を使う画面の 1 行。`text` `actionLabel` `onAction` `onDismiss` `dismissLabel?`（既定「表示しない」）。
- `useAppLinkHintDismissed(key)` — `[dismissed, dismiss]`。localStorage の `app-link-hint:<key>` に覚える。読めるまでは `true`（出さない）。
- `AppLinkStartModal` — 「始め方」の番号つきステップ。`Modal` の「あとで」＋別タブで開くリンク。`canStart={false}` ならリンクの代わりに
  `cannotStartText`（既定「管理者のアカウントから始められます」）。
- `AppLinkFlow` — Amazon・Seller・スモロジの図（カードの中身）。置き場の幅が 580px 未満なら縦並び。

```tsx
const [dismissed, dismiss] = useAppLinkHintDismissed('seller:returns');
{!dismissed && <AppLinkHintLine text="倉庫で受け取った数を、ここに出せます" actionLabel="始め方" onAction={openStart} onDismiss={dismiss} />}
```

### v0.41.0 の変更点（スージーの小さな純関数を `suzy-chat` へ）

Seller・スモロジに写しがあったスージーの依存のない関数を `@handy-jp/smologi-ui/suzy-chat` に 1 本にした
（サーバーでも使う。動きは Seller 版＝上位互換のまま）。文言・ヒントの表・API・DB を使う処理はアプリに残す。

| 中身 | 書き出し |
|---|---|
| 回答の制御マーカー（`[[FLAG:…]]` など）と疑似タグの除去 | `extractSupportChatMarker` / `stripSupportChatPseudoTags` / `SupportChatMarkerSpec` |
| 回答の `[表示](/path)` リンクの判定（カンマ区切りで複数の接頭辞） | `supportChatLinkRegExp(prefix)` |
| 声かけの取得と起動ボタンの印（`sell_issue`・`href` 対応） | `parseFollowups` / `fetchFollowups` / `reportFollowupsShown` / `countUnseenFollowups` / `followupBadgeText` / `showFollowupBadge` / `followupBadgeAriaLabel` / `FOLLOWUP_BADGE_POLL_MS` / `SupportChatFollowupItem` |
| 画面の情報のサーバー側の検証と文面 | `parseSupportChatScreenContext` / `buildScreenContextLine` |
| 放っておかれたときの画面のヒント（タイマー・選び方・止める設定） | `stepIdle` / `initialIdleState` / `canSpeakIdleTip` / `tipsForPath` / `pickIdleTip` / `readIdleTipsOff` / `writeIdleTipsOff` / `readSeenIdleTips` / `markIdleTipSeen` / `IDLE_TIP_*` / `IdleTipGroup<T>`（ヒントの型はアプリの型を引数で渡す） |

### v0.40.0 の変更点（スクロールで塗られるワードマーク: `ScrollWordmark`・`WordmarkFoot`）

画面の一番下に置く大きな「Smologi.」。輪郭だけの文字が、スクロールで近づくにつれて左から塗られる（点はブランドの青）。
モバイル（smologi-mobile の `components/mobile/scroll-wordmark/` と globals.css の「スクロールで塗られる大きな文字」の段）から
移した。動き・見た目は同じで、アプリの事情（書体の読み込み・下タブの高さ・モードの色）だけを外に出した。
Seller PC・スモロジ・B2B・ポータルでも同じ部品を置ける。

- **CSS**: `styles.css` に入っている。`styles.css` を丸ごと読まないアプリは `@import '@handy-jp/smologi-ui/wordmark.css';`
  （読み忘れると文字が素の大きさで 2 回出る）。
- **`ScrollWordmark`**（`components/ScrollWordmark.tsx`、`'use client'`）: 文字だけ。
  `text`（既定 `'Smologi'`）、`dot`（末尾の青い点。既定 true）、`scrollSelector`（スクロール枠の祖先のセレクタ）、
  `scrollRef`（スクロール枠の要素の ref。`scrollSelector` より先に見る）、`className`、`style`。
  スクロール枠を渡さないときは一番近い `overflow-y: auto|scroll` の祖先、無ければ window。
  塗りの割合は要素の `--wp`（0%〜100%）で、`(枠の下端 − 文字の上端) ÷ (文字の高さ + 120px)`（`scrollWordmarkProgress` で書き出し）。
  `prefers-reduced-motion: reduce` では最初から全部塗る。サーバーでは塗り 0% で描き、表示後に合わせる。飾りなので `aria-hidden`。
- **`WordmarkFoot`**（`components/WordmarkFoot.tsx`、フックなし）: 台＋文字＋小さな行。
  `tone: 'dark' | 'canvas'`（既定 `'dark'`。dark＝上の角が丸い黒い台、canvas＝地の色のまま）、`text`・`dot`・`scrollSelector`・`scrollRef`
  （ScrollWordmark へ渡す）、`caption`（小さな行の左。例「Smologi Seller」）、`captionEnd`（右。更新時刻など。等幅数字）、
  `children`（小さな行の後ろに自由に置く）、`bleedX`（左右にはみ出す幅。既定 `1rem`）、`bleedBottom`（下にはみ出す長さ。既定 0）、
  `className`（台に付く）、`wordmarkClassName`（文字に付く）、`style`。
  台は本文の余白ぶん外へはみ出して端まで届く（親の `space-y-*` に負けないよう margin は `!important`）。
  黒い台の中では `--ink` / `--ink-muted` / `--ink-faint` を黒地用の値に差し替えるので、`children` の `text-ink-faint` などもそのまま読める。
- **書体**: パッケージは書体を読み込まない（`next/font` を持たない）。CSS 変数 **`--wordmark-font`** があればそれ、
  無ければ親の書体（太さは 800）。モバイルと同じ見た目にするなら Geist 800 を変数で渡す。
  `--wordmark-font` は台にも祖先にも置ける（`className` に書体のクラスを直接渡してもよい。CSS 側は `:where()` で詳細度 0）。
- **CSS 変数**（どれも任意。`tokens/_contract.css` にも書いた）:

  | 変数 | 意味 | 既定 |
  |---|---|---|
  | `--wordmark-foot-bg` | 黒い台の面色（`"r g b"`） | 温かい黒 `31 28 26`（テーマで変えない。パレットにはどのテーマでも暗い意味名が無いため） |
  | `--wordmark-font` | 大きな文字の書体 | 親の書体 |
  | `--wordmark-foot-x` | 左右にはみ出す幅（`bleedX` と同じ） | `1rem` |
  | `--wordmark-foot-bottom` | 下にはみ出す長さ（`bleedBottom` と同じ）。下の余白もこの長さ（最低 1.25rem） | `0` |

  モバイルの対応: Amazon・楽天モードの黒（`--seller-top-bg`）にそろえるのは
  `html.mobile-mode-amazon .wordmark-foot-dark { --wordmark-foot-bg: var(--seller-top-bg); }`（今の globals.css のまま）。
  下タブの裏まで伸ばすのは `bleedBottom="var(--tabbar-space)"`（パッケージは `--tabbar-space` を知らないので、既定は 0）。
- 色は最小パレットの `--ink`（無いアプリは `31 41 55`）。点の青 `#1769ff` はブランドの固定色（モード色にしない）。
  ダーク系テーマ（`html.theme-dark`）では黒い台の上辺に細い線が付く。
- モバイルの元との違いは 2 つだけ: 塗りの切り取り（clip-path）の上下を `-1em` に広げた（Geist 以外の書体で i の点が塗りから欠けないように。
  Geist では見た目は同じ）、`bleedBottom` の既定を `--tabbar-space` から 0 にした（下の余白は最低 1.25rem）。

```tsx
// app/layout.tsx など（Next）。書体は変数で渡す
import { Geist } from 'next/font/google';
const wordmarkFont = Geist({ weight: '800', subsets: ['latin'], display: 'swap', variable: '--wordmark-font' });

// 画面の一番下
import { WordmarkFoot } from '@handy-jp/smologi-ui';

<WordmarkFoot
  tone="dark"                         // 'canvas' なら地の色のまま
  className={wordmarkFont.variable}
  caption="Smologi Seller"
  captionEnd={updated && `${updated} 更新`}
  bleedX="1.5rem"                     // 本文の左右の余白に合わせる（既定 1rem）
/>

// 文字だけ置くとき（スクロール枠が祖先の別要素なら scrollSelector / scrollRef）
<ScrollWordmark className={wordmarkFont.variable} scrollSelector="[data-main-scroll]" />
```

### v0.39.0 の変更点（小さな共通の道具: 外側で閉じる・debounce・ファイル保存・ResizableTh）

各アプリで手書きしていた小さな処理を 1 本にした。どれも**既定はアプリの写しでいちばん多い形と同じ動き**で、
違いのある写しのうち多いものだけをオプションにした。足すだけで、既存の部品の動きは変えていない。
置き換えてよい形・置き換えてはいけない形の細かい表はアプリ側の作業メモ（SWAP-GUIDE）にある。

- **`useOutsideDismiss(open, close, refs, options?)`**（`components/useOutsideDismiss.ts`）: open の間、
  refs（1 つでも配列でも）の外側を押すか Escape を押したら `close()`。スモロジの `anchoredPopover.tsx` の
  `useDismiss(open, close, refs)` と同じ動き: **document に bubble（オプションなし）で mousedown**、
  ref が空なら「内側ではない」として閉じる、Escape は document の keydown（bubble・止めない）。
  - `events`: 既定 `['mousedown']`。`['pointerdown']`・`['mousedown', 'touchstart']` も選べる。
  - `escape: false`: Escape では閉じない（外側を押したときだけ）。
  - `whenFirstRefEmpty: 'ignore'`: 1 つ目の ref が空なら何もしない（`if (ref.current && !ref.current.contains(t))` の形）。
  - refs は依存に入れない（呼び出し側の `useRef` を渡す。state の要素は渡せない）。
  - **入っていない形**（置き換えない）: capture で付けるもの、Escape で `stopPropagation`/`preventDefault` するもの、
    `isComposing`（IME 変換中）を見るもの、確認ダイアログが前面のときは閉じないもの、window に付けるもの、
    スクロール・リサイズ・blur でも閉じるもの、`closest('[data-…]')` で内側を決めるもの、Escape と外側で別の処理をするもの。
  - 既存の **`useDismiss(ref, onDismiss, { enabled, ignore })`（`Modal.tsx`）とは別物**。あちらは capture で拾い、
    Escape をモーダルと同じスタックに積んで止める（モーダルの中のポップオーバー向け）。名前が重なるのでこちらは `useOutsideDismiss`。
- **`useDebouncedValue(value, ms)`**（`lib/use-debounced.ts`）: `useState(value)` ＋
  `useEffect(() => { const t = setTimeout(() => set(value), ms); return () => clearTimeout(t); }, [value])` と同じ。
  後ろ側だけ（止まってから ms 後に 1 回）・外したら待ちを消す・最初の描画は value そのもの。`ms` が 0 でも setTimeout を通す。
- **`useDebouncedCallback(fn, ms)`**: 呼ぶたびに待ち直し、最後の呼び出しから ms 後に 1 回だけ実行する関数（描画をまたいで同じ関数）。
  実行するのは「呼んだ時点の fn」とそのときの引数。外したら待ちを消す（実行しない）。`.cancel()` で待ちを消せる。flush は無い。
- **`saveBlob(blob, filename, { append?, revokeAfterMs? })`**・**`downloadText(filename, text, mime, options?)`**（`lib/download.ts`）:
  `createObjectURL → a.href / a.download → a.click() → revokeObjectURL` の順。既定は body に足さず、押した直後に URL を捨てる。
  `append: true` で body に足して押し、すぐ外す。`revokeAfterMs: 1000` などで待ってから捨てる。
  `downloadText` は `new Blob([text], { type: mime })`（BOM は text の先頭に付けて渡す）。ブラウザでだけ呼ぶ。
- **`ResizableTh`・`useResizableTable`・`columnsMinWidth`・`FIXED_TABLE_CLASS`・型 `ResizableTable`**（`components/ResizableTh.tsx`）:
  B2B（`components/customer/b2b/ResizableTh.tsx`）とポータル（`components/ResizableTh.tsx`）にあった**同じ 84 行**をそのまま移した
  （import の行だけパッケージの中の相対参照に直した）。列幅の薄い糊（`useColumnWidths` ＋ `ColumnResizeGrip` を `<th>`・`<col>` に配る）。
- **入れなかったもの**: `fetchJson` 風の道具。`fetch → res.json().catch(…) → if (!res.ok) throw new Error(x.error ?? '…')` は
  5 アプリで約 200 か所あるが、`?? / ||`（空文字のときの扱い）と `.catch(() => null) / ({})`（本文が JSON の null のときの扱い）で
  動きが 4 通りに割れ、まったく同じ動きの形は最大でも約 60 か所だったため。

### v0.37.0 の変更点（共通アイコン・小さいくるくる）

- **共通アイコン**（`components/Icons.tsx`）: Seller とスモロジの画面に書き写されていた同じ絵の svg を部品にした。
  絵（path・viewBox・線の端と角の丸め）は書き写し元と 1 文字も同じ（`tests/icons.test.tsx` が元のファイル:行つきで守る）。
  props は GearIcon / CloseMark と同じ作り: `className`（大きさ・色。既定 `h-4 w-4`、色は currentColor）・
  `strokeWidth`（既定は元でいちばん多かった値）・`aria-hidden="true"`。ほかの svg 属性（`style`・`strokeLinecap` など）も渡せる。
  - `PlusIcon` `CheckIcon`(2.5) `ChevronRightIcon` `ChevronLeftIcon` `ChevronDownIcon` `ChevronDownSmallIcon`
    `DownloadIcon` `UploadIcon` `RefreshIcon`(1.8) `SyncIcon`(1.8) `EditSquareIcon` `PencilIcon` `PaperclipIcon`
    `SearchIcon` `BoxIcon` `CubeIcon`(1.8) `TrashIcon` `ExternalLinkIcon`(1.8) `ClipboardIcon` `LogoutIcon`
    `DocumentIcon` `WarningIcon` `MegaphoneIcon` `HelpCircleIcon`(1.8) `CopyIcon`(1.7・viewBox 20) `StarIcon`(1.6。`filled` で塗りの星)
    （かっこ無しは線の太さ 2）
  - 線が 1px 違う別の絵は寄せずに別名: `PlusWideIcon` `DownloadWideIcon`(1.8) `DownloadShortIcon`(1.8) `TrashBinIcon` `BoxLidIcon`(1.5)
  - 既存の `GearIcon`・`CloseMark` はそのまま。
- **`MiniSpinner`**: ボタン・行の中の小さい輪（10〜20px）。`size`（既定 `h-3.5 w-3.5`）・`tone`（既定 `border-line-strong border-t-ink-muted`）・
  `thickness`（既定 `border-2`）・`layout`（既定 `inline-block shrink-0`）・`className`（追加）・`label`（読み上げ）。
  どれも空文字で外せるので、今の手書きの輪をクラスそのままで置き換えられる。
  `<MiniSpinner size="h-4 w-4" tone="border-white/30 border-t-white" />`
- **`ArcSpinner`**: 薄い円＋濃い弧の svg のくるくる（`className` で大きさ・色）。
- ボタンは足していない（モックの「替えた後」は既存の `sm-btn-secondary / primary / danger / ghost`・`sm-btn-sm`・`sm-btn-pill` で出せる）。
- 既定が変わるものはなし（足すだけ）。

### v0.43.0 の変更点（API キーのパネルの言葉を渡せる）

- **ApiKeyPanel** の `copy` に足した（どれも省くと今までの言葉）: `keysLead`（「API キー」の説明）・`writeLabel`（書けるキーの呼び名。既定「読む＋変更」）・
  `readNote`（「読むだけ」を選んだときの注意）・`limitNote`（一覧の下の文。既定は今日の回数と 1 日の上限）・`usageLead`（「使い方」の説明）・
  `apiBasePath`（入口のパス。既定 `/api/v1`。見本の curl・説明書・仕様書の行き先）・`exampleHeaders`（見本の curl に足すヘッダーの行）・
  `issueNote`（発行のポップアップの下の 1 行）・`namePlaceholder`（名前の見本）・`revokeLine`（止める確かめの文）。
  スモロジの「倉庫運営 API」（運営会社のキー。`/api/operator/v1`・「読む＋記録」）が使う。
- `apiKeyCurlExample(origin, tool, args, { basePath, headers })`（第 4 引数を足した。省くと今まで）・`API_KEY_BASE_PATH`。
- 既定が変わるものはなし（足すだけ）。

### v0.36.0 の変更点（スモロジの手元版を一本化するためのオプション）

- **TopbarSearchDock**: `renderPill`（ピルの見た目の差し替え。ドックの出し入れ・フォーカス・Escape はそのまま）、
  `onGlobalSearch`（語を入れてピルにフォーカスがある間、真下に「「語」を全体で探す」の 1 行を出す）。
  コントローラーに `focusSearch()`（「/」用。出す＋フォーカスだけで畳まない）。
  `ListHeaderSearchIcons` に `buttonClassName`。型 `TopbarSearchPillRenderProps` を追加。
- **StickySectionHeader**: `pushOff`（次の見出しが近づいたら帯を上へ押し出す＝CSS sticky と同じ受け渡し）、
  `singleTrailing`（trailing を「追従中の帯」か「何も追従していないときの先頭の帯」の 1 本だけに出す）。
- **GuideTour**: `seenState`＋`onFinish`（見た記録をアプリ側＝サーバーで持つ。このときは `storageKey` 不要）、
  `priority`（同じ画面に複数あるときの順）、`narrator`（案内役の顔・名前・最後のステップ）、`tone`（`'gray'` 既定／`'palette'` 意味名トークン）。
  `useAvailableGuides` の並びは優先度→id の順（同じ優先度なら id 順）。
- 既定が変わるものはなし（足すだけ。GuideTour の一覧の並び順のみ上記。共通版の GuideTour を使っているアプリは無い）。

### v0.35.0 の変更点（AI接続の API キーのパネル）

- **ApiKeyPanel**（追加）: 設定 › AI接続 の「API キー」と「使い方」の 2 枚のカード＋発行のポップアップ（発行直後にキーを 1 回だけ表示）＋止める確認。
  通信はアプリ側（`onIssue`・`onRevoke`）、言葉はアプリごとに `copy`（対象の呼び名「店舗／会社」・見本の道具・注意書き）。
  データの形は `ApiKeyData`（アプリの `GET …/api-keys` の返事）。対象が 1 つのアプリ（スモロジ・B2B）は対象の列と選ぶ欄を出さない。
- `copy.readOnly`（読むだけのアプリ＝B2B）: 発行のポップアップに「できること」を出さない。
- 「使い方」に「説明書を開く」（`{origin}/api/v1/docs.md`。アプリの公開 API の はじめに）と「仕様書（OpenAPI）」。
- **useApiKeys(api, enabled)**（追加）: 一覧・発行・止めるの通信（`GET/POST {api}`・`DELETE {api}/{id}`。404 は「閉じている」で `state.status='off'`）。`ApiKeyPanel` の `onIssue`・`onRevoke` にそのまま渡せる。
- 既定が変わるものはなし（足すだけ）。

### v0.31.1 の変更点（トーストの関数を作り直さない）

- `useToast()` の戻り値を毎回同じ物にした。これまでは表示のたびに新しい関数になり、`useEffect` の deps に `showSuccess` などを入れた画面でトーストが止まらなくなっていた。アプリ側の書き換えは不要。

### v0.31.0 の変更点（商品ラベルの「ラベルの順」＝納品プランの順／棚の順）

2026-12-04 ユーザー決定。商品ラベル印刷の ⚙ に「ラベルの順」（納品プランの順／棚の順）を足す。**倉庫（Smologi）だけ**。

- 設定 `ProductLabelPrintSettings.itemOrder: 'plan' | 'shelf'`（既定 `'plan'`。未知の値は `'plan'`）。`order`（マスの埋め方）とは別物
- ダイアログの adapter に `itemOrderSelectable: true` を渡したときだけ切替を出す。**Seller は渡さないので見た目も動きも変わらない**
- 棚の順の並びは preview の品目の `shelfRank`（アプリが付ける。小さいほど先、null は最後、同順位は元の順）。並べ替えは `orderPreviewTargets` / `sortItemsByShelfRank`（`product-label`）。印刷 PDF もアプリのサーバーが同じ関数で並べる
- 見本画像（faces PDF）は納品プランの順のまま。並べ替えた品目は `planIndex` で引く（`cellLabels` / `labelCardSummary` の `faceRef`）
- `LabelItem.smologiProductCode`（metadata にあれば読む。棚の手がかり）

### v0.30.0 の変更点（状態の切替を「バーの下のタブの行」に揃える）

2026-12-02 ユーザー決定。ページ全体の状態・区分の切替は、上のガラスのバーの中の丸いピル（`ProcessSegment` の
`center` / `compact`）をやめ、**バーの下のタブの行**（`variant="normal"`。11 月下旬の注文・出荷一覧と同じ `.sb-stage-tab`）に揃える。
上のバーは「道具」と「検索」だけになり、スマホでもバーが切れない。

**既定が変わるもの（版を上げるだけで変わる）**

- `useTopBarFit`: 既定で `processInRow2` を**いつも true** にする（工程は第1行に置かない）。検索ピルは道具バーの残り幅いっぱい
  （上限 520px。まだ中央スロットへ工程を流し込んでいる画面ではその実測幅を差し引くので重ならない）。
  古い形に戻すのは `useTopBarFit(set, { stagesInBar: true })`。第 2 引数に真偽値を渡すとスモロジ本体の局所版と同じ `noProcess`。
  書き込みは画面を描く前（layout effect）なので、一瞬バーの中に出ることもない。
- `DEFAULT_TOP_BAR_FIT`（`ChromeProvider` の初期値）は `processInRow2: false` のまま。自前の判定フックを持つアプリ
  （スモロジ本体）は、パッケージのフックへ移すまで今までどおり。バーの下の計測前の値は `STAGES_BELOW_TOP_BAR_FIT`。
- `FloatingGlassDock`（スクロールで畳んだ浮いたバー）: `stagesPlacement="below"` を渡した時だけ、工程を右カプセルのピルではなく
  **浮いたバーの下にガラスの帯のタブの行で追従**させる（`.gf-tabs` / `.sm-stage-strip`）。右カプセルはチップと検索だけになり、
  検索ピルは通常時の実測幅をそのまま使う。**省略時は `bar`（今までどおり右カプセルのピル）**。
  帯は画面の上から 64〜104px に出て、各アプリが畳んだ時の列見出しを貼り付けている 64px と重なるため、アプリが貼り付き位置を
  直してから `below` を選ぶ（下の「アプリ側で要る書きかえ」）。帯が出ている間は、帯の下端を CSS 変数 `--sb-dock-bottom`
  （`html` の style。帯が無い時は `tabs.css` の既定 `56px`＝検索ピルの下端）で配る。`stickyTopBelowDock(gap = 8)` は
  `calc(var(--sb-dock-bottom, 56px) + 8px)` を返す（帯が無ければ今までと同じ 64px）。
  帯の外枠（横幅いっぱい）は押下を受けず、帯の中身だけが受ける（帯の右の空いた所の下にあるボタンを押せる）。
  工程が無く `processTrailing`（期間の選択など）だけの画面は、タブではないので右カプセルに残す。
- `ProcessSegment` の `normal`:
  - タブの並び（`nav.sb-stage-tabs`）が入りきらない幅では**横に送れる**（折り返さない・切らない・スクロールバーなし）。
    選んだタブが隠れていれば見える所まで寄せる（`stageTabScrollLeft`）。
  - `disabled` の工程を押せなくする（今までは normal だけ無視していた）。
  - 履歴（`historyHref` / `onHistoryClick`）はタブと同じ土台（`.sb-stage-history`・区切り線 `.sb-stage-div`）。
  - 件数は今までどおり赤（`tone: 'danger'`）だけ。`showCounts` を渡した時だけ全部（管理の出荷一覧・B2B の受注）。
  - タッチ端末（`pointer: coarse`）ではタブの高さを 40px に（PC は 30px のまま）。
- `Segment`: `fullWidth` の等幅でも**文字を切らない**（各列は中身の幅以上。入りきらない時はトラックごと横に送れる）。
  今まで 375px で 5 択に件数が付くと「要…」のように切れていた。
- `SearchFilterBar`: 検索ピルの最小幅 20rem（`md` 以上）を入れ物の幅までに（`md:min-w-[min(20rem,100%)]`）。PC 幅でも狭い
  ポップアップの中ではみ出さない。
- 絞り込みチップ（`FilterChipRow`）の解除を、文字の「×」から共通の閉じる印（`CloseMark`。`FilterPopover` のチップと同じ線の ×）に。
- `center` / `compact` は見た目を変えずに残す（まだ置き場所を移していない画面のため）。新しく使わない。

**追加**: `TopBarFitOptions`・`resolveTopBarFit`（純粋関数）・`STAGES_BELOW_TOP_BAR_FIT`・`stageTabScrollLeft`・
`FloatingGlassDock` の `stagesPlacement`・`DOCK_BOTTOM_VAR`（`'--sb-dock-bottom'`）・`DOCK_BOTTOM_DEFAULT_PX`（56）・
`stickyTopBelowDock()`・`CloseMark`・タブの件数 `badge: { count, tone: 'danger' }`（`Segment` / `SubTabs`。渡した時だけ赤。
数だけなら今までどおり灰色）・CSS（`tabs.css`）の `.sb-stage-tabs` / `.sb-stage-history` / `.sb-stage-div` /
`.gf-tabs` / `.sm-stage-strip` / `:root { --sb-dock-bottom: 56px }`。`FilterChipRow` は `FilterChipRow.tsx` へ分けた（import 先は今までどおり）。

**アプリ側で要る書きかえ**

- `topBarFit.processInRow2` で center / normal を出し分けている画面: **何もしない**（版を上げるだけで normal に移る）。
- `variant="center"` を中央スロットへ流し込むだけの画面: `variant` を外し、第2行（バーの下）の差し込み口へ流し込む（1 か所）。
  流し込み先が無い画面は、タブの行を道具バーの下に直接置く。
- 自前の `useTopBarFit` を持つアプリ（スモロジ本体）: パッケージの `useTopBarFit` に import を替える（引数はそのまま）。
  そのとき、工程を持たず期間の選択だけを `center` の `segmentTrailing` に入れている画面は、`processInRow2` で出し分けずに
  いつも `center` で描く（期間はタブではないのでバーに残す。normal へ回すと `stages=[]` で行ごと消える）。
- `useTopBarFit` を使わないアプリ（B2B）: 通常時を揃えるため、器（`B2bAppChrome`）で 1 回
  `setTopBarFit((f) => ({ ...f, processInRow2: true }))` する。
- **畳んだ時の帯（`stagesPlacement="below"`）は、次の 2 つを済ませたアプリだけが渡す**（渡さなければ今までどおり右カプセルのピル）:
  1. 畳んだ時の列見出し・日付の帯の貼り付き位置を「帯の下端 + 8px」に替える。CSS なら `top: calc(var(--sb-dock-bottom, 56px) + 8px)`
     （`stickyTopBelowDock()` が同じ文字列を返す）。JS で測っているなら `.gf-tabs.is-visible .sm-stage-strip` があればその下端、
     無ければ今までどおり `.sb-glass-search` の下端に + 8px（または `getComputedStyle(document.documentElement).getPropertyValue('--sb-dock-bottom')`）。
     - Seller: `src/components/amazon/table/FlatTableShell.tsx` の定数 `FLOATING_DOCK_CLEARANCE_PX = 64`。
     - スモロジ本体: `src/components/layout/useStickyHeaderTopPx.ts`（検索ピルの下端 + 8 を測っている）。
  2. 畳んだ時にタブの行が二重に出ないか確かめる（通常時の第2行が sticky で残るページ＝Seller の注文・出品など）。
     下まで送って畳み、画面にタブの行が 1 本だけ（帯だけ）で、帯の下に列見出しが 8px 空けて見えることを 1280px と 375px で見る。

### v0.29.0 の変更点（ポップアップの閉じ方・スマホの入力文字・スマホの検索ピル）

**既定が変わるもの（アプリ側で見た目が変わる）**

- **Modal / LargeModal**: × を既定で出さない（`showCloseButton` の既定 `false`）。`title` があり `footer` も `showCloseButton` も
  渡していないモーダルは、フッターに「あとで」が出る。`showCloseButton={false}` を明示していたもの・`footer` を渡していたものは
  × が消えるだけで「あとで」は足さない（フッターの「キャンセル」「閉じる」はアプリ側で「あとで」に）。→「モーダル」節。
- **ConfirmDialog**: `cancelLabel` の既定が「キャンセル」→ `tone` が `danger`（既定）なら「やめる」、それ以外は「あとで」。
  `cancelLabel` を渡せばそれが勝つ（`useConfirm` は従来どおり「あとで」）。
- **商品ラベル印刷**（`product-label/ui`）: 「キャンセル」→「あとで」。
- **入力欄**: スマホ幅（767px 以下）・タッチ端末では `.sm-field` と目印 `sm-touch-text` の付いた入力の文字が 16px。PC は 14px のまま。
- **検索ピル**: スマホ幅では `useTopBarFit` の 360px 下限と `SearchFilterBar` の 20rem 下限を外す。

**追加**: `Modal` / `LargeModal` の `showLaterButton`・`closeLabel`、CSS の目印 `sm-touch-text`（定義は `styles/controls.css` にだけある）。

**v0.29.0 に上げる前の点検項目**（アプリ側。自動では見分けられないので目で見る）

- `title` あり・`footer` なしで、本文に自前の閉じるボタン（「閉じる」「キャンセル」など）があるモーダル
  → 自動の「あとで」と二重になる。`showLaterButton={false}` を渡す（または本文のボタンを外す）。
- `footer` を渡していて、その中に閉じるボタンが無いモーダル → × が消えると外タップ・Escape でしか閉じない
  （`closeOnBackdrop={false}` も付いているとタッチ端末では閉じられない）。`showLaterButton` を渡す。
- `ConfirmDialog` で `cancelLabel` を渡していない所 → 取り消しの文言が「キャンセル」から「やめる」（danger）／「あとで」に変わる。
  元の言葉のままにしたい所は `cancelLabel="キャンセル"` を明示する。テストで「キャンセル」を探している所も同じ。
- `dismissable={!busy}` のように処理中だけ閉じられなくするモーダル → 自動の「あとで」は段を残したまま押せなくなる
  （高さは変わらない）。開いたときから `dismissable={false}` のモーダルには自動では出ない。

## 部品

### トップバー

```tsx
'use client';
import { FloatingGlassDock, TopToolCapsule, ProcessSegment } from '@handy-jp/smologi-ui';

<FloatingGlassDock
  tools={[
    { key: 'import', label: '取込', icon: <ImportIcon />, onClick: openImport },
    { key: 'export', label: '書き出し', icon: <ExportIcon />, onClick: openExport },
  ]}
  stages={[
    { key: 'all', label: 'すべて', count: 128 },
    { key: 'working', label: '作業中', count: 12 },
  ]}
  activeStage={stage}
  onStageChange={setStage}
/>
```

`FloatingGlassDock` は畳み時（スクロール後）の浮いたバー（左=道具／右=絞り込みチップ＋検索）。工程は v0.30.0 から
浮いたバーの下のタブの行（ガラスの帯）で追従できる（`stagesPlacement="below"`。省略時は右カプセルの中の今までの形。
帯を出すなら列見出しの貼り付き位置を `stickyTopBelowDock()` に替える）。
通常時の道具バーだけが要るなら `TopToolCapsule`、工程タブだけなら `ProcessSegment` を直接使う。
どちらに入るか（バー本体かオーバーフローメニューか）は `lib/top-tool-placement` が幅から決める。

トップバーの実寸（検索ピルの幅など）を測って畳み判定に渡すのは `useTopBarFit`、
スクロール量から「畳む／戻す」を決めるのは `useTopbarCompaction`。
どちらも `ChromeProvider`（`app-chrome`）の state と組で使う。

**スマホ幅（v0.29.0〜）**: 767px 以下では `useTopBarFit` が検索ピルの下限 360px を外し、行に残った幅いっぱいまで縮める
（下限 44px＝虫めがね 1 つぶん）。`SearchFilterBar` の検索ピルの最小幅 20rem も `md` 以上だけ。PC は変わらない。
アプリが `TopbarSearchDock` に渡す `widthClass`（`w-[clamp(360px,…)] shrink-0` など）は、アプリ側でスマホだけ外すこと。

検索ピルは `TopbarSearchDock`。差し込み先のスロット ID はアプリごとに違うので、起動時に登録する:

```ts
import { configureTopbarDockSlots } from '@handy-jp/smologi-ui';
configureTopbarDockSlots(['amazon-topbar-dock']);   // Seller の場合
```

### タブの使い分け（v0.27.0・v0.27.1）

タブは 4 種類だけ。手書きせずに、次のどれかを使う。

**どれを使うか（切替の形は 4 つだけ。v0.30.0）**: 迷ったら上から順に当てはめる。

| どこの切替か | 形 | 部品 | 例 |
|---|---|---|---|
| ページ全体の状態・区分 | バーの下のタブの行 | `ProcessSegment`（`variant` を渡さない＝normal） | 要対応 3｜処理中｜完了、設定の 業者｜運賃表｜定価表 |
| ページの中の区画・ポップアップの中 | 下線のタブ | `SubTabs` | 住所｜出荷｜請求コード、マイページの 会員情報｜お支払い |
| 区画の中の 2〜4 択の見え方 | 丸い切替 | `Segment` | 商品別｜会社別、日｜週｜月、すべて｜未読 |
| 保存したビュー（数が変わる・自分で足す） | 「＋」つきのビューのタブ | `ViewTabs` | おすすめ｜今週の出荷｜＋ |

- 件数は出さない。赤いエラー件数だけ（`ProcessSegment` は `tone: 'danger'`、`SubTabs` / `Segment` は `badge: { text, tone: 'danger' }`）。
  件数を見て仕事を拾う一覧（管理の出荷一覧・B2B 受注）だけ `showCounts` / 数の `badge`。
- 2 段にするときは 1 段目＝タブの行、2 段目＝下線のタブ（同じ形を 2 段重ねない。管理の設定 › 請求の 共通｜会社別 → 請求パターン｜…）。
- 「別の画面へ移る道案内」（Seller の 利益｜商品別利益｜在庫…）は状態のタブと見分けるため下線のタブ（`SubTabs` の `href`）のまま。
- 手順（1 → 2 → 3）・期間・絞り込み（いくつも同時に効く）はタブにしない。

**対象の線引き**: 丸いピルの切替（トラックの中のピル）とタブだけが対象。**四角い枠線つきの連結ボタン**
（フォームの選択肢・改定のルール・期間のカード・Seller の dashboard-kit `PeriodSegment`・B2B の `B2bFilterSegment`・
ポータルの区分ボタンの格子など）は Segment の対象外で、置き換えると丸くなる。手書きのまま残す。
選択肢ごとに別の色で塗る切替（Seller のカート表示の「ビジネス」だけ青など）も対象外。

| 部品 | どこに使うか | 見た目 | 読む CSS |
|---|---|---|---|
| `ProcessSegment`（normal） | **バーの下のタブの行**＝ページ全体の状態・区分（出荷の依頼中／作業中、出品の要対応／処理中／出品中…） | 工程タブ（`.sb-stage-tab`・15px・選んだものは薄いアプリ色・件数は赤だけ）。入りきらなければ横に送れる | `styles.css`（スモロジは globals.css が持つ）＋ `tabs.css`（並び・v0.30.0） |
| `ViewTabs` | ビュー＝絞り込みの組み合わせに名前を付けたタブ。右に「＋」、選んでいるタブに「⋯」 | row＝工程タブの下の小さめの行 / inline＝工程タブの右に同じ大きさで並ぶ | `styles.css`（タブの土台 `.sb-stage-tab`）＋ `tabs.css`（`styles.css`・`controls.css` に含む） |
| `SubTabs` | ポップアップの中・ページの区画の中の下線タブ（設定の小分け、NE連携のタブ…） | 選んだタブ＝アクセントの文字＋2px の下線 | `tabs.css`（`styles.css`・`controls.css` に含む） |
| `Segment` | 2〜5 択の丸い切替（期間 7日/30日/90日、商品別/会社別…） | 丸いピル。soft＝選んだものが白く浮く / solid＝アクセントで塗る | `tabs.css`（`styles.css`・`controls.css` に含む） |

CSS は `@handy-jp/smologi-ui/styles.css` か `@handy-jp/smologi-ui/controls.css` のどちらかを読めば入る
（スモロジ本体のように `controls.css` だけを読むアプリもそのままでよい）。単独で読むなら `@handy-jp/smologi-ui/tabs.css`。
色は部品の外枠で、アプリにある変数（パレットの `--ink` / `--line` / `--surface`、`--sb-accent-bg`、B2B の `--sb-accent-ink`）を
選んで使う。ダーク（`html.theme-dark` / B2B の `html.dark`）もアプリ側の上書き無しで切り替わる。
どれも `next/*` を使わない（リンクは `renderLink` で next/link を渡す）。

**Segment**（`role="tablist"`・矢印キーで移動。絞り込みなら `asGroup` で `role="group"`＋`aria-pressed`）

```tsx
import { Segment } from '@handy-jp/smologi-ui';
<Segment ariaLabel="期間" value={range} onChange={setRange} size="sm"
  options={[{ value: '7', label: '7日' }, { value: '30', label: '30日' }, { value: '90', label: '90日' }]} />
// スマホのシート: 横幅いっぱい・指で押せる高さ 44・塗り
<Segment ariaLabel="商品" value={tab} onChange={setTab} size="lg" fullWidth tone="solid" options={TABS} />
```

props: `ariaLabel` / `value` / `options: { value, label, title?, disabled?, badge?: number|null }[]` / `onChange` /
`size?: 'sm'(28px・12px)|'md'(32px・14px、既定)|'lg'(44px・15px)` / `fullWidth?` / `tone?: 'soft'(既定)|'solid'` /
`asGroup?` / `disabled?` / `className?` / `id?`。クラスだけ欲しいときは `segmentClass()`。

**SubTabs**（ボタンのタブは `role="tablist"`。`href` のタブがあれば `<nav>`＋`aria-current="page"`）

```tsx
import Link from 'next/link';
import { SubTabs } from '@handy-jp/smologi-ui';
<SubTabs ariaLabel="NE連携" value={tab} onChange={setTab} panelId="ne-panel"
  tabs={[{ value: 'sync', label: '受注同期' }, { value: 'logs', label: 'ログ', badge: 3 }, { value: 'settings', label: '設定', attention: true }]} />
<SubTabs ariaLabel="分析" value={active} size="sm" bordered={false} underline="inset" scrollIntoViewOnChange
  tabs={RAKUTEN_ANALYTICS_TABS} renderLink={(p) => <Link {...p} />} />
```

props: `ariaLabel` / `value` / `tabs: { value, label, title?, badge?, attention?, disabled?, href? }[]` / `onChange?` /
`renderLink?: ({ href, className, children, 'aria-current', title }) => ReactNode`（無ければ `<a>`）/
`size?: 'sm'(36px・13px)|'md'(40px・14px、既定)|'lg'(44px・15px)` / `scrollIntoViewOnChange?` / `trailing?` /
`bordered?`（行の下の罫線。既定 true）/ `panelId?`・`idPrefix?`（各タブの id は `subTabId(prefix, value)`）/
`selectedTone?: 'accent'(既定)|'ink'`（文字は本文の色・下線だけアクセント）/ `underline?: 'full'(既定)|'inset'` / `className?`。

**ViewTabs**（見た目だけ。状態・保存先・API は各アプリのフックが持つ。スモロジの `ViewTabsRow` と同じ props で動く）

```tsx
import { ProcessSegment, ViewTabs, ViewTabsRow } from '@handy-jp/smologi-ui';
// 工程タブの下の行（スモロジの出荷一覧。import を変えるだけで移れる）
<ViewTabsRow ariaLabel="ビュー" tabs={tabs} currentId={id} dirty={dirty} onSelect={select}
  recommended={rec} onToggleRecommended={toggle} saved={saved} onDeleteSaved={remove} onSave={save} trailing={chips} />
// 工程タブの右（Seller の商品一覧）。区切り線＋タブ＋「＋」を兄弟で返すので segmentTrailing に入れる
<ProcessSegment ariaLabel="商品一覧の表示" stages={stages} currentStage={stage} onSelectStage={selectStage}
  segmentTrailing={(
    <ViewTabs variant="inline" ariaLabel="保存ビュー" tabs={views.map((v) => ({ id: v.id, label: v.name }))}
      currentId={active?.id ?? null} dirty={dirty} onSelect={open} defaultId={defaultId}
      onRename={rename} onReorder={reorder} onSave={saveView} defaultName={`ビュー${views.length + 1}`}
      tabMenu={[
        ...(dirty ? [{ key: 'save', label: '上書き保存', emphasized: true, onSelect: update }, { key: 'undo', label: '変更を元に戻す', onSelect: discard }] : []),
        { key: 'rename', label: '名前を変える', rename: true, separatorBefore: dirty },
        { key: 'default', label: isDefault ? '最初に開く表示をやめる' : '最初に開く表示にする', onSelect: toggleDefault },
        { key: 'delete', label: '削除', danger: true, separatorBefore: true, onSelect: remove },
      ]} />
  )} />
```

props（`ViewTabsRow` と共通）: `ariaLabel` / `tabs: { id, label, title?, dotClass?, count?, onPrefetch?, editable?, dividerBefore? }[]` /
`currentId` / `dirty?` / `onSelect(id)`（選んでいるタブを押したら外すかは呼び出し側）/ `showViewMenu?` / `recommended?` /
`onToggleRecommended?` / `saved?` / `onDeleteSaved?` / `onSave?(name)`（false を返すと「＋」を開いたまま）/ `nameMaxLength?`（既定 8）/
`trailing?`（row の右端）/ `dataTour?`。
追加: `variant?: 'row'|'inline'` / `divider?`（inline 先頭の区切り線）/ `tabMenu?: { key, label, onSelect?, rename?, danger?, disabled?, emphasized?, separatorBefore? }[]`
（選んでいる editable なタブの「⋯」）/ `onRename?(id, name)`（渡すと「⋯」に「名前を変える」。tabMenu に `rename: true` の項目があればそこ）/
`onReorder?(ids)`（editable なタブのドラッグ並べ替え）/ `defaultId?`（最初に開く表示の小さな星）/ `defaultName?` / `saving?` / `saveHeading?` /
`addMenuHeader?` / `addMenuNote?` / `renderAddMenu?({ close })`（「＋」の中身をまるごと差し替える。B2B の特集から選ぶメニュー）/
`addLabel?` / `menuWidth?`（既定 280）。ポップはどれも `document.body` へ portal する。
ポップの部品（`POPOVER_CLASS`＝`.sm-popover`・`useAnchorPosition`・`SwitchKnob`）も export している（外側クリックと Esc は `useDismiss`（Modal））。

**v0.27.1 で足したもの**（どれも省略可。省略すると 0.27.0 と同じ表示）

- ラベル（Segment の options・SubTabs の tabs・ProcessSegment の stages）:
  `label` に ReactNode（アイコン・アバター・「新」の印）。ReactNode のときは読み上げの名前 `ariaLabel: string` が必須（型で要求）。
  `shortLabel?: ReactNode`（ProcessSegment は string）＝画面の幅 640px 未満で label の代わりに見せる短い名前。CSS だけで切り替え、読み上げは label のまま。
- バッジ: `badge?: number | null | { text: ReactNode; tone?: 'default' | 'danger' }`。数は今までどおり、`{ text: '…' }` で集計中、
  `tone: 'danger'` で赤。部品に `badgeMax?: number`（既定 999。スマホの 99+ は `badgeMax={99}`）。
- 1 つごとの属性: `id?` / `panelId?`（そのタブの aria-controls。SubTabs 全体の panelId より優先）/ `` data?: Record<`data-${string}`, string> ``
  （ボタン・リンクにそのまま付く。リンクは renderLink の props に `id`・`data-*` が入る）。
- `onReselect?: (value) => void`（Segment・SubTabs）: 選んでいるものをもう一度押したとき（絞り込みを外す・「その他▾」のメニューを開く）。
  onChange は呼ばない。SubTabs のリンクのタブでは呼ばない。
- Segment: 選択肢は縮めない（「す…」にしない。入り切らなければトラックが横スクロール・スクロールバーは出さない）。
  `fullWidth` は等幅の列のまま。`dense?: boolean`＝余白と間を詰める（360px のスマホで件数つきの 4 択）。
  `selectedTone?: 'accent' | 'ink'`（solid のとき。ink＝本文の色で塗り、文字は面の色）。
- SubTabs: `dimmed?`（タブごと。薄い文字・押せる）/ `weight?: 'medium'(既定) | 'semibold'`（選んでいないタブの太さ）/
  `underlineOffset?: 'edge'(既定) | 'raised'`（下線を下端から 4px 浮かせる。`underline="inset"` と合わせると左右 12px＝
  Seller の分析エリア・楽天のタブの `inset-x-3 bottom-1`。B2B のショップページ編集は inset のまま＝`inset-x-2 bottom-0`）。
- ProcessSegment: `separators?: boolean`（center / compact の「›」。既定 true。順番の無い区分は false）。
- ViewTabs: 「＋」を開いている間と閉じてから 10 秒の間に増えたタブへ横スクロールで寄せる（renderAddMenu の close でも）。
  `scrollToId?: string | null`＝値が変わるたびにそのタブへ寄せる。
- 色: Segment のトラックはパレットの `--surface-muted`（ダークは `--surface-subtle`）→ `--sb-hover` → 灰の順で選び、
  髪の毛 1 本の内側の線を重ねる（B2B のライトの `--sb-hover` #f7f5fc でトラックが見えなかった件）。`.sb-glass-chip` を足すとガラスの地と影に替わる。
  SubTabs・Segment の選んだ文字は `--sb-accent-ink` → パレットの `--accent-ink` → `--sb-accent-bg` の順（ポータルは文字と下線が同じ青になる）。

### 一覧

```tsx
import {
  ADMIN_FLAT_LIST, ADMIN_FLAT_TABLE, ADMIN_FLAT_TABLE_HEAD, ADMIN_FLAT_PAGE,
  StickySectionHeader, ListFooter, GroupSelectCheckbox, BulkActionPill,
} from '@handy-jp/smologi-ui';

<div className={ADMIN_FLAT_PAGE}>
  <div className={ADMIN_FLAT_LIST}>
    <div className="overflow-x-auto sb-thin-scrollbar">
      <table className={`${ADMIN_FLAT_TABLE} ${ADMIN_FLAT_TABLE_HEAD}`}>
        <thead>…</thead>
        <tbody>
          <StickySectionHeader colSpan={9} label="2026-09-23（月）" />
          …
        </tbody>
      </table>
    </div>
    <ListFooter total={total} page={page} pageSize={pageSize}
                onPageChange={setPage} onPageSizeChange={setPageSize} />
  </div>
</div>
```

枠あり（カード）の一覧を続けるなら `LIST_CARD_CLASS` / `listCardClass(extra)` を使う。
`ListFooter` は末尾 sticky のページャ。囲みに `overflow-hidden` を付けないこと
（スクロールコンテナができて `sticky bottom-0` が効かなくなる）。

`BulkActionPill` は画面下中央の一括操作ピル（反転ガラス）。道具バー＝選択不要の操作、
このピル＝選択した行への操作、という切り分け。押せない操作は消さず disabled ＋理由を出す。

`SectionJumpNav` は見出しの一覧へ飛ぶチップ列。`useLastStuckSection` は
「いま追従している見出し」を返すので、現在地チップの表示に使う。

### 商品行のセル（v0.14.0）

`ProductCodeStack`（上段=商品コード/ASIN、下段=JAN/SKU）と `ProductNameStack`（商品名2行＋バッジ＋下段補助行）は
**td の中身**だけを返す。td・sticky・幅・クリック処理はアプリ側。コードは等幅をやめゴシック＋`tabular-nums`。
寸法は `FLAT_IMAGE_COL_PX`(64)・`FLAT_CODE_COL_PX`(168)、クラスは `FLAT_CODE_*` / `FLAT_NAME_*`（色は `var()` 形）。
`ProductThumb` は変更なし（画像は各アプリの自前サムネのまま）。

### 絞り込み

```tsx
import { FilterPopover, SearchFilterBar, FilterSection, FilterChipToggle } from '@handy-jp/smologi-ui';

<SearchFilterBar value={q} onChange={setQ} placeholder="商品名・コード・JAN">
  <FilterPopover label="状態" activeCount={statuses.length}>
    <FilterSection title="基本" first columns={2}>…</FilterSection>
  </FilterPopover>
</SearchFilterBar>
```

`FilterPopover` は開いたチップを、`FilterChipsHostProvider` が張ったホスト
（トップバーの 2 段目や検索ドックの中）へ portal する。
`SearchFilterBar` / `TopbarSearchDock` / `FloatingGlassDock` が
そのホストと `CollapsedFilterTriggerProvider` を用意するので、
ページ側はチップをどこに出すか考えなくてよい。

### 設定画面

```tsx
import { SettingsPage, SettingsSection, SettingsRow, SettingsToggle } from '@handy-jp/smologi-ui';

<SettingsPage>
  <SettingsSection title="出荷" description="…" searchText="出荷 送り状 ヤマト">
    <SettingsRow label="送り状の既定">…</SettingsRow>
  </SettingsSection>
</SettingsPage>
```

枠なし・横罫線 1 本・左ラベル 200px の 2 カラム。`searchText` を渡しておくと
「設定を検索」（`setSettingsSearchQuery`）で当たらない区画が自分で消える。

### モーダル

```tsx
import { Modal, LargeModal, ConfirmDialog } from '@handy-jp/smologi-ui';

<Modal open={open} onClose={close} title="原価を改定">…</Modal>
<LargeModal open={open} onClose={close} title="出荷詳細">…</LargeModal>
<ConfirmDialog open={open} onCancel={close} onConfirm={run}
               title="削除しますか" tone="danger" />
```

`Modal` はオーバーレイ `bg-black/40`・パネル `rounded-xl shadow-xl`・`max-h-[85vh]` で
本文だけ内部スクロール。重ねるときは `layer` を上げる。

**閉じ方（v0.29.0〜）**: ポップアップは **× を出さず「あとで」で閉じる**（2026-12-02 ユーザー決定）。

- `showCloseButton` の既定は `false`（× なし）。× がどうしても要る例外だけ `showCloseButton` を渡す。
- `title` があり `footer` を渡しておらず `showCloseButton` も指定していないモーダルは、フッターに「あとで」が自動で出る
  （それまで × だけで閉じていた形）。`showCloseButton={false}` を明示していたモーダルは自前の閉じ方があるので何も足さない。
  押すと背景クリック・Escape と同じ扱い（`dirty` なら「入力内容が失われます」の確認バーを挟む）。
  開いた後で `dismissable` が `false` になった間（処理中など）は、段を残したままボタンを押せなくする。
  開いたときから `dismissable={false}` のモーダルには自動では出さない（`showLaterButton` を明示すれば出るが、`dismissable` が `false` の間は押せない）。
- `footer` を渡すモーダルには自動で足さない。フッターの「キャンセル」「閉じる」を「あとで」にする
  （`<Button variant="secondary" onClick={onClose}>あとで</Button>`）。
- 外タップで閉じる小さな選択ポップアップなど、ボタンが要らないときは `showLaterButton={false}`。
  文言を変えるときは `closeLabel`。`LargeModal` も同じ props を Modal へ渡す。
- `ConfirmDialog` の `cancelLabel` の既定は `tone` が `danger`（既定）なら「やめる」、それ以外は「あとで」。`useConfirm` は「あとで」。
- 上げる前の点検項目は「v0.29.0 の変更点」の節。

```tsx
<Modal open={open} onClose={close} title="メモ">…</Modal>          {/* 下に「あとで」 */}
<Modal open={open} onClose={close} title="原価を改定"
       footer={<><Button onClick={close}>あとで</Button><Button variant="primary" type="submit">保存</Button></>}>…</Modal>
<Modal open={open} onClose={close} title="並び順" showLaterButton={false}>…</Modal>  {/* 外タップで閉じる */}
```

### 小物

`Toast`（`ToastProvider` + `useToast()`）、`Tooltip`、`CellPopover`（セルの中身をその場で出す）、
`SearchableSelect`、`GuideTour`、`ChangeCallout`（画面を変えたときに移動先を指す吹き出し。v0.44.0）、`SummaryTile`、`EmptyState`、`ErrorBanner`、`ErrorScreen`（404・403・そのほかの画面。v0.47.0）、
`SortIndicator`、`Skeleton`、`ProductThumb`、`MiniSpinner`・`ArcSpinner`（ボタン・行の中のくるくる）、
共通アイコン（`PlusIcon` ほか。一覧は「v0.37.0 の変更点」）。
小さな道具: `useOutsideDismiss`（外側クリック・Esc で閉じる）、`useDebouncedValue`・`useDebouncedCallback`、
`saveBlob`・`downloadText`（ファイル保存）、`ResizableTh`・`useResizableTable`（列幅の薄い糊）。詳しくは「v0.39.0 の変更点」。
画面の一番下の大きな「Smologi.」: `WordmarkFoot`・`ScrollWordmark`（スクロールで塗られる。詳しくは「v0.40.0 の変更点」）。

### 連携ページ・ショップ設定向け（v0.14.0）

見た目と props／コールバックだけの部品（`src/components/integration/*`）。fetch・保存・巻き戻しはアプリ側。
`SettingsSection` の中に置ける。色は palette の意味名（success / warning / danger / surface / ink / line / accent）だけ。
ロゴ色は `IntegrationProviderMeta.accentVar`（CSS 変数名）で受ける。

`IntegrationHeader`（ロゴ・名前・状態ピル・説明・操作枠）、`StatusTileGrid`／`StatusTile`（tone `ok|warn|bad|off`）、
`IntegrationAlert`（文＋対処ボタン 1 つ）、`ProcessToggleList`（`readOnly` 行はスイッチなしで「常に行います」）、
`DeliveryHistoryTable`（「失敗だけ」切替・再送／まとめて再送・横スクロール枠）、`OutOfScopeList`、
`ShopCard`／`ShopCardList`（印は 3 つまで）、`ProviderPicker`（`comingSoon` は押せない。外枠は `Modal` の中身に入れる）。
`TonePill` に `bad`（赤）を追加。テストは `tests/*.test.tsx`（vitest、`npm test` に含む）。

### 受信箱・クーポン向け（v0.16.0）

トークンだけで塗る（`--accent-subtle` / `--sb-accent-bg` / gray ほか）。生の色・絵文字なし。

- `Button` / `buttonClass` / `FIELD_CLASS`（v0.24.0）— 共通のボタンと入力欄。ボタンは `variant: 'primary'|'secondary'|'danger'|'ghost'`、`size: 'md'(40)|'sm'(32)`、`pill?`（道具バー・ガラスの帯の中だけ）。角は 8px。主（primary）は画面でいちばん大事な 1 つだけ。クラスで書くときは `sm-btn sm-btn-primary` / `sm-field`（`styles/controls.css`、`styles.css` に含む）。副ボタンと入力欄の色は `--sm-control-*`（`tokens/<app>.css` で上書き可、Seller は暖色）。
  - **入力の文字（v0.29.0〜）**: スマホ幅（767px 以下）とタッチ端末（`pointer: coarse`）では `.sm-field` の文字を 16px にする（iOS が入力欄に触れたとき拡大しないように）。PC は 14px のまま、高さも変わらない。
    Tailwind の `text-[14px]` などで書いた入力欄は、同じ要素に目印 `sm-touch-text` を付けると同じ条件で 16px になる
    （`SETTINGS_INPUT_CLASS` / `SETTINGS_INPUT_H9_CLASS` / `SETTINGS_TEXTAREA_CLASS`、絞り込みパネルの入力、検索ピル・`SearchableSelect`・`ReplyComposer` の入力には付けてある）。
    効くのは `controls.css`（または `styles.css`）を読んでいるアプリだけ（`.sm-touch-text` の定義は `controls.css` にだけある）。
    `pointer: coarse` は幅を見ないので、iPad など大きなタッチ端末でも 16px になる（それでよいと決めた）。
- `TonePill` — `tone: 'accent'|'ok'|'warn'|'info'|'mute'`、`icon?`、`children`、`title?`。状態の小ピル。
- `MessageThread` — `messages: {id, direction:'in'|'out', body, sender?, at?}[]`、`empty?`。吹き出しと日付区切り。スクロールは親。
- `ReplyComposer` — `value` / `onChange(next)` / `onSend`、`id?`、`tools?`（上）、`footer?`（送信の左）、`label?`、`busy?`、`disabled?`、`placeholder?`、`rows?`。
- `SplitInbox` — `list` / `detail` / `aside?`、`selected`、`onBack`、`backLabel?`、`emptyDetail?`、`listWidth?` / `asideWidth?`（幅クラス）。md 以上は 一覧｜詳細、lg 以上で補助列。md 未満は `selected` で一覧／詳細を切替え、詳細に戻るボタン。高さは親いっぱい・各列が独立スクロール。
- `DiscountTicket` — `big`、`small?`、`muted?`、`notchColor?`（載せる面の色。既定は不透明ガラス面）。
- `PeriodProgress` — `start?` / `end?` / `now?`、`showLabel?`。細い進み線＋「あと◯日」「本日まで」「◯日後に開始」「終了」。計算は純関数 `computePeriodState`（`lib/period`）。
- `SettingsToggle` のつまみの白指定を `--accent-on`（入）／`bg-white`（切）に変更。

### 読み込み表示（v0.6.0）

```tsx
import { HandyPortalLoader, LoadingIndicator, DualRingLoader } from '@handy-jp/smologi-ui';

<HandyPortalLoader />                       {/* page: 表のスケルトン + リング */}
<HandyPortalLoader variant="inline" />      {/* 小さな枠内 */}
<HandyPortalLoader variant="screen" />      {/* 全面オーバーレイ（--page-bg） */}
<HandyPortalLoader mark={<MyBrandMark />} /> {/* リングをアプリ独自のマークに差し替え */}
```

CSS（`.hp-*`）は `styles.css` に入っている。色は `--sb-accent-bg`、枠・背景は
`--hp-panel-border` / `--hp-panel-bg` / `--hp-inline-border` / `--hp-head-bg` で上書きできる
（未指定は Logistic の見た目。B2B は `--sb-line` / `--sb-panel` などに向ける）。

### 共通サイドバー本体 `AppSidebar`（v0.11.0）

Seller（AmazonSidebar / SellerNav）と Smologi（CustomerSidebar / AdminSidebar）を一本化した部品。**この版ではどのアプリも切り替えていない**（部品を足しただけ）。
next/* には依存しない。現在のパスは `pathname`、リンクは `renderLink`（既定は `<a>`）で受ける。

```tsx
import { AppSidebar, AppSidebarAccountMenu, SIDEBAR_MENU_ICONS, StoreAccountSwitcher } from '@handy-jp/smologi-ui';

<AppSidebar
  pathname={usePathname()}
  sections={[{ key: 'work', label: '業務', items: [
    { href: '/orders', label: '受注', icon, quickAction: { href: '/orders/new', label: '受注を作る' },
      dot: true, dotReason: '未対応 2件', activeMatch: ['/shipments'] },
    { href: '/pro', label: '分析', icon, locked: true },        // Pro ロック（リンクにしない）
  ] }]}
  top={<StoreAccountSwitcher ... />}                              // 上部 slot（関数 ({collapsed}) => node も可）
  accountMenu={<AppSidebarAccountMenu name email image items={[...]} signOut={{ onSelect }} extra={<ThemeToggle />} />}
  renderLink={(props, { kind, item }) => <Link {...props} prefetch={false} />}
  renderLocked={(props, item) => <ProLockedFeatureNotice ...><div {...props} /></ProLockedFeatureNotice>}
  storageKey="handy-sidebar-collapsed-v1"   // 既定。開いた幅 expandedWidth=14rem・閉じた幅 collapsedWidth=0rem
  dock={{ home, allPages, workspaceSwitch, renderLink }}          // SidebarToggleDock へそのまま渡す
/>
```

- 行（`SidebarNavItem`）: `icon` `href` `label` `badge` `count`/`countTone`/`countLabel` `dot`＋`dotReason`（件数は出さず点＋title の理由）
  `quickAction`（＋）`quickActionCount` `unlockPill` `locked`（PRO バッジ・`renderLocked` で案内を付ける）`comingSoon` `dim` `activeMatch` `exactMatch`。
  Seller の `SellerNavItem` / `SellerNavSection` はそのまま渡せる（上位互換）。
- 行: `isActive?: (pathname) => boolean`（あれば最優先。Smologi の「/customer は完全一致」など）／`excludeMatch?: string[]`（前方一致で光らせない。例 `[href + '/new']`）。
- 区分（`SidebarNavSection`）: `collapsible`（見出しを押して開閉。閉じていても中の dot を見出しに出す。中の行が選択中なら開く）／`defaultOpen`／`storageKey`（任意・localStorage）。
- **Seller が切り替えるときに渡す値**（旧見た目のまま）: `activeClassName="amazon-nav-active"`（楽天は `rakuten-nav-active`。太字は部品が足す）／`sectionGapClassName="mt-4"`／
  `quickActionClassName="bg-black/5 text-[#231F1C] hover:bg-black/10"`／`quickActionActiveClassName="bg-[#FFE5D1] text-[#C2560D] hover:bg-[#FFE5D1]/80"`。
- 選択中の見た目は `activeClassName`（既定 `sb-nav-active`。太字 `font-semibold` は部品側で付ける。`.sb-nav-active` はアプリ CSS、これまでの `SidebarToggleDock` と同じ前提）。
- 閉じた幅（`collapsedWidth`）を 0 以外にすると、閉じ中は hidden/inert にならずアイコンだけのレール表示になる（将来用。既定は 0rem＝従来どおり完全に引っ込む）。
- フック: `useSidebarCollapsed(expanded, collapsed, { storageKey })`（80ms の動き・peek 遅延 250/80ms・左端 15px 帯・`(hover:hover)` 判定・CSS 変数
  `--sidebar-width` `--sidebar-visual-width` `--sidebar-toggle-inset`）／`useSidebarDrawer(pathname)`（767px 以下のドロワー）／`useSidebarPeekHold(open)`。
  `lib/sidebar-peek`（`data-sidebar-peek-region`）も export。
- 純関数（テスト済み）: `isSidebarNavItemActive` `isZeroCssLength` `summarizeSidebarNews`。
- **v0.11.1（Smologi が切り替えるときの口。どれも既定は v0.11.0 と同じ）**: AppSidebar に `dotClassName`（点の色）`firstSectionGapClassName` `topSpacerClassName` `topWrapperClassName` `fixedContentWidth`（中身を展開幅で固定）`shadowTransition` `mobileDrawer={false}`（スマホでもドロワーにしない）`syncDockInset`（`--sidebar-dock-inset`）`edgeTriggerFocusClassName` `navStateClassName` `navOverride`（設定モードの差し替え）`footer`。行に `dotMuted` `trailing` `custom`（アプリ部品にそのまま差し替え）、区分に `onExpandedChange` `labelBadge` `dataTour` `dotLabel`。
- セクション見出しの上余白の既定は Smologi 流（見出し `pt-4` のみ）。Seller の旧 `mt-4`＋`pt-4` は `sectionGapClassName="mt-4"` で再現できる。

### サイドバー左上のドック・アプリ列・ブランドアイコン（v0.8.0）

見た目と仕組みはパッケージ、データ・保存・遷移はアプリ。next/link・next/navigation・アプリの API には依存しない。

- `SidebarToggleDock` … 固定ドック（▶ 開閉・家＝ダッシュボード・すべてのページ・画面切替）。
  props: `collapsed` / `persistedCollapsed` / `onToggle` / `hoverHandlers` / `hasNews` / `newsReason` /
  `home?: { href, active, dot?, dotTitle?, intent? }` / `workspaceSwitch?`（`WorkspaceSwitch` と同じ形）/
  `allPages?`（ReactNode スロット。`AllPagesDockButton` を渡す）/ `renderLink?`（ホームのリンク差し替え。`next/link` はここで）/
  `activeClassName?`（家の選択中クラス。既定 `'sb-nav-active !shadow-none'`。CSS 変数では代用しない）/ `newDotClassName?`（要対応ドットの色クラス。Smologi・Seller は `bg-danger-solid`、既定は red-500）。
- `AllPagesDockButton` … `open` / `onToggle` / `panelId?`。`data-all-pages-trigger`・`aria-controls` を持つ。パネル本体と開閉ストアはアプリ側。
- `DashboardAppRow` … アプリ列の見た目だけ。`apps`（`{ id, label, href, dot? }[]`）/ `currentAppId` / `loading` / `size`（'md' | 'sm'）/
  `renderIcon?` / `assetBase?`。別タブで開く、今いるアプリは `role="img"` ＋ outline。契約中アプリの取得はアプリ側。
- `AppBrandIcon` … このパッケージが Smologi / Seller 向けの正典（元はポータルの `AppBrandLogos.tsx`）。ロゴ画像は
  各アプリの `public/brand` に置き、`assetBase`（既定 `/brand`）で参照元を指す。
- Tailwind は Seller でも存在する `ink` / `ink-muted` / `surface-subtle` / `line` / `accent` だけを使う。それ以外の色は `var(--sb-*)`。
- `Tooltip` を export に追加（`DashboardAppRow` が使う）。

### ダッシュボード編集キット（v0.7.0、v0.7.1 で空から始める部品を追加、v0.7.2 で編集中の縁の光（.dash-edit-glow））

ダッシュボードのウィジェットをその場で並べ替え・サイズ変更・追加・削除する部品。アプリの事情（データ・保存先・権限）は持たない。

- ロジックと型（`WidgetDef` / `LayoutItem` / `normalizeItems` / `draftFor` など）は `@handy-jp/smologi-ui` から（サーバーからも import 可）
- UI（`WidgetGrid` / `EditToolbar` / `AddWidgetSheet` / `useLayoutEditor`）は **サブパス `@handy-jp/smologi-ui/dashboard-kit`** から。`@dnd-kit/core` を使うため、メインの index には出していない
- `@dnd-kit/core`（^6.3.1）は **optional な peerDependency**。kit を使うアプリだけが dependencies に入れる（使わないアプリのビルドは影響を受けない）
- 編集中のタイルは揺らさず、縁を細い光が 2.4 秒で 1 周する（`.dash-edit-glow`、`tailwindPreset` の plugin が `@property --dash-ang` と一緒に出す）。光の色は `classNames.editing` に `[--dash-glow:<色>]` を渡す（Seller=橙、Smologi=`rgb(var(--accent))`）。`prefers-reduced-motion` では回さず静的な縁だけ（`@property` 非対応でも同じ）。`dash-jiggle` は互換のため残すが使わない
- 色は持たない。枠・ボタン・シートの見た目は `classNames` / `sheetClassName` / `candidateClassName` で呼び出し側が渡す
- `AddWidgetSheet` の候補は `disabled` / `badge` を持てる（Plus 未契約を「Plus」バッジ付きで選べなく出す等）
- グリッドの 1 段は約 102px（2 段 + gap = 220px）。S/M は 2 段、L は 4 段（約 456px）、W は既定 1 段（帯）。W を 220px の高さにしたいウィジェットは `WidgetDef.rows: 2`（`sizeClassFor(size, rows)` が class を返す）
- **空から始める（v0.7.1・追加のみ。既存の呼び出しは変わらない）**
  - `emptyLayoutFor(defs)` = 全 id を `on:false` にした配置。保存しても `normalizeItems` で既定に膨らまない（`[]` は既定に戻るので使わない）。`recommendedLayoutFor(defs)` = 今の `defaultOn`（= 「おすすめ」）。`hasShownItems(layout, hiddenIds)` = 権限で隠すものを除いて表示対象が 1 つでもあるか
  - `DashboardStarter`（サブパス）: 空のときに真ん中へ出す案内カード（「おすすめをまとめて入れる」「自分で選ぶ」＋おすすめ名のチップ）。色・枠は `className` / `iconClassName` / `primaryClassName` / `secondaryClassName` / `chipClassName` で渡す
  - `AddWidgetSheet` に **複数選択モード**: `multiple` + `onPickMany(ids)`。押すと選択が切り替わり（`aria-pressed`）、「追加する」でまとめて渡す。`disabled` の候補は選べない。候補に `recommended: true` で「おすすめ」タグ。フッターの背景は `footerClassName`（シートと同じ色を渡す）。`multiple` を付けなければ従来どおり 1 タップ追加
  - 呼び出し側の約束: 「未保存なら空」の判定は呼び出し側。読み込みが確定する前は骨組みを出し、取得に失敗したら案内のボタンを出さない（保存済みの配置をおすすめで上書きしないため）。案内を出す条件は「読み込み確定 && 編集中でない && 表示対象が 0」。「おすすめ」は保存 1 回、「自分で選ぶ」は編集モードに入って並べ、完了で保存
- 編集中に隠したいヘッダー右の操作には `data-widget-right` を付ける。ヘッダーには `data-widget-header`

---

## 商品ラベル（FBA 商品ラベル印刷。`product-label`）

倉庫（smologi）と Seller が同じ印刷設定・同じ PDF・同じダイアログを使うための共有部品。

- `@handy-jp/smologi-ui/product-label`: 純粋なコア（Code128・用紙定義・レイアウト・設定の正規化・`parseLabelDocMetadata` / `decideLabelMode` / `toPreviewItem`）。サーバ・ブラウザ両用
- `@handy-jp/smologi-ui/product-label/pdf`: サーバ専用の PDF 生成（`buildProductLabelPdf` / `buildFacesPdf` / `createTextMeasurer`）。フォントは `{regular, bold}` のパスで渡す。`@react-pdf/renderer` / `pdf-lib` / `fontkit` / `sharp` は optional peerDependencies（使うアプリが入れる）
- `@handy-jp/smologi-ui/product-label/ui`: クライアント UI（`ProductLabelPrintDialog` ほか）。アダプタ（`loadContext` / `createPdf` / `saveDefault` / `faces` / `printer`）でアプリ固有の API をつなぐ
- `@handy-jp/smologi-ui/product-label.css`: 用紙プレビュー用の `--label-*` 変数。アプリの layout で 1 回 import する
- Tailwind の `content` に `node_modules/@handy-jp/smologi-ui/dist/**/*.js` が含まれていること（他の部品と同じ）
- Next.js では `serverExternalPackages: ['@react-pdf/renderer', 'fontkit']` と、フォント・sharp の `outputFileTracingIncludes` をアプリ側で設定する

## 入っていないもの（アプリ側に残す）

| 部品 | 残す理由 |
| --- | --- |
| `AdminTopBar` / `CustomerTopBar` / `PortalTopBar` / `AmazonTopBar` | 通知ドロワー・ヘルプ・フィードバックを直に持つ。**中の並びは同じ**なので、各アプリでパッケージの部品を組み合わせて作る |
| `SidebarFooter`（のうち next-auth・契約ランチャー・通知バッジに触る部分） | next-auth のセッション、契約アプリランチャー、通知バッジに依存。開閉・peek は `useSidebarCollapsed` として v0.11.0 で入った |
| `use-notification-badge` / `use-workspace-switch` | お客様キャッシュ・権限・ルーティングに依存 |
| `CommandPalette` | 検索対象がアプリ固有（ページ一覧） |
| `RowContextMenu` | コピー項目の定義がアプリ固有 |
| `CompletionPulse` | ジョブ完了イベントの購読がアプリ固有 |
| `use-intent-prefetch` | 先読みは `renderLink` の第2引数（item）でアプリ側が付ける。`sidebar-peek` は v0.11.0 で入った |

---

## smologi との対応表

このパッケージの各ファイルは smologi の `main`（**1b2259b2** / 2026-09-23 第 3 バッチ反映後）から
取ったもの。「差分」列が **import のみ** のものは、`@/…` を相対パスに書き換えただけで
**中身は 1 文字も変えていない**（再同期するときは同じ書き換えをかけて diff を取れば分かる）。

| パッケージ | smologi | 差分 |
| --- | --- | --- |
| `lib/theme.ts` | `src/lib/theme.ts` | なし |
| `lib/flat-table.ts` | `src/components/layout/AdminFlatTable.ts` | なし（ファイル名のみ） |
| `lib/list-card.ts` | `src/components/ui/list-card.ts` | なし |
| `lib/list-page-size.ts` | `src/lib/list-page-size.ts` | なし |
| `lib/filter-controls.ts` | `src/lib/filter-controls.ts` | なし |
| `lib/top-tool-placement.ts` | `src/lib/top-tool-placement.ts` | なし |
| `lib/topbar-compaction.ts` | `src/lib/topbar-compaction.ts` | なし |
| `lib/settings-search-store.ts` | `src/lib/settings-search-store.ts` | なし |
| `lib/product-thumbnail-url.ts` | `src/lib/product-thumbnail-url.ts` | なし（`ProductThumb` の内部用。index からは出さない） |
| `components/app-chrome.tsx` | `src/components/layout/app-chrome.tsx` | なし |
| `components/AppMainTopVar.tsx` | `src/components/layout/AppMainTopVar.tsx` | なし |
| `components/AppContentLeftVar.tsx` | `src/components/layout/AppContentLeftVar.tsx` | なし |
| `components/TopToolCapsule.tsx` | `src/components/layout/TopToolCapsule.tsx` | import のみ |
| `components/ProcessSegment.tsx` | `src/components/layout/ProcessSegment.tsx` | import のみ |
| `components/FloatingGlassDock.tsx` | `src/components/layout/FloatingGlassDock.tsx` | import のみ |
| `components/useTopbarCompaction.ts` | `src/components/layout/useTopbarCompaction.ts` | import のみ |
| `components/useTopBarFit.ts` | `src/components/layout/useTopBarFit.ts` | import のみ |
| `components/StickySectionHeader.tsx` | `src/components/layout/StickySectionHeader.tsx` | なし |
| `components/SectionJumpNav.tsx` | `src/components/layout/SectionJumpNav.tsx` | import のみ |
| `components/section-jump-measure.ts` | `src/components/layout/section-jump-measure.ts` | import のみ |
| `components/useLastStuckSection.ts` | `src/components/layout/useLastStuckSection.ts` | なし |
| `components/GroupSelectCheckbox.tsx` | `src/components/layout/GroupSelectCheckbox.tsx` | なし |
| `components/BulkActionPill.tsx` | `src/components/layout/BulkActionPill.tsx` | なし |
| `components/ListFooter.tsx` | `src/components/ui/ListFooter.tsx` | import のみ |
| `components/Pagination.tsx` | `src/components/ui/Pagination.tsx` | import のみ |
| `components/SettingsSection.tsx` | `src/components/layout/SettingsSection.tsx` | import のみ |
| `components/SettingsRow.tsx` | `src/components/layout/SettingsRow.tsx` | なし |
| `components/FilterPopover.tsx` | `src/components/ui/FilterPopover.tsx` | import のみ |
| `components/SearchFilterBar.tsx` | `src/components/ui/SearchFilterBar.tsx` | import のみ |
| `components/SearchableSelect.tsx` | `src/components/ui/SearchableSelect.tsx` | なし |
| `components/Modal.tsx` | `src/components/ui/Modal.tsx` | なし |
| `components/ConfirmDialog.tsx` | `src/components/ui/ConfirmDialog.tsx` | import のみ |
| `components/LargeModal.tsx` | `src/components/layout/LargeModal.tsx` | import のみ |
| `components/Toast.tsx` | `src/components/ui/Toast.tsx` | import のみ |
| `components/Tooltip.tsx` | `src/components/ui/Tooltip.tsx` | なし |
| `components/CellPopover.tsx` | `src/components/ui/CellPopover.tsx` | なし |
| `components/GuideTour.tsx` | `src/components/ui/GuideTour.tsx` | なし |
| `components/ProductThumb.tsx` | `src/components/logistics/ProductThumb.tsx` | import のみ |
| `components/SummaryTile.tsx` | `src/components/ui/SummaryTile.tsx` | なし |
| `components/ErrorBanner.tsx` | `src/components/ui/ErrorBanner.tsx` | なし |
| `components/SortIndicator.tsx` | `src/components/ui/SortIndicator.tsx` | なし |
| `components/Skeleton.tsx` | `src/components/ui/Skeleton.tsx` | なし |
| `components/SidebarNewDot.tsx` | `src/components/layout/SidebarNewDot.tsx` | なし |
| `components/ThemeIcon.tsx` | `src/components/layout/ThemeIcon.tsx` | なし |
| `components/AppSwitcherIcon.tsx` | `src/components/layout/AppSwitcherIcon.tsx` | なし |
| `components/ColumnHeaderMenu.tsx` + `lib/column-header.ts` | `src/components/layout/ColumnHeaderMenu.tsx` | **拡張（v0.3.0）**: 既存 props は同名・同形のまま、`filters`（型付き 5 種）/ `sortUnavailableReason` / `sort.available` / `move` を追加。型と純関数は `lib/column-header.ts` へ分離 |
| `components/TopbarSearchDock.tsx` | `src/components/customer/TopbarSearchDock.tsx` | **props 化**: スロット ID 2 つの直接 import をやめ、`configureTopbarDockSlots()` で登録した ID を順に探す（`slotId` prop での直接指定は従来どおり） |
| `components/WorkspaceSwitch.tsx` | `src/components/layout/WorkspaceSwitch.tsx` | **props 化**: `WorkspaceKind` 型を `lib/workspace` から取る（遷移は従来どおり `onSwitch` prop） |
| `components/EmptyState.tsx` | （smologi では削除済み） | smologi は参照ゼロになったため 2026-09 に削除した。amazon-app には現役の複製（53 行）があるので、載せ替え先として同梱している |
| `styles/components.css` | `src/app/globals.css` L806-816 / L986-996 / L1037-1090 / L1608-2268 | 抜き出しのみ（各ブロックの先頭行がアンカー） |
| `styles/dark-compat-core.css` + `styles/dark-compat-fields.css`（→ `dist/styles/dark-compat.css` に連結） | `src/app/globals.css` L125-803 | 抜き出し＋色を `var(--dc-*, 元の値)` 化（v0.1.9）。入力欄の（4）を fields へ分離 |
| `lib/topbar-slots.ts` / `lib/workspace.ts` | （パッケージ専用） | 上の props 化の受け皿 |

### まだ入れていない（0.2.0 の候補）

`SidebarToggleDock`（器だけ）/ `RowContextMenu` / `CommandPalette` / `TopBarTabs` /
`Breadcrumb` / `admin-topbar-slot`。いずれも `next/link` `next/navigation` か
アプリ固有の定義を 1〜3 か所で参照しているので、props 化してから足す。
0.1.0 を smologi へ載せ替えて見た目が一致することを確かめてからにする。

---

## ★ 変更時の約束（2026-09〜）

- ここは色の唯一の出所。消費アプリ（smologi / amazon-app / B2B / ポータル）側の globals.css に
  `html.theme-dark .xxx{}` のような個別ダーク上書きを増やさない運用にしているので、ダーク色の不具合は
  まずアプリ側ではなくここ（`tokens/<app>.css` の `--dc-*` 変数、または `dark-compat.css`）を疑う
- 変数を増減・改名するときは `tokens/_contract.css`（このファイル冒頭のコメント）を必ず同期する。
  部品はここに書かれた変数名しか参照しない
- 新テーマ（新アプリ・新アクセント色）を追加するときは `tokens/` に 1 ファイル、
  `:root` と `html.theme-dark` の 2 ブロックを持つプリセットを足すだけ（上の「トークン」節の表に追記）
- `dashboard-kit` は dnd 依存の UI をサブパスに分けている。メイン index に UI（`@dnd-kit` を import するもの）を足さない。`@dnd-kit/core` は optional peer のまま保つ
- `dist/` を作り直してからタグを打つこと（「リリース」節の手順どおり）。忘れると古いコードが配られる

---

## 開発

```sh
npm install
npm test           # パレットの検証（全トークン・CSS/TS 対応・WCAG AA）
npm run build      # パレット検証 → esbuild/tsup（bundle なし）→ tsc で .d.ts → styles/ tokens/ をコピー
npm run typecheck
npm pack --dry-run # 同梱物の確認
```

`bundle: false`（1 ファイル → 1 ファイルの変換だけ）にしてあるのは

1. **`'use client'` をファイル先頭に残すため**。バンドルすると esbuild が先頭ディレクティブを
   落とし、Next の RSC 境界が壊れる（全部 Server Component 扱いになって `useState` で落ちる）。
   `npm run build` の最後にこれを自己点検している。
2. アプリ側の Tailwind が dist からクラス名を拾えるようにするため。
3. ツリーシェイクはアプリ側のバンドラに任せられるため（ESM のみ・`sideEffects` は CSS だけ）。

型（`.d.ts`）は tsup の `dts` ではなく `tsc --emitDeclarationOnly` で出す
（tsup の dts は rollup-plugin-dts でバンドルを伴い、1 の制約と噛み合わない）。

`node_modules` があれば tsup、無ければ esbuild を直接叩く（`scripts/build.mjs`）。
後者は npm が使えない環境でもビルドを通すための逃がし口で、
`SMOLOGI_UI_FALLBACK_MODULES`（既定 `../smologi/node_modules`）から esbuild と tsc を借りる。
どちらの経路でも出力は同じ（相対 import への `.js` 付与まで含めて後段で揃えている）。

**`dist/` と `tokens/` はコミットする**（git 参照で配るため。`.gitignore` に入れないこと）。
`package.json` に `prepare` / `prepack` は置いていない — 消費側（npm が git からクローンした先）で
ビルドを走らせないための意図的な選択で、
そのぶん「dist を作り直してからタグを打つ」のがリリース手順になる（上の「リリース」節）。
GitHub Actions のワークフロー（CI / publish）は `ci/workflows` ブランチに置いてあるだけで
`main` には入れていない（git 参照配布では publish が要らないため）。

Storybook は入れない。使用例はこの README に置き、見た目の確認は
各アプリのプレビューデプロイで行う。

### smologi から取り直すとき

1. smologi の `main` を最新にする
2. 上の対応表のとおりファイルをコピーし、`@/lib/x` → `../lib/x`、
   `@/components/(layout|ui|customer|logistics)/X` → `./X` に書き換える
   （`@/components/layout/AdminFlatTable` → `../lib/flat-table`、
   `@/components/ui/list-card` → `../lib/list-card`、
   `@/lib/workspace-switch-routes` → `../lib/workspace`）
3. `TopbarSearchDock` と `WorkspaceSwitch` の props 化を当て直す（上の表）
4. CSS は globals.css の同じアンカー行で切り直す（`styles/*.css` の先頭コメントに行番号がある）
5. `npm run build` が通り、対応表の「差分」が増えていないことを確かめる
