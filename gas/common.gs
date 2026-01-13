/**
 * ============================================
 * 検定システム共通ライブラリ
 * ============================================
 *
 * このファイルは共通ライブラリとして使用されます。
 * 各検定レベルのGASプロジェクトからライブラリとして参照してください。
 *
 * 使い方:
 * 1. このファイルを新しいGASプロジェクトとして作成
 * 2. プロジェクト設定からスクリプトIDをコピー
 * 3. 各レベルのGASプロジェクトでライブラリとして追加
 * 4. 識別子を "KenteiCommonLib" に設定
 */

/**
 * 文字列をHTMLエスケープする
 * @param {string} str - エスケープする文字列
 * @return {string} エスケープされた文字列
 */
function escapeHtml(str) {
  if (str === null || str === undefined) {
    return '';
  }
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Webアプリケーションのエントリーポイント
 * @param {Object} e - イベントオブジェクト
 * @param {Object} config - 設定オブジェクト
 * @return {ContentService.TextOutput} JSON形式のレスポンス
 */
function doGet(e, config) {
  const params = e.parameter;
  const action = params.action || '';
  const examNumber = params.examNumber || '';
  const sheetIndex = params.sheetIndex || '';

  // CORS対応のヘッダーを設定
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  if (action === 'getResult') {
    if (!examNumber) {
      const errorResponse = {
        error: '受験番号が指定されていません'
      };
      return output.setContent(JSON.stringify(errorResponse));
    }

    const result = getResultByExamNumber(examNumber, sheetIndex, config);
    return output.setContent(JSON.stringify(result));
  }

  // actionが不正な場合
  const errorResponse = {
    error: 'アクションが指定されていません。?action=getResult&examNumber=XXXXXX の形式でアクセスしてください。'
  };
  return output.setContent(JSON.stringify(errorResponse));
}

/**
 * 受験番号で検索して結果を取得
 * @param {string} examNumber - 6桁の受験番号
 * @param {string} sheetIndex - シートインデックス（オプション）
 * @param {Object} config - 設定オブジェクト
 * @return {Object} JSON形式の結果
 */
function getResultByExamNumber(examNumber, sheetIndex, config) {
  // 現在時刻を基準に検索範囲を設定（前後15分）
  const now = new Date();
  const searchStartTime = new Date(now.getTime() - 15 * 60 * 1000); // 15分前
  const searchEndTime = new Date(now.getTime() + 15 * 60 * 1000);   // 15分後

  try {
    const ss = SpreadsheetApp.openById(config.SPREADSHEET_ID);
    const sheets = ss.getSheets(); // スプレッドシート内の全シート

    // シート検索範囲を決定
    const startIndex = sheetIndex !== '' ? parseInt(sheetIndex) : 0;
    const endIndex = sheetIndex !== '' ? parseInt(sheetIndex) + 1 : sheets.length;

    // 指定範囲のシートを検索
    for (let i = startIndex; i < endIndex; i++) {
      const sheet = sheets[i];
      const sheetName = sheet.getName();

      const data = sheet.getDataRange().getValues();

      if (data.length < 2) {
        continue; // ヘッダーのみ、データなし
      }

      // ヘッダー行から「タイムスタンプ」「UUID」(受験番号)「スコア」の列インデックスを取得
      const headers = data[0];
      let timestampColumnIndex = 0; // Googleフォームは常にA列（0列目）がタイムスタンプ
      let examNumberColumnIndex = -1;
      let scoreColumnIndex = -1;

      for (let j = 0; j < headers.length; j++) {
        const header = String(headers[j]).trim();
        if (header === 'UUID' || header === 'セッションID' || header === '受験番号' || header.includes('UUID')) {
          examNumberColumnIndex = j;
        }
        if (header === 'スコア' || header === 'Score' || header.includes('スコア')) {
          scoreColumnIndex = j;
        }
      }

      if (examNumberColumnIndex === -1 || scoreColumnIndex === -1) {
        continue; // 受験番号またはスコア列が見つからない
      }

      // データ行を検索
      for (let rowIndex = 1; rowIndex < data.length; rowIndex++) {
        const row = data[rowIndex];

        // タイムスタンプフィルタリング（現在時刻の前後15分）
        const rowTimestamp = new Date(row[timestampColumnIndex]);

        if (rowTimestamp < searchStartTime || rowTimestamp > searchEndTime) {
          continue; // 時間範囲外の行はスキップ
        }

        const rowExamNumber = String(row[examNumberColumnIndex]).trim();

        if (rowExamNumber === examNumber) {
          // 受験番号一致！
          const score = Number(row[scoreColumnIndex]);
          const PERFECT_SCORE = 100;

          // JSON形式で結果を返す
          if (score === PERFECT_SCORE) {
            // 合格証画像をBase64エンコードして取得
            const certificateImageBase64 = getCertificateImageBase64(config.CERTIFICATE_IMAGE_FILE_ID);

            return {
              pass: true,
              kentei: escapeHtml(config.KENTEI_NAME),
              level: escapeHtml(config.LEVEL_NAME),
              score: score,
              sheetName: escapeHtml(sheetName),
              sheetIndex: i,
              certificateImageBase64: certificateImageBase64
            };
          } else {
            // 不合格の場合、シート名に応じた秘密ページURLを追加
            const secretPageUrl = config.SECRET_PAGE_MAP ? config.SECRET_PAGE_MAP[sheetName] : null;

            return {
              pass: false,
              kentei: escapeHtml(config.KENTEI_NAME),
              level: escapeHtml(config.LEVEL_NAME),
              score: score,
              sheetName: escapeHtml(sheetName),
              sheetIndex: i,
              secretPageUrl: secretPageUrl
            };
          }
        }
      }
    }
  } catch (error) {
    Logger.log('エラー発生: ' + error.toString());
    return {
      error: 'スプレッドシートの読み込みに失敗しました。'
    };
  }

  // すべて検索しても受験番号が見つからなかった
  return {
    error: '回答データが見つかりませんでした。受験番号を確認してから、再度お試しください。'
  };
}

/**
 * Google Driveから画像を取得してBase64エンコード
 * @param {string} fileId - Google DriveのファイルID
 * @return {string} Base64エンコードされた画像データ (data:image/...形式)
 */
function getCertificateImageBase64(fileId) {
  try {
    if (!fileId || fileId === 'YOUR_FILE_ID_HERE') {
      return null;
    }

    // Google DriveのファイルIDから画像を取得
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const base64 = Utilities.base64Encode(blob.getBytes());
    const mimeType = blob.getContentType();

    // data URI形式で返す
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    Logger.log('画像取得エラー: ' + error.toString());
    return null;
  }
}

/**
 * 権限テスト用関数
 * 各GASプロジェクトから初回実行して、SpreadsheetとDriveの権限を取得する
 * @param {Object} config - 設定オブジェクト（SPREADSHEET_ID, CERTIFICATE_IMAGE_FILE_IDを含む）
 */
function testPermissions(config) {
  try {
    Logger.log('=== 権限テスト開始 ===');

    // スプレッドシートへのアクセステスト
    Logger.log('スプレッドシートID: ' + config.SPREADSHEET_ID);
    const ss = SpreadsheetApp.openById(config.SPREADSHEET_ID);
    Logger.log('スプレッドシート名: ' + ss.getName());
    Logger.log('スプレッドシートアクセス: OK');

    // Google Drive画像ファイルへのアクセステスト
    if (config.CERTIFICATE_IMAGE_FILE_ID && config.CERTIFICATE_IMAGE_FILE_ID !== 'YOUR_FILE_ID_HERE') {
      Logger.log('画像ファイルID: ' + config.CERTIFICATE_IMAGE_FILE_ID);
      const file = DriveApp.getFileById(config.CERTIFICATE_IMAGE_FILE_ID);
      Logger.log('画像ファイル名: ' + file.getName());
      Logger.log('画像ファイルアクセス: OK');
    } else {
      Logger.log('画像ファイルID未設定のためスキップ');
    }

    Logger.log('=== 権限テスト完了: すべてのアクセス権限が正常に取得されました ===');
    return true;
  } catch (error) {
    Logger.log('=== 権限テストエラー ===');
    Logger.log('エラー内容: ' + error.toString());
    throw error;
  }
}
