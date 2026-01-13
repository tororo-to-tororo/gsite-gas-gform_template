# 検定システム HTMLセットアップ手順

このドキュメントでは、Google Sitesに埋め込むHTMLファイルの設定方法を説明します。

## 📁 ファイル構成

```
googlesite-embed/
├── quiz-launcher.html   # 通常の検定用（SECRET_PAGE_MAPなし）
└── quiz-launcher2.html  # SECRET_PAGE_MAP対応検定用（G2など）
```

### ファイルの使い分け

- **quiz-launcher.html**: 不合格時にヒントページ不要な検定用（G1, G3, G4, G5, G6, G7）
- **quiz-launcher2.html**: 不合格時にヒントページが必要な検定用（G2）

---

## 🚀 セットアップ手順

### ステップ1: HTMLファイルを選択

検定の要件に応じて、どちらのHTMLファイルを使うか決めます:

- ヒントページ不要 → `quiz-launcher.html`
- ヒントページ必要 → `quiz-launcher2.html`

---

### ステップ2: KENTEI_CONFIGを編集

選択したHTMLファイルの `<script>` タグ内の設定セクションを編集します。

#### 基本設定項目

```javascript
const KENTEI_CONFIG = {
  'G1': {                          // ← 検定ID（変更可）
    displayName: '検定名',          // ← 検定の表示名（例: '🦍検定'）
    levels: {
      'Lv1': {                     // レベルID
        displayName: '初級',        // レベルの表示名
        gasApiUrl: 'https://script.google.com/macros/s/YOUR_GAS_DEPLOY_URL_LV1/exec',
        forms: [
          { url: 'https://docs.google.com/forms/d/e/YOUR_FORM_ID_1/viewform', entryId: 'YOUR_ENTRY_ID' },
          // ... 5つのフォーム
        ]
      },
      'Lv2': { /* 中級の設定 */ },
      'Lv3': { /* 上級の設定 */ }
    }
  }
};
```

---

### ステップ3: 各項目の詳細設定

#### 3-1. 検定ID と表示名

```javascript
'G1': {                    // 検定ID（内部で使用）
  displayName: '🦍検定',   // 画面に表示される検定名
```

- **検定ID**: GASのKENTEI_NAMEと一致させる（例: `G1`, `G2`）
- **displayName**: ユーザーに表示される名前（絵文字も使用可）

#### 3-2. レベル設定

```javascript
'Lv1': {
  displayName: '初級',     // レベルの表示名（ボタンに表示）
  gasApiUrl: '...',        // このレベルのGAS WebアプリURL
  forms: [ /* ... */ ]     // このレベルのGoogleフォーム（5個）
}
```

各レベル（Lv1, Lv2, Lv3）ごとに設定が必要です。

#### 3-3. GAS API URLの設定

GASプロジェクトをデプロイした際のURLを設定します:

```javascript
gasApiUrl: 'https://script.google.com/macros/s/AKfycbz.../exec'
```

**取得方法:**
1. GASエディタで「デプロイ」→「デプロイを管理」
2. 「ウェブアプリ」のURLをコピー
3. `gasApiUrl` に貼り付け

#### 3-4. Googleフォームの設定

各レベルに5つのフォームを設定します:

```javascript
forms: [
  {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform',
    entryId: '950292422'
  },
  // ... 残り4つ
]
```

**URLの取得方法:**
1. Googleフォームを開く
2. 右上の「送信」→「リンク」タブ
3. URLをコピーして `url` に貼り付け

**entryIdの取得方法:**
1. Googleフォームを開く
2. 「UUID（受験番号）」質問の「⋮」メニュー→「詳細設定」
3. URLの `entry.XXXXXXXX` の数字部分をコピー
4. `entryId` に貼り付け

---

### ステップ4: Google Sitesに埋め込み

1. **Google Sitesを開く**
2. **埋め込みを挿入**
   - 「挿入」→「埋め込み」→「URLで埋め込む」
3. **HTMLをアップロード**
   - 編集したHTMLファイルをGoogle Driveにアップロード
   - 「共有設定」で「リンクを知っている全員」に変更
   - プレビューURLを取得してSitesに埋め込み

**または:**

1. **HTMLを直接埋め込み**
   - Google Sitesの「埋め込み」→「埋め込みコード」
   - 編集したHTMLの全内容を貼り付け

---

## 📝 設定例

### 例1: 3レベル構成の検定（G1）

```javascript
const KENTEI_CONFIG = {
  'G1': {
    displayName: '🦍検定',
    levels: {
      'Lv1': {
        displayName: '初級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbzXXX.../exec',
        forms: [
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...1/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...2/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...3/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...4/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...5/viewform', entryId: '950292422' }
        ]
      },
      'Lv2': {
        displayName: '中級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbxYYY.../exec',
        forms: [ /* 5つのフォーム */ ]
      },
      'Lv3': {
        displayName: '上級',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbyZZZ.../exec',
        forms: [ /* 5つのフォーム */ ]
      }
    }
  }
};
```

### 例2: 1レベルのみの検定（G7）

```javascript
const KENTEI_CONFIG = {
  'G7': {
    displayName: '🎯検定',
    levels: {
      'Lv1': {
        displayName: '通常',
        gasApiUrl: 'https://script.google.com/macros/s/AKfycbzAAA.../exec',
        forms: [
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...1/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...2/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...3/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...4/viewform', entryId: '950292422' },
          { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc...5/viewform', entryId: '950292422' }
        ]
      }
    }
  }
};
```

---

## 🔍 トラブルシューティング

### フォームが読み込まれない
- `gasApiUrl` が正しいか確認
- GASがWebアプリとしてデプロイされているか確認
- GASの「アクセスできるユーザー」が「全員」になっているか確認

### 受験番号が自動入力されない
- `entryId` が正しいか確認
- フォームに「UUID」という名前の質問があるか確認

### 結果が表示されない
- GASのスプレッドシートIDが正しいか確認
- フォーム送信から15分以内にアクセスしているか確認

---

## ⚠️ 注意事項

- 検定IDとGASの `KENTEI_NAME` は必ず一致させてください
- レベルIDとGASの `LEVEL_NAME` は必ず一致させてください
- 各レベルには必ず5つのフォームを設定してください
- `entryId` は全フォームで必ず入れる「受験番号」のIDを使用します（UUIDフィールドのエントリーID）
    - フォームをコピーすることで同じID（番号）が振られるようなのでコピー推奨です
    - FormのIDや取得方法については別途まとめファイルを作る予定です

---

## 💡 KENTEI_CONFIGの構造

```javascript
KENTEI_CONFIG = {
  '検定ID': {
    displayName: '表示名',
    levels: {
      'レベルID': {
        displayName: 'レベル表示名',
        gasApiUrl: 'GAS WebアプリURL',
        forms: [
          { url: 'フォームURL', entryId: 'UUIDのエントリーID' },
          // ... 合計5個
        ]
      }
    }
  }
}
```

この設定から、以下が自動的に生成されます:
- タイトル表示
- レベルボタンの生成
- フォームのランダム選択
- 結果取得APIの呼び出し
