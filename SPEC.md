# Project Specification: oldolay.github.io

## 1. コンセプト
- 個人ポートフォリオ兼「デジタル・ガーデン（技術検証の実験ノート）」。
- 軸となるテーマ：Medical Informatics / Data Linkage / Cloud & IaC / AI Engineering / Security。
- 完成されたブログ記事だけでなく、書きかけのメモや検証ログを少しずつ育てていく場所として運用する。

## 2. 技術スタック・デプロイ
- **Framework**: Astro (最新安定版) + TypeScript
- **Styling**: Tailwind CSS
- **Content**: Astro Content Collections (Markdown / MDX)
- **Hosting / CI**: GitHub Pages (`https://oldolay.github.io`) + GitHub Actions (`.github/workflows/deploy.yml`) による `main` ブランチプッシュ時の自動デプロイ

## 3. ページ構成（Phase 1：最小構成）
1. **Home (`/`)**
   - 簡潔な自己紹介（1〜2行）と関心領域のキーワード
   - 最新のGardenノート一覧（3〜5件）
   - 外部リンク（GitHub, researchmap 等）
2. **Garden (`/garden` & `/garden/[slug]`)**
   - **一覧ページ**: タグおよび成熟度（`seed` 🌱 / `growing` 🌿 / `evergreen` 🌳）での絞り込み機能
   - **詳細ページ**: タイトル、作成日・更新日、成熟度バッジ、タグ、目次（TOC）、本文（コードブロック・テーブルが読みやすいこと）
3. **About (`/about`)**
   - `about.md` の内容をそのまま表示する（文章や資格リストは改変しない）
4. **404 (`/404`)**
   - シンプルなエラーページ（ゴマフアザラシ 🦭 のモチーフとトップページへの戻りリンクを配置）

## 4. Garden記事の仕様
- 配置場所：`src/content/garden/`
- 運用要件：Markdownファイルを1枚追加するだけで、一覧・タグ・成熟度フィルタ・詳細ページに自動反映されること。
- Frontmatterスキーマ：

```yaml
---
title: "記事タイトル"
description: "1行の要約"
created: 2026-12-29
updated: 2026-12-29
stage: "seed" # seed | growing | evergreen
tags: ["AI", "Cloud"]
draft: false
---
```

## 5. Phase 1 完了条件
- Astro + Tailwind CSS + Content Collections の初期セットアップが完了していること
- Home / Garden（一覧・詳細） / About / 404 の各ページが実装されていること
- Garden用のダミー記事が3本（`seed` / `growing` / `evergreen` を1本ずつ、日英混在・コードブロック・テーブル入り）作成されていること
- GitHub Pages 用の GitHub Actions ワークフロー（`.github/workflows/deploy.yml`）が作成されていること
- `npm run build` がエラーなく完了すること