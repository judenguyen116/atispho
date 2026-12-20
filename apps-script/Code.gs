/**
 * ATISPHO - NHẬN ĐẶT BÀN: trang web -> Google Sheet -> Zalo
 *
 * Dán file này vào Apps Script của Google Sheet (Tiện ích mở rộng > Apps Script).
 * Thứ tự chạy: caiDat -> (nhắn tin cho bot) -> layChatId -> thuGuiZalo -> Triển khai.
 *
 * KHÔNG dán token vào file này. Token để ở Cài đặt dự án > Thuộc tính tập lệnh:
 *   ZALO_BOT_TOKEN   token do Zalo Bot Manager gửi
 *   ZALO_CHAT_ID     mã cuộc trò chuyện nhận đơn; nhiều mã thì cách nhau bằng dấu phẩy
 */
var MUI_GIO = 'Asia/Ho_Chi_Minh';
var TAB_DON = 'Đơn đặt bàn', TAB_MENU = 'Menu', TAB_CAI_DAT = 'Cài đặt';
var COT = ['Mã đơn', 'Lúc gửi', 'Tên khách', 'Số điện thoại', 'Ngày đến', 'Giờ đến', 'Số khách',
  'Món chọn trước', 'Tạm tính', 'Ghi chú', 'Nguồn', 'Trạng thái', 'Zalo', 'Mã hệ thống'];
var C_LUC = 2, C_ZALO = 13, C_ID = 14;

/* Menu nạp sẵn lúc chạy caiDat. Sau đó chỉ sửa trong tab Menu của Sheet.
   Ảnh: tên file trong thư mục img của trang web, hoặc link https đầy đủ. */
var MENU_DAU = [
  ["Phở sườn", "Tô đặc biệt", "Special bowl", 109000, "dac-biet.webp"],
  ["Phở sườn", "Phở sườn bò", "Beef rib", 79000, "suon-bo.webp"],
  ["Phở sườn", "Phở sườn tái", "Rib, rare beef", 89000, "suon-tai.webp"],
  ["Phở sườn", "Phở sườn nạm", "Rib, flank", 89000, "suon-nam.webp"],
  ["Phở sườn", "Phở sườn gân", "Rib, tendon", 89000, "suon-gan.webp"],
  ["Phở sườn", "Phở sườn tái nạm", "Rib, rare beef, flank", 99000, "suon-tai-nam.webp"],
  ["Phở sườn", "Phở sườn tái gân", "Rib, rare beef, tendon", 99000, "suon-tai-gan.webp"],
  ["Phở sườn", "Phở sườn nạm gân", "Rib, flank, tendon", 99000, "suon-nam-gan.webp"],
  ["Phở bò", "Phở bò tái", "Rare beef", 49000, "bo-tai.webp"],
  ["Phở bò", "Phở bò nạm", "Flank", 49000, "bo-nam.webp"],
  ["Phở bò", "Phở bò gân", "Tendon", 49000, "bo-gan.webp"],
  ["Phở bò", "Phở bò tái nạm", "Rare beef, flank", 59000, "bo-tai-nam.webp"],
  ["Phở bò", "Phở bò tái gân", "Rare beef, tendon", 59000, "bo-tai-gan.webp"],
  ["Phở bò", "Phở bò nạm gân", "Flank, tendon", 59000, "bo-nam-gan.webp"],
  ["Phở bò", "Phở tái nạm gân", "Rare beef, flank, tendon", 69000, "tai-nam-gan.webp"],
  ["Món thêm", "Sườn thêm", "Extra rib", 59000, ""],
  ["Món thêm", "Chén trứng thêm", "Extra egg bowl", 10000, ""],
  ["Món thêm", "Topping khác thêm", "Other extra topping", 19000, ""],
  ["Cà phê", "Cà phê đen", "Black coffee", 25000, ""],
  ["Cà phê", "Cà phê sữa", "Coffee with condensed milk", 29000, ""],
  ["Cà phê", "Bạc xỉu", "Milky white coffee", 30000, ""],
  ["Cà phê", "Cà phê sữa tươi", "Coffee with fresh milk", 30000, ""],
  ["Cà phê", "Cà phê kem muối", "Salted cream coffee (best seller)", 35000, ""],
  ["Nước ép", "Nước ép dưa hấu", "Watermelon juice", 29000, ""],
  ["Nước ép", "Nước ép thơm", "Pineapple juice", 29000, ""],
  ["Nước ép", "Nước ép chanh dây", "Passion fruit juice", 29000, ""],
  ["Nước ép", "Nước ép cam", "Orange juice", 29000, ""],
  ["Trà", "Trà atiso đỏ", "Red artichoke (hibiscus) tea", 29000, ""],
  ["Trà", "Trà sữa Thái xanh", "Thai green milk tea", 29000, ""],
  ["Trà", "Trà sữa Thái đỏ", "Thai red milk tea", 29000, ""],
  ["Trà", "Trà tắc", "Kumquat tea", 29000, ""],
  ["Trà", "Trà tắc Thái xanh", "Thai green kumquat tea", 29000, ""],
  ["Trà", "Trà đào", "Peach tea", 29000, ""],
  ["Trà", "Trà vải", "Lychee tea", 29000, ""],
  ["Nước ngọt", "Coca", "Coke", 20000, ""],
  ["Nước ngọt", "Sprite", "Sprite", 20000, ""],
  ["Nước ngọt", "Bò húc", "Red Bull", 20000, ""],
  ["Nước ngọt", "Sting", "Sting energy drink", 20000, ""],
  ["Nước ngọt", "Nước suối", "Bottled water", 10000, ""],
  ["Tráng miệng", "Panna cotta", "Panna cotta", 16000, ""],
  ["Tráng miệng", "Sữa chua phô mai", "Cheese yogurt", 12000, ""]
];

