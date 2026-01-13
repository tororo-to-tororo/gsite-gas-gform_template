# 検定システム GAS ライブラリセットアップ手順

このドキュメントでは、共通ライブラリを使って19個のGASプロジェクトを効率的に管理する方法を説明します。

## 📁 ファイル構成

```
gas/
├── common.gs              # 共通ライブラリ（1つのGASプロジェクトとして作成）
├── code-template.gs       # テンプレート1: SECRET_PAGE_MAP なし（G1, G3〜G7用）
└── code-template2.gs      # テンプレート2: SECRET_PAGE_MAP あり（G2用）

```

### テンプレートの使い分け

- **code-template.gs**: `SECRET_PAGE_MAP` が不要な検定用（G1, G3, G4, G5, G6, G7）
- **code-template2.gs**: `SECRET_PAGE_MAP` が必要な検定用（G2）

## 🚀 セットアップ手順

### ステップ1: 共通ライブラリプロジェクトを作成

1. **新しいGASプロジェクトを作成**
   - Google Drive で「新規」→「その他」→「Google Apps Script」
   - プロジェクト名: `KenteiCommonLib`（検定共通ライブラリ）

2. **common.gs の内容をコピー**
   - `gas/common.gs` の全内容をコピー
   - GASエディタの `コード.gs` に貼り付け

3. **スクリプトIDをコピー**
   - GASエディタで「プロジェクトの設定」（歯車アイコン）をクリック
   - 「スクリプトID」をコピーして保存しておく
   - 例: `1A2B3C4D5E6F7G8H9I0J1K2L3M4N5O6P7Q8R9S0T1U2V3W4X5Y6Z`

`1OFgxA9Qjw18LEXebAGID-bAcCImTDcRxwbewgeB5Oz6XxMEEIo_6yzvp`


4. **デプロイ不要**
   - このライブラリプロジェクト自体はデプロイしません
   - 他のGASプロジェクトから参照するだけです

---

### ステップ2: 各レベルのGASプロジェクトを作成

各検定レベル（G1_Lv1, G1_Lv2, ... G6_Lv3, G7）ごとに以下を実施します。

#### 2-1. 新しいGASプロジェクトを作成

1. Google Drive で「新規」→「その他」→「Google Apps Script」
2. プロジェクト名を設定（例: `G1_Lv1_ResultAPI`）

#### 2-2. ライブラリを追加

1. GASエディタで「ライブラリ」の「+」ボタンをクリック
2. ステップ1でコピーした**スクリプトID**を貼り付け
3. 「検索」をクリック
4. バージョン: 最新（Head）を選択
5. **識別子**: `KenteiCommonLib` に変更
6. 「追加」をクリック

#### 2-3. コードをコピーして設定

**どちらのテンプレートを使うか決める:**
- SECRET_PAGE_MAP が**不要** → `gas/code-template.gs` を使用
- SECRET_PAGE_MAP が**必要** → `gas/code-template2.gs` を使用

1. 選択したテンプレートの全内容をコピー
2. GASエディタの `コード.gs` に貼り付け
3. **設定セクションを編集**:

**code-template.gs を使用する場合:**
```javascript
const KENTEI_NAME = 'G1';        // ← 検定名を変更
const LEVEL_NAME = 'Lv1';        // ← レベル名を変更
const SPREADSHEET_ID = '1vg9qak...';  // ← このレベルのスプレッドシートIDに変更
const CERTIFICATE_IMAGE_FILE_ID = '1nX9miw...';  // ← このレベルの合格証画像IDに変更
const SECRET_PAGE_MAP = null;  // SECRET_PAGE_MAP は不要
```

**code-template2.gs を使用する場合:**
```javascript
const KENTEI_NAME = 'G2';        // ← 検定名を変更
const LEVEL_NAME = 'Lv1';        // ← レベル名を変更
const SPREADSHEET_ID = '1-lNCOI...';  // ← このレベルのスプレッドシートIDに変更
const CERTIFICATE_IMAGE_FILE_ID = '106xSSM...';  // ← このレベルの合格証画像IDに変更

// SECRET_PAGE_MAP の各URLを編集
const SECRET_PAGE_MAP = {
  'フォームの回答 1': 'https://sites.google.com/view/example/G2/G2_Lv1_1',  // ← URLを変更
  'フォームの回答 2': 'https://sites.google.com/view/example/G2/G2_Lv1_2',  // ← URLを変更
  'フォームの回答 3': 'https://sites.google.com/view/example/G2/G2_Lv1_3',  // ← URLを変更
  'フォームの回答 4': 'https://sites.google.com/view/example/G2/G2_Lv1_4',  // ← URLを変更
  'フォームの回答 5': 'https://sites.google.com/view/example/G2/G2_Lv1_5'   // ← URLを変更
};
```

