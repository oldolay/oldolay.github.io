---
title: "GitHub Actions × Terraform の OIDC 連携パターン"
description: "静的アクセスキーを持たずにクラウド環境へ安全に IaC を適用する最小構成の整理。"
created: 2026-12-23
updated: 2026-12-26
stage: "seed"
tags: ["Cloud", "IaC", "Security"]
draft: false
---

## Why OIDC Federation?

CI/CD パイプラインからクラウド上のリソースを Terraform で管理する際、長期有効な静的アクセスキーを GitHub Secrets に保存する運用は、ローテーション漏れや漏えい時の影響範囲が大きくなりやすい課題があります。

Using **OpenID Connect (OIDC)** federation allows GitHub Actions to request short-lived credentials scoped tightly to a repository, branch, or environment.

## Static Keys vs OIDC

| 観点 | Static Access Keys | OIDC Federation |
| --- | --- | --- |
| 認証情報の寿命 | 長期（手動ローテーション必須） | 短期（ジョブ単位で自動失効） |
| Secrets 管理負荷 | 高い（複数環境でキーが増える） | 低い（Role ARN 等の識別子のみ） |
| 権限スコープ制御 | ユーザー単位になりがち | `sub` クレームでリポジトリ・環境単位に限定可能 |
| 監査ログの追跡性 | どのワークフロー実行か追いにくい | セッション名で実行元を特定しやすい |

## Terraform Configuration (Example)

信頼ポリシー側で `sub` クレームを厳格に絞り込むのがポイントです。ワイルドカード（`*`）の使いすぎに注意します。

```hcl
data "aws_iam_policy_document" "github_actions_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:example-org/example-repo:environment:production"]
    }
  }
}
```

## GitHub Actions Workflow Snippet

```yaml
permissions:
  id-token: write
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/terraform-plan-role
          aws-region: ap-northeast-1
      - run: terraform init
      - run: terraform plan -input=false
```

### Next Experiments

- `plan` 用（ReadOnly）と `apply` 用（Environment protection rule 付き）のロール分離テンプレート化。
- AWS 以外のクラウド（Microsoft Azure の Workload Identity Federation など）での差分整理。