/* ---------- Chạy một lần khi cài ---------- */
function caiDat() {
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName(TAB_DON)) {
    var d = ss.insertSheet(TAB_DON);
    d.getRange(1, 1, 1, COT.length).setValues([COT]).setFontWeight('bold');
    d.setFrozenRows(1);
    d.hideColumns(C_ID);
    d.getRange('I2:I').setNumberFormat('#,##0');
    d.getRange('L2:L').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Mới', 'Đã xác nhận', 'Khách đã đến', 'Đã hủy'], true).build());
  }
  if (!ss.getSheetByName(TAB_MENU)) {
    var m = ss.insertSheet(TAB_MENU);
    m.getRange(1, 1, 1, 6).setValues([['Nhóm', 'Tên món', 'Tên tiếng Anh', 'Giá (số)', 'Ảnh', 'Còn bán']]).setFontWeight('bold');
    m.setFrozenRows(1);
    m.getRange(2, 1, MENU_DAU.length, 6).setValues(MENU_DAU.map(function (x) { return [x[0], x[1], x[2], x[3], x[4], 'Còn']; }));
    m.getRange('D2:D').setNumberFormat('#,##0');
    m.getRange('F2:F').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Còn', 'Hết'], true).build());
  }
  if (!ss.getSheetByName(TAB_CAI_DAT)) {
    var c = ss.insertSheet(TAB_CAI_DAT);
    c.getRange('B1:B6').setNumberFormat('@');
    // Giờ dưới đây là giờ tạm, quán cần xác nhận lại
    c.getRange(1, 1, 6, 2).setValues([['Nhận đặt bàn (Có/Không)', 'Có'], ['Giờ đến sớm nhất', '06:15'],
      ['Giờ đến muộn nhất', '19:30'], ['Số khách tối đa', '30'], ['Điện thoại quán', '0868.000.419'], ['Bắt buộc chọn món (Có/Không)', 'Có']]);
  }
  var daCo = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'guiLaiZalo'; });
  if (!daCo) ScriptApp.newTrigger('guiLaiZalo').timeBased().everyMinutes(5).create();
}