#### 2-4. Webアプリとしてデプロイ

1. 「デプロイ」→「新しいデプロイ」をクリック
2. 「種類の選択」で「ウェブアプリ」を選択
3. 設定:
   - 説明: 任意（例: `G1 Lv1 結果API`）
   - 次のユーザーとして実行: **自分**
   - アクセスできるユーザー: **全員**
4. 「デプロイ」をクリック
5. **ウェブアプリのURL**をコピーして保存

#### 2-5. 権限の承認（初回のみ）

1. デプロイ後、テストアクセスでエラーが出る場合:
   - GASエディタで `authTest` 関数のコメントを外す
   - 関数を実行して権限を承認
   - 承認後、再度コメント化してOK

---

### ステップ3: HTMLファイルのGAS_API_URLを更新

各レベルのデプロイURLを、対応するHTMLファイルの `KENTEI_CONFIG` に設定します。

例（quiz-launcher.html の場合）:

```javascript
const KENTEI_CONFIG = {
  'G1': {
    displayName: '🦍検定',
    levels: {
      'Lv1': {
        displayName: '初級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbz.../exec',  // ← G1_Lv1のデプロイURL
        forms: [ /* ... */ ]
      },
      'Lv2': {
        displayName: '中級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbw.../exec',  // ← G1_Lv2のデプロイURL
        forms: [ /* ... */ ]
      },
      'Lv3': {
        displayName: '上級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycby.../exec',  // ← G1_Lv3のデプロイURL
        forms: [ /* ... */ ]
      }
    }
  }
};
```

---

## 🔄 共通ライブラリを更新する場合

1. **common.gs を編集**
   - `KenteiCommonLib` プロジェクトで `common.gs` を修正
   - 保存

2. **各レベルのGASでライブラリを更新**
   - 各レベルのGASエディタを開く
   - 「ライブラリ」セクションで `KenteiCommonLib` の横の更新アイコンをクリック
   - バージョンを最新に変更
   - 保存

3. **再デプロイは不要**
   - ライブラリの更新は、次回実行時に自動反映されます

---

## 📋 チェックリスト

### 共通ライブラリ作成
- [ ] `KenteiCommonLib` プロジェクトを作成
- [ ] `common.gs` の内容をコピー
- [ ] スクリプトIDをコピーして保存

### 各レベルのGAS作成（19個分）
- [ ] G1_Lv1 〜 G1_Lv3（3個）
- [ ] G2_Lv1 〜 G2_Lv3（3個）
- [ ] G3_Lv1 〜 G3_Lv3（3個）
- [ ] G4_Lv1 〜 G4_Lv3（3個）
- [ ] G5_Lv1 〜 G5_Lv3（3個）
- [ ] G6_Lv1 〜 G6_Lv3（3個）
- [ ] G7（1個）

各GASで:
- [ ] ライブラリを追加（識別子: `KenteiCommonLib`）
- [ ] `code-template.gs` をコピー
- [ ] 設定を編集（KENTEI_NAME, LEVEL_NAME, SPREADSHEET_ID, CERTIFICATE_IMAGE_FILE_ID）
- [ ] Webアプリとしてデプロイ
- [ ] デプロイURLをHTMLファイルに設定

---

## 💡 メリット

1. **1回の修正で全体に反映**: 共通ロジックを修正したら、各GASでライブラリを更新するだけ
2. **設定のみ管理**: 各レベルのGASは設定値だけを持つシンプルな構造
3. **バグ修正が簡単**: エスケープ処理やエラーハンドリングの修正が1箇所で完結
4. **メンテナンス性向上**: 19個のGASを個別に修正する必要がない

---

## ⚠️ 注意事項

- ライブラリの識別子は必ず `KenteiCommonLib` にしてください
- 各レベルのGASの `doGet` 関数は、ライブラリの `doGet` を呼び出すだけです
- SECRET_PAGE_MAP は不要なら `null` のままでOKです
- 共通ライブラリを更新したら、必ず各GASでライブラリのバージョンを更新してください
