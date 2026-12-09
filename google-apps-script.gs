/**
 * Google Apps Script cho Thiệp Cưới (Xác nhận tham dự, Lời chúc & Ký tên)
 * Hướng dẫn:
 * 1. Mở Google Sheet (ID: 1f7Qd_gTdS_xnwx3P9L7L0iGkJxJtkn7s72JpNAdGKcg) -> Tạo 3 sheet tên chính xác là:
 *    - Sheet 1: "Xác nhận"
 *    - Sheet 2: "Lời chúc"
 *    - Sheet 3: "Ký tên"
 * 2. Vào Tiện ích mở rộng (Extensions) -> Apps Script -> dán toàn bộ code này vào.
 * 3. Bấm Triển khai (Deploy) -> Quản lý các lần triển khai -> Chỉnh sửa -> Phiên bản mới -> Triển khai
 *    (hoặc Triển khai mới -> Ứng dụng web -> Thực thi: Tôi -> Truy cập: Bất kỳ ai).
 */

var SPREADSHEET_ID = '1f7Qd_gTdS_xnwx3P9L7L0iGkJxJtkn7s72JpNAdGKcg';

function getSpreadsheet() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var ss = getSpreadsheet();

    // 1. Sheet đầu: Xác nhận
    if (data.type === 'rsvp' || data.sheet === 'Xác nhận') {
      var sheetRsvp = ss.getSheetByName('Xác nhận') || ss.getSheets()[0];
      if (sheetRsvp.getLastRow() === 0) {
        sheetRsvp.appendRow(['Thời gian', 'Tên khách mời', 'Khách của ai', 'Tham dự', 'Số người']);
      }
      var guestOfText = data.guestOf === 'groom' ? 'Nhà trai' : (data.guestOf === 'bride' ? 'Nhà gái' : (data.guestOf || ''));
      var attendText = data.attendance === 'yes' ? 'Có tham dự' : (data.attendance === 'no' ? 'Không thể tham dự' : (data.attendance || ''));

      sheetRsvp.appendRow([
        data.timestamp || new Date().toLocaleString('vi-VN'),
        data.name || '',
        guestOfText,
        attendText,
        data.attendance === 'yes' ? (data.guestCount || 1) : 0
      ]);

      return jsonResponse({ status: 'ok', sheet: sheetRsvp.getName() });
    }

    // 2. Sheet 2: Lời chúc
    if (data.type === 'message' || data.sheet === 'Lời chúc') {
      var sheetMsg = ss.getSheetByName('Lời chúc') || ss.getSheets()[1] || ss.insertSheet('Lời chúc');
      if (sheetMsg.getLastRow() === 0) {
        sheetMsg.appendRow(['Thời gian', 'Tên người gửi', 'Hiển thị', 'Lời chúc']);
      }

      sheetMsg.appendRow([
        data.timestamp || new Date().toLocaleString('vi-VN'),
        data.name || '',
        data.visibility || 'all',
        data.message || ''
      ]);

      return jsonResponse({ status: 'ok', sheet: sheetMsg.getName() });
    }

    // 3. Sheet 3: Ký tên (id | user_card | pos_x | pos_y | image_path)
    if (data.sheet === 'Ký tên' || data.type === 'signature_save' || data.type === 'signature_update_pos' || data.type === 'signature_delete') {
      var sheetSig = ss.getSheetByName('Ký tên') || ss.getSheets()[2] || ss.insertSheet('Ký tên');
      if (sheetSig.getLastRow() === 0) {
        sheetSig.appendRow(['id', 'user_card', 'pos_x', 'pos_y', 'image_path']);
      }

      if (data.type === 'signature_save') {
        var newId = 'sig_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        sheetSig.appendRow([
          newId,
          data.user_card || '',
          data.pos_x != null ? Number(data.pos_x) : 5,
          data.pos_y != null ? Number(data.pos_y) : 5,
          data.image_path || ''
        ]);
        return jsonResponse({ success: true, status: 'ok', id: newId });
      }

      if (data.type === 'signature_update_pos') {
        var lastRow = sheetSig.getLastRow();
        if (lastRow > 1) {
          var ids = sheetSig.getRange(2, 1, lastRow - 1, 1).getValues();
          for (var i = 0; i < ids.length; i++) {
            if (String(ids[i][0]) === String(data.id)) {
              sheetSig.getRange(i + 2, 3, 1, 2).setValues([[Number(data.pos_x), Number(data.pos_y)]]);
              return jsonResponse({ success: true, status: 'ok' });
            }
          }
        }
        return jsonResponse({ success: false, error: 'Không tìm thấy chữ ký' });
      }

      if (data.type === 'signature_delete') {
        var lastRowDel = sheetSig.getLastRow();
        if (lastRowDel > 1) {
          var idsDel = sheetSig.getRange(2, 1, lastRowDel - 1, 1).getValues();
          for (var j = 0; j < idsDel.length; j++) {
            if (String(idsDel[j][0]) === String(data.id)) {
              sheetSig.deleteRow(j + 2);
              return jsonResponse({ success: true, status: 'ok' });
            }
          }
        }
        return jsonResponse({ success: false, error: 'Không tìm thấy chữ ký' });
      }
    }

    return jsonResponse({ status: 'error', error: 'Loại dữ liệu không hợp lệ' });
  } catch (err) {
    return jsonResponse({ success: false, status: 'error', error: err.message });
  }
}

function doGet(e) {
  try {
    var ss = getSpreadsheet();
    var sheetParam = e && e.parameter && e.parameter.sheet ? String(e.parameter.sheet) : '';

    // Đọc danh sách chữ ký từ Sheet 3: "Ký tên"
    if (sheetParam === 'Ký tên') {
      var sheetSig = ss.getSheetByName('Ký tên') || ss.getSheets()[2];
      if (!sheetSig || sheetSig.getLastRow() <= 1) {
        return jsonResponse({ status: 'ok', signatures: [] });
      }
      var userCardFilter = e.parameter.user_card ? String(e.parameter.user_card) : '';
      var sigRows = sheetSig.getRange(2, 1, sheetSig.getLastRow() - 1, 5).getValues();
      var signatures = sigRows
        .filter(function (r) {
          if (!r[0] || !r[4]) return false;
          if (userCardFilter && String(r[1]) !== userCardFilter) return false;
          return true;
        })
        .map(function (r) {
          return {
            id: String(r[0]),
            user_card: String(r[1] || ''),
            pos_x: Number(r[2] || 0),
            pos_y: Number(r[3] || 0),
            image_path: String(r[4] || '')
          };
        });
      return jsonResponse({ status: 'ok', signatures: signatures });
    }

    // Mặc định: đọc danh sách lời chúc từ Sheet 2: "Lời chúc"
    var sheetMsg = ss.getSheetByName('Lời chúc') || ss.getSheets()[1];
    if (!sheetMsg || sheetMsg.getLastRow() <= 1) {
      return jsonResponse({ status: 'ok', messages: [] });
    }

    var rows = sheetMsg.getRange(2, 1, sheetMsg.getLastRow() - 1, 4).getValues();
    var messages = rows
      .filter(function (r) { return r[1] || r[3]; })
      .map(function (r) {
        return {
          timestamp: r[0] ? String(r[0]) : '',
          name: String(r[1] || ''),
          visibility: String(r[2] || 'all'),
          message: String(r[3] || '')
        };
      });

    return jsonResponse({ status: 'ok', messages: messages });
  } catch (err) {
    return jsonResponse({ status: 'error', error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