/* Nút "Atispho" trên thanh menu của Sheet, để quán tự bấm mà không cần mở code */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Atispho')
    .addItem('Kiểm tra menu', 'kiemTraMenu').addItem('Gửi thử tin Zalo', 'nutThuZalo').addToUi();
}
function nutThuZalo() { SpreadsheetApp.getUi().alert('Zalo: ' + guiZalo_('Tin thử: bot nhận đặt bàn Atispho đang hoạt động.')); }
function kiemTraMenu() {
  var loi = loiMenu_();
  SpreadsheetApp.getUi().alert(loi.length ? 'Cần sửa trong tab Menu:\n\n' + loi.join('\n') :
    'Menu ổn: ' + docMenu_().length + ' món đang lên web. Khách tải lại trang là thấy bản mới.');
}
function loiMenu_() {
  var loi = [], da = {};
  SpreadsheetApp.getActive().getSheetByName(TAB_MENU).getDataRange().getValues().forEach(function (r, i) {
    var ten = String(r[1]).trim(), dong = 'Dòng ' + (i + 1) + ': ';
    if (!i || !r.slice(0, 5).join('').trim()) return;
    if (!ten) { loi.push(dong + 'thiếu tên món, đang không lên web'); return; }
    if (typeof r[3] !== 'number') loi.push(dong + '"' + ten + '" giá phải là số như 89000, đang không lên web');
    else if (r[3] < 1000) loi.push(dong + '"' + ten + '" giá chỉ ' + r[3] + 'đ, có thiếu số 0 không?');
    if (da[ten]) loi.push(dong + '"' + ten + '" trùng tên với dòng ' + da[ten]);
    da[ten] = da[ten] || i + 1;
  });
  return loi;
}

/* Nhắn một tin cho bot (hoặc @nhắc bot trong nhóm) rồi chạy hàm này, xem mã ở Nhật ký thực thi */
function layChatId() {
  var r = goiZalo_('getUpdates', { timeout: '20' });
  var ds = r.result ? [].concat(r.result) : [];
  if (!r.ok || !ds.length) { console.log('Chưa thấy tin nào. Nhắn cho bot rồi chạy lại. Zalo trả về: ' + JSON.stringify(r)); return; }
  ds.forEach(function (u) {
    var m = u.message || {};
    console.log('ZALO_CHAT_ID = ' + ((m.chat && m.chat.id) || '?') + ' | loại: ' + ((m.chat && m.chat.chat_type) || '?') +
      ' | người nhắn: ' + ((m.from && m.from.display_name) || '?'));
  });
}

function thuGuiZalo() { console.log(guiZalo_('Tin thử: bot nhận đặt bàn Atispho đã nối xong.')); }

/* ---------- Trang web gọi vào đây ---------- */
function doGet() {
  try { return json_({ ok: true, menu: docMenu_(), caiDat: docCaiDat_() }); }
  catch (e) { console.error(e); return json_({ ok: false, loi: 'Chưa tải được menu.' }); }
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true, ma: '' }); // ô bẫy, chỉ máy spam mới điền
    var don = kiemTra_(d);
    if (don.loi) return json_({ ok: false, loi: don.loi });

    var khoa = LockService.getScriptLock();
    khoa.waitLock(20000);
    try {
      var sh = SpreadsheetApp.getActive().getSheetByName(TAB_DON);
      var cu = timDong_(sh, don.id);
      if (cu) return json_({ ok: true, ma: sh.getRange(cu, 1).getDisplayValue() }); // khách bấm gửi hai lần
      var nho = CacheService.getScriptCache(), k = 'sdt' + don.sdt, n = +(nho.get(k) || 0);
      if (n >= 3) return json_({ ok: false, loi: 'Số này vừa gửi nhiều yêu cầu. Vui lòng gọi cho quán.' });
      nho.put(k, String(n + 1), 600);

      var luc = new Date();
      don.ma = 'AT-' + Utilities.formatDate(luc, MUI_GIO, 'ddMM-HHmmss');
      sh.getRange(sh.getLastRow() + 1, 1, 1, COT.length).setValues([[don.ma, luc, chu_(don.ten), chu_(don.sdt),
        chu_(don.ngayViet), chu_(don.gio), don.khach, chu_(don.monChu), don.tong, chu_(don.ghiChu), chu_(don.nguon),
        'Mới', 'Đang gửi', don.id]]);
      SpreadsheetApp.flush();
    } finally { khoa.releaseLock(); }

    // Đơn đã nằm trong Sheet. Zalo lỗi thì khách vẫn đặt được, guiLaiZalo sẽ gửi lại sau.
    ghiZalo_(sh, don.id, guiZalo_(tinNhan_(don)));
    return json_({ ok: true, ma: don.ma });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, loi: 'Chưa gửi được. Vui lòng thử lại hoặc gọi cho quán.' });
  }
}

