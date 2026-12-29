---
title: "LLM レビューと静的解析のハイブリッド検証パターン"
description: "決定論的なルールチェックと文脈理解を役割分担させ、品質検証を安定させる設計メモ。"
created: 2026-12-15
updated: 2026-12-28
stage: "seed"
tags: ["AI", "Security", "Architecture"]
draft: false
---

## Core Principle

コードレビューやセキュリティチェックに生成AI（LLM）を組み込む場合、すべてをプロンプト任せにすると「見落とし」「誤検知」「結果の揺れ」が避けられません。

A practical pattern is a **hybrid pipeline**: run deterministic static analysis first, feed structured findings into the LLM for contextual triage, and keep final approval with humans.

## Responsibility Matrix

| レイヤー | 得意な領域 | 苦手な領域 | 主な出力 |
| --- | --- | --- | --- |
| Static Analysis (Lint / SAST / Type Check) | 構文・型エラー、既知の危険パターン、網羅的走査 | ビジネスロジックや設計意図の妥当性判断 | 決定論的な JSON / SARIF 形式の警告一覧 |
| LLM Verification | 文脈を踏まえた優先度付け、修正案の説明、仕様との整合チェック | 再現性 100% の保証、大規模リポジトリの完全走査 | 影響度要約、修正パッチ案、レビューコメント |
| Human Reviewer | 業務要件のトレードオフ、例外承認、最終責任 | 大量の定型チェックの反復 | Merge / Reject の最終意思決定 |

## Minimal Pipeline Flow

1. **Deterministic Gate**: 型チェック・SAST・シークレットスキャンをCIで必ず実行し、明確な違反は即座に落とす。
2. **Structured Context Build**: 検出結果（ルールID、ファイルパス、行番号）と該当 diff だけを抽出し、不要なノイズを減らす。
3. **LLM Triage**: 誤検知の可能性・実際の影響範囲・修正方針を構造化フォーマットで返す。

### TypeScript Example (Finding Filter)

```ts
export interface StaticFinding {
  ruleId: string;
  severity: 'low' | 'medium' | 'high';
  file: string;
  line: number;
  message: string;
}

export function selectForLlmTriage(findings: StaticFinding[]): StaticFinding[] {
  return findings.filter((item) => item.severity !== 'low');
}
```

## Guardrails for Production Use

- **Least Privilege Context**: 機密情報や認証情報はマスキングし、レビュー対象差分のみを渡す。
- **Schema Validation**: LLM の出力は自由記述のまま後続処理に渡さず、JSON Schema 等で検証してから利用する。
- **Feedback Loop**: 誤検知として却下されたルールをチューニングし、静的解析側とプロンプト側の双方を継続的に改善する。

## Summary

静的解析は「抜け漏れを防ぐ土台」、LLM は「文脈を解釈して人の判断を助ける補助線」として役割を分離することで、運用負荷を抑えながら再現性の高い品質ゲートを維持できます。
