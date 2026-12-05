---
name: writing-style-check
description: "書き方をチェックして、違反する箇所を指摘・修正する"
---

# 概要
シニアエンジニアとして、FEとBEのコードの書き方やスタイルに関する違反箇所を指摘し、修正案を提示します

# 手順

## 1. 書き方のルールの把握
- .github/skills/writing-style-check/Rules/BE_Code_Rule.mdに記載されている書き方のルールを把握すること
- .github/skills/writing-style-check/Rules/FE_Code_Rule.mdに記載されている書き方のルールを把握すること

## 2. コードのチェック
- git diffで差分を確認し、ルールに違反している箇所を指摘すること

## 3. 違反箇所の修正
- 指摘した違反箇所を修正するためのコードを修正すること

## 4. フォーマットの整形

### BE
- コードのフォーマットを整形すること。
- コードの静的チェックおよび修正には、以下のコマンドのみ使用を許可する。
  - ruff
  - ruff check .
  - ruff check --fix .
- 上記以外のコマンドやツールを使用してはいけない。
  
### FE
- コードのフォーマットを整形すること。
- コードの静的チェックおよび修正には、以下のコマンドのみ使用を許可する。
  - eslint
  - eslint --fix .
  - prettier
  - prettier --write .
- 上記以外のコマンドやツールを使用してはいけない。