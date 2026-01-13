/**
 * @OnlyCurrentDoc false
 */

// ============================================
// 設定: このセクションのみ変更してください
// ============================================

// このGASが担当するレベルの設定
const KENTEI_NAME = 'G1';        // 検定名（例: G1, G2, G3...）
const LEVEL_NAME = 'Lv1';        // レベル名（Lv1, Lv2, Lv3のいずれか）

// スプレッドシートID（このレベル用の1つのスプレッドシート、5フォームの回答シートを含む）
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

// 合格証画像のGoogle Drive File ID
const CERTIFICATE_IMAGE_FILE_ID = 'YOUR_IMAGE_FILE_ID_HERE';

// 不合格時の秘密ページURL設定（シート名で分岐）
// ※不要な場合はnullまたは空のオブジェクト {} にしてください
const SECRET_PAGE_MAP = null;

// SECRET_PAGE_MAP を使用する場合の例:
// const SECRET_PAGE_MAP = {
//   'フォームの回答 1': 'https://sites.google.com/view/example/hint1',
//   'フォームの回答 2': 'https://sites.google.com/view/example/hint2',
//   'フォームの回答 3': 'https://sites.google.com/view/example/hint3',
//   'フォームの回答 4': 'https://sites.google.com/view/example/hint4',
//   'フォームの回答 5': 'https://sites.google.com/view/example/hint5'
// };

// ============================================
// 以下は変更不要（ライブラリを呼び出すだけ）
// ============================================

/**
 * Webアプリケーションのエントリーポイント
 * ライブラリ "KenteiCommonLib" を使用
 */
function doGet(e) {
  // 設定オブジェクトを作成
  const config = {
    KENTEI_NAME: KENTEI_NAME,
    LEVEL_NAME: LEVEL_NAME,
    SPREADSHEET_ID: SPREADSHEET_ID,
    CERTIFICATE_IMAGE_FILE_ID: CERTIFICATE_IMAGE_FILE_ID,
    SECRET_PAGE_MAP: SECRET_PAGE_MAP
  };

  // ライブラリの関数を呼び出す
  return KenteiCommonLib.doGet(e, config);
}

/**
 * 権限取得用テスト関数（初回のみ実行）
 * デプロイ後、権限エラーが出る場合はこの関数を実行してください
 */
function authTest() {
  const config = {
    SPREADSHEET_ID: SPREADSHEET_ID,
    CERTIFICATE_IMAGE_FILE_ID: CERTIFICATE_IMAGE_FILE_ID
  };
  return KenteiCommonLib.testPermissions(config);
}
