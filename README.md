# books-trial 作品一覧 PWA

books-trial.tanabataworks.com/d/ に公開中のサウンド単行本（試作）の一覧PWA。URLを知っている人だけが開ける前提で、noindex を付けています。

## 新規作品の反映手順
1. 新しい作品を books-trial に公開する。
2. このリポジトリの `catalog.json` の `works` 配列へ、その作品の行（orderNo・title・author・status・publishedDate・description・url・cover・coverSource）を追加する。
3. 表紙を `covers/<orderNo>.webp` に置く（元は作品ページの `book/cover-art.webp`）。
4. main へ push する（GitHub Pages が自動で再公開する）。
5. 利用者がアプリで「更新」ボタンを押すと、同一オリジンの catalog.json をキャッシュ無効で再取得し、新しい作品が一覧へ反映される。

テスト用ワークフローは作っていません（Actions は Pages デプロイ用途のみ）。
