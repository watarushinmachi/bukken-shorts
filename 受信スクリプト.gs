/**
 * 物件ハンターズ ショート仕分け ─ 受信スクリプト
 *
 * スプレッドシートの [拡張機能] → [Apps Script] に貼り付けて、
 * [デプロイ] → [新しいデプロイ] → 種類「ウェブアプリ」
 *   実行するユーザー : 自分
 *   アクセスできるユーザー : 全員
 * で公開し、出てきた /exec のURLを新町に渡す。
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['送信日時', '作らない本数', '作らない番号', '補足', '本文']);
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(5, 520);
  }

  var d = JSON.parse(e.postData.contents);
  var excluded = d.excluded || [];
  var numbers = excluded.map(function (v) { return v.no; }).join(', ');

  sheet.appendRow([
    new Date(),
    excluded.length,
    numbers,
    d.note || '',
    d.text || ''
  ]);

  notify_(excluded, d.note || '');

  return ContentService.createTextOutput('ok');
}

/** 送信があったことをメールで知らせる。不要なら中身を消す。 */
function notify_(excluded, note) {
  var to = Session.getEffectiveUser().getEmail();
  if (!to) return;

  var body = excluded.length === 0
    ? '作らない動画：なし（全部OK）'
    : '作らない（' + excluded.length + '本）\n' +
      excluded.map(function (v) {
        return ('0' + v.no).slice(-2) + '. ' + v.title;
      }).join('\n');

  if (note) body += '\n\n補足\n' + note;
  body += '\n\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl();

  MailApp.sendEmail(to, '[物件ハンターズ] ショート仕分けの回答が届きました', body);
}