/* Chạy tự động 5 phút một lần: gửi lại các đơn chưa tới Zalo trong 24 giờ qua */
function guiLaiZalo() {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB_DON), cuoi = sh.getLastRow();
  if (cuoi < 2) return;
  var dau = Math.max(2, cuoi - 199), bay = Date.now();
  var r = sh.getRange(dau, 1, cuoi - dau + 1, COT.length), v = r.getValues(), hien = r.getDisplayValues();
  v.forEach(function (x, i) {
    var tuoi = bay - new Date(x[C_LUC - 1]).getTime(), tt = String(x[C_ZALO - 1]), h = hien[i];
    if (!(tuoi < 864e5) || !(tt.indexOf('Lỗi') === 0 || (tt === 'Đang gửi' && tuoi > 18e4))) return;
    ghiZalo_(sh, x[C_ID - 1], guiZalo_(tinNhan_({ ma: h[0], ten: h[2], sdt: h[3], ngayViet: h[4], gio: h[5], khach: h[6],
      monChu: h[7], tong: x[8], ghiChu: h[9] })));
  });
}

/* ---------- Phần bên trong ---------- */
function kiemTra_(d) {
  var c = docCaiDat_(), loi = function (s) { return { loi: s }; };
  if (!c.nhan) return loi('Quán đang tạm ngưng nhận đặt bàn qua web. Vui lòng gọi cho quán.');
  var ten = gon_(d.ten, 60), sdt = String(d.sdt || '').replace(/[^\d+]/g, ''), gio = String(d.gio || ''), ngay = String(d.ngay || '');
  if (!ten) return loi('Vui lòng nhập tên.');
  if (!/^(0\d{9}|\+\d{8,15})$/.test(sdt)) return loi('Số điện thoại chưa đúng. Số nước ngoài bắt đầu bằng dấu +.');
  if (!/^\d{4}-\d\d-\d\d$/.test(ngay) || !/^\d\d:\d\d$/.test(gio)) return loi('Vui lòng chọn ngày và giờ.');
  if (gio < c.som || gio > c.muon) return loi('Quán nhận khách từ ' + c.som + ' đến ' + c.muon + '.');
  var den = new Date(ngay + 'T' + gio + ':00+07:00').getTime(), bay = Date.now();
  if (!(den > bay)) return loi('Giờ đến đã qua. Vui lòng chọn giờ khác.');
  if (den > bay + 60 * 864e5) return loi('Chỉ nhận đặt trước tối đa 60 ngày.');
  var khach = Number(d.khach);
  if (khach !== Math.floor(khach) || khach < 1 || khach > c.toiDa) return loi('Số khách từ 1 đến ' + c.toiDa + '. Đoàn đông hơn vui lòng gọi cho quán.');
  if (!/^[\w-]{8,64}$/.test(String(d.id || ''))) return loi('Vui lòng tải lại trang và thử lại.');

  // Giá luôn lấy từ Sheet, không tin giá do trình duyệt gửi lên
  var bang = {}, dong = [], tong = 0, menu = docMenu_();
  menu.forEach(function (m) { bang[m.ten] = m; });
  var mon = Array.isArray(d.mon) ? d.mon.slice(0, 60) : [];
  // Khách không tải được menu thì vẫn nhận đơn, nhân viên hỏi món khi gọi lại
  if (c.batBuocMon && !mon.length && !d.menuLoi && menu.some(function (m) { return m.con; })) return loi('Vui lòng chọn ít nhất một món.');
  for (var i = 0; i < mon.length; i++) {
    var sl = Number(mon[i].sl), m = bang[mon[i].ten];
    if (!m || !m.con) return loi('Món "' + gon_(mon[i].ten, 60) + '" vừa hết. Vui lòng tải lại trang để chọn món khác.');
    if (sl !== Math.floor(sl) || sl < 1 || sl > 99) return loi('Số lượng món chưa đúng.');
    dong.push(sl + ' x ' + m.ten); tong += sl * m.gia;
  }
  return { id: d.id, ten: ten, sdt: sdt, ngayViet: ngay.split('-').reverse().join('/'), gio: gio, khach: khach,
    monChu: dong.join('\n'), tong: tong, ghiChu: gon_(d.ghiChu, 300), nguon: gon_(d.nguon, 80) };
}

