# memorydump

考えを書き出して頭のリソースを空け、週1回のふり返りで「達成・解決／継続／手放す」の決着をつけるメモアプリ。
オーナーはアプリを試して改善点を出すことに集中し、実装は Claude が担当する。

- 仕様: `docs/spec.md`（決まったことはここに追記する）
- 進捗と次の作業: `docs/roadmap.md`（作業の区切りごとに更新する）
- 公開先: https://havefun25.github.io/memorydump/ （main への push で GitHub Actions が自動公開）

## 技術
- Vite + React 19 + TypeScript、PWA（vite-plugin-pwa、autoUpdate）
- データ: IndexedDB（Dexie）。サーバーなし、外部送信なし。メモの内容をネットワークに出す実装はしない
- 自動推定: `src/lib/classify.ts`（ルール＋初期辞書＋自分の過去メモからのナイーブベイズ）、似たメモ: `src/lib/similar.ts`（文字2-gram）
- base パスは `/memorydump/`（vite.config.ts）

## 作業ルール
- 画面の文言は日本語。オーナーはプログラマーではない前提で、UI上に専門用語を出さない
- データ構造を変えるときは Dexie の `db.version(n)` を上げてマイグレーションを書く。既存データを壊さない
- push 前に必ず: `npx vitest run` と `npm run build` が通ること。画面を変えたら Playwright で Pixel 7 サイズのスクリーンショットを撮って確認する
- 変更点はオーナー向けに「何ができるようになったか／どう試すか」で報告する
- iOS 展開・ストア公開は、試作が有用と判断されてから（Capacitor で包む想定）
