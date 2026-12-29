# oldolay.github.io 🦭

個人ポートフォリオ兼「デジタル・ガーデン（技術検証の実験ノート）」のリポジトリです。  
公開URL: https://oldolay.github.io

## Tech Stack
- **Framework**: [Astro](https://astro.build/) + TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Content**: Astro Content Collections (Markdown / MDX)
- **Deploy**: GitHub Pages (GitHub Actions)

## Local Development

```bash
# 依存パッケージのインストール
npm install

# 開発サーバーの起動 (http://localhost:4321)
npm run dev

# 本番ビルド
npm run build

# ビルド結果のプレビュー
npm run preview
```

## How to Add a Garden Note

`src/content/garden/` 配下に Markdown ファイル（例: `my-note.md`）を追加し、先頭に以下の Frontmatter、その下に本文を記述します。

```markdown
---
title: "ノートのタイトル"
description: "1行の要約"
created: 2026-12-29
updated: 2026-12-29
stage: "seed" # seed (🌱) | growing (🌿) | evergreen (🌳)
tags: ["AI", "Cloud"]
draft: false
---

ここにMarkdownで本文を書きます。
```

`draft: true` にすると本番ビルドから除外されます。

## Deployment

`main` ブランチへプッシュすると、GitHub Actions（`.github/workflows/deploy.yml`）によって自動的にビルド・GitHub Pages へデプロイされます。

## Docs
- サイト仕様書: [SPEC.md](./SPEC.md)
- AIエージェント向け開発ルール: [AGENTS.md](./AGENTS.md)