function docMenu_() {
  return SpreadsheetApp.getActive().getSheetByName(TAB_MENU).getDataRange().getValues().slice(1)
    .filter(function (r) { return String(r[1]).trim() && typeof r[3] === 'number'; })
    .map(function (r) {
      return { nhom: String(r[0]).trim() || 'Khác', ten: String(r[1]).trim(), en: String(r[2]).trim(), gia: r[3],
        anh: String(r[4]).trim(), con: String(r[5]).trim() !== 'Hết' };
    });
}

function docCaiDat_() {
  var v = SpreadsheetApp.getActive().getSheetByName(TAB_CAI_DAT).getRange('B1:B6').getDisplayValues();
  var gio = function (s) { return ('0' + String(s).trim()).slice(-5); };
  return { nhan: String(v[0][0]).trim().toLowerCase() !== 'không', som: gio(v[1][0]), muon: gio(v[2][0]),
    toiDa: Number(v[3][0]) || 30, dienThoai: String(v[4][0]).trim(),
    batBuocMon: String(v[5][0]).trim().toLowerCase() !== 'không' };
}

function tinNhan_(d) {
  var t = ['ĐẶT BÀN MỚI ' + d.ma, d.ngayViet + ' lúc ' + d.gio + ', ' + d.khach + ' khách', 'Khách: ' + d.ten, 'SĐT: ' + d.sdt];
  if (d.ghiChu) t.push('Ghi chú: ' + d.ghiChu);
  if (d.monChu) t.push('', 'Món chọn trước:', d.monChu, 'Tạm tính: ' + String(d.tong).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ');
  else t.push('', 'Khách chưa chọn món.');
  var s = t.join('\n');
  return s.length > 1900 ? s.slice(0, 1900) + '\n... xem đủ trong Sheet' : s; // Zalo giới hạn 2.000 ký tự
}

function guiZalo_(chu) {
  var ds = String(PropertiesService.getScriptProperties().getProperty('ZALO_CHAT_ID') || '').split(',')
    .map(function (s) { return s.trim(); }).filter(String);
  if (!ds.length) return 'Lỗi: chưa có ZALO_CHAT_ID';
  var hong = [];
  ds.forEach(function (id) {
    var r = goiZalo_('sendMessage', { chat_id: id, text: chu });
    if (!r.ok) hong.push(r.description || r.message || 'không rõ');
  });
  // Nhiều người nhận: chỉ cần một nơi nhận được thì không gửi lại, để khỏi trùng tin
  if (hong.length === ds.length) return 'Lỗi: ' + hong[0];
  return hong.length ? 'Đã gửi ' + (ds.length - hong.length) + '/' + ds.length + ' nơi' : 'Đã gửi';
}

function goiZalo_(ham, duLieu) {
  var token = PropertiesService.getScriptProperties().getProperty('ZALO_BOT_TOKEN');
  if (!token) return { ok: false, description: 'chưa có ZALO_BOT_TOKEN' };
  try {
    var r = UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot' + token.trim() + '/' + ham,
      { method: 'post', contentType: 'application/json', payload: JSON.stringify(duLieu), muteHttpExceptions: true });
    return JSON.parse(r.getContentText());
  } catch (e) { return { ok: false, description: 'không kết nối được Zalo' }; } // không ghi e: có thể chứa token
}

function timDong_(sh, id) {
  var cuoi = sh.getLastRow();
  if (cuoi < 2) return 0;
  var i = sh.getRange(2, C_ID, cuoi - 1, 1).getValues().map(function (r) { return String(r[0]); }).indexOf(String(id));
  return i < 0 ? 0 : i + 2;
}
function ghiZalo_(sh, id, kq) { var d = timDong_(sh, id); if (d) sh.getRange(d, C_ZALO).setValue(kq); }
function gon_(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }
function chu_(s) { return s ? "'" + s : ''; } // dấu ' giữ số 0 đầu và chặn công thức lạ
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
