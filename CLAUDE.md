# @handy-jp/smologi-ui（共通 UI パッケージ）

## 何か
スモロジ系列アプリで共有する UI 部品とデザイントークン（React 19 / Next 16 前提）。純 UI だけで、通知・権限・セッションは入れない。
git 参照で配る（npm レジストリには出さない）。詳細は README.md。現行バージョンは package.json（0.3.0）。

## 使っているアプリ（各 package.json の依存、2026-10-03 時点）
- smologi `#v0.2.0` / smologi-mobile `#v0.2.0` / amazon-app `#v0.3.0` / smologi-b2b `#v0.1.7`。
- handy-internal-app は依存に入っていない（README は消費側に挙げているが未導入）。

## トークン
- ソースは `src/tokens/`（ビルドで `tokens/` へコピー。編集は src 側）。
- `_contract.css`: 部品が読む CSS 変数 13 個の一覧と意味。増減・改名したら必ず同期する。
- `{logistic,seller,portal,research,b2b}.css`: アプリ別プリセット（`:root` と `html.theme-dark` の 2 ブロック）。
- `palette.css`: 画面用の意味名パレット（22 + 識別色 24、7 テーマ）。`palette-compat.css` で 13 変数を新トークンから引ける。
- ダーク色の不具合はアプリ側でなくここ（`--dc-*` / `dark-compat.css`）を直す。アプリに `html.theme-dark .xxx{}` を足させない。

## リリース手順（dist をコミットしてからタグ）
1. `npm version patch --no-git-tag-version`（minor / major も可）
2. `npm run build`（palette 検証が先に走る）→ `dist/` と `tokens/` ごと commit
3. `git tag vX.Y.Z` → `git push origin main` と `git push origin vX.Y.Z`
4. 各アプリで package.json の `#v…` を新タグに書き換えて `npm i`、`package-lock.json` ごと commit。ブランチ名（`#main`）では固定しない。
- dist が古いままタグを打つと古いコードが配られる（消費側ではビルドしない）。

## 新テーマの追加手順
- 画面用（意味名パレット）: `src/tokens/palette.css` に `html.theme-<key>{…}` を 1 ブロック（意味名 22 + cat 24 を全部）→ `src/lib/palette.ts` の `PALETTE_THEMES` に 1 行 → `npm test`（コントラスト・対応検証）。
- 新アプリ・新アクセント色（13 変数）: `src/tokens/<app>.css` を 1 ファイル足し、`:root` と `html.theme-dark` を書き、README の表と package.json の exports に追記。
