# books-trial 作品一覧 PWA

books-trial.tanabataworks.com/d/ に公開中のサウンド単行本（試作）の一覧PWA。URLを知っている人だけが開ける前提で、noindex を付けています。

## 運用ルール：採番時に登録とリンク生成を一緒に行う（2026-12-05 決定）

オーダー番号の採番と同時に、作品登録と公開リンクの確定まで行います。リンク先が空（未公開・404）でも構いません。

### 採番時（台帳確保と同時）
1. サウンド単行本の台帳（mmishina-art/sound-tankobon-orders）で番号を確保する。
2. 試作用トークンを生成する：既存と同じ32桁16進形式で、既存の全トークンと衝突しないこと。
3. 公開URLを確定する：`https://books-trial.tanabataworks.com/d/<token>/`
4. このリポジトリの `catalog.json` の `works` へスタブ行を追加して push する：
   - `orderNo`・`title`・`author` は確定値、`status` は `制作中`、`url` は上記の確定URL
   - `publishedDate` は `null`、`cover` は `null`、`coverSource` は `<確定URL>book/cover-art.webp`、`description` は暫定でよい
5. スタブ作品はアプリで「制作中・公開準備中」バッジ＋表紙プレースホルダで表示され、リンクは確定URLのまま付きます（遷移先がまだ空／404でもよい旨を明記）。

### 試作公開時
1. **新しいトークンを作らない。** 採番時に確定したトークンで R2 バケット `stb-trial` の `d/<token>/` へ公開する。
2. 表紙を作品サイトの `book/cover-art.webp` から取得し、`covers/<orderNo>.webp` に置く。
3. `catalog.json` の該当スタブ行へ表紙（`cover`）・公開日（`publishedDate`）・説明（`description`）・状態（`status`）を埋めて push する（GitHub Pages が自動で再公開する）。
4. 利用者がアプリで「更新」ボタンを押すと、同一オリジンの catalog.json をキャッシュ無効で再取得し、最新の一覧が反映される。

### 例外：この運用開始前に公開された作品
採番時登録が間に合わなかった作品は、台帳の公開URL（既存トークン）をそのまま使って通常行として追加します。台帳にURLが無い作品については、勝手に新しいトークンを作らず、まず報告してください。

テスト用ワークフローは作っていません（Actions は Pages デプロイ用途のみ）。
