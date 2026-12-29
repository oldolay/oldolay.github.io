---
title: "HL7 FHIR を使った PHR・EHR データ連携メモ"
description: "Observation リソースを例にしたライフログ取り込み時のマッピングと確認ポイントのメモ。"
created: 2026-12-20
updated: 2026-12-22
stage: "seed"
tags: ["Medical Informatics", "HL7 FHIR", "Data Linkage"]
draft: false
---

## Overview

PHR（Personal Health Record）側で記録された日々のライフログを、EHR（Electronic Health Record）側の診療情報と相互運用できる形で連携するには、標準規格である **HL7 FHIR** のリソース設計を揃えておくことが重要になります。

This note is an early **seed** memo capturing minimal mapping considerations for `Observation` resources.

## Resource Mapping Sketch

連携元アプリから取得したJSONデータをそのまま保持するのではなく、まずは標準コード体系（LOINC / UCUM など）との対応関係を整理します。

| PHR 項目 | FHIR Resource | Code System / Element | 留意点 |
| --- | --- | --- | --- |
| 歩数 (Steps) | `Observation` | `code` (LOINC 等) / `valueQuantity` | 集計単位（日次・時間単位）を `effectivePeriod` で明示する |
| 血圧 (Blood Pressure) | `Observation` | `component` (収縮期・拡張期) | 測定条件（座位・時間帯）を必要に応じて拡張する |
| 体温 (Body Temperature) | `Observation` | `valueQuantity` (UCUM: `Cel`) | 単位コードの揺れ（`C` / `°C` / `Cel`）を正規化する |
| 患者識別子 | `Patient` | `identifier` | 施設間IDの突合ルールと同意範囲を別途管理する |

## Sample Observation JSON

```json
{
  "resourceType": "Observation",
  "status": "final",
  "category": [
    {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/observation-category",
          "code": "vital-signs",
          "display": "Vital Signs"
        }
      ]
    }
  ],
  "code": {
    "coding": [
      {
        "system": "http://loinc.org",
        "code": "8310-5",
        "display": "Body temperature"
      }
    ],
    "text": "Body temperature"
  },
  "subject": {
    "reference": "Patient/example-001"
  },
  "effectiveDateTime": "2026-12-20T08:30:00+09:00",
  "valueQuantity": {
    "value": 36.6,
    "unit": "C",
    "system": "http://unitsofmeasure.org",
    "code": "Cel"
  }
}
```

## Open Questions

- 欠損値や手動入力データと、ウェアラブル機器からの自動計測データをどの程度 `meta.tag` 等で区別するか。
- 同意管理（`Consent` リソース）の粒度と、再同期・取り消し時の整合性確保をどう設計するか。
