/* Tambahan v5.8.0 — (1) scan QR dari galeri/file, (2) pendaftaran akun dengan persetujuan admin.
   Dimuat SETELAH app.js dan memakai fungsi/variabel milik app.js (api, go, toast, V, PH, $, esc, U, T, loadImg, submitScan, render). */
(function () {

  /* ---------- 1. Scan QR dari galeri / penyimpanan ---------- */
  async function qrFromFile(f) {
    if (f.size > 15 * 1024 * 1024) throw Error('Ukuran gambar maksimal 15 MB');
    if (f.type && !/^image\//.test(f.type)) throw Error('File harus berupa gambar (JPG, PNG, WebP)');
    let im; try { im = await createImageBitmap(f); } catch (e) { im = await loadImg(f); }
    const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight;
    if (!w || !h) throw Error('Gambar tidak bisa dibaca. Coba format JPG atau PNG.');
    if ('BarcodeDetector' in window) {
      try { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(im); if (r[0] && r[0].rawValue) return r[0].rawValue; } catch (e) {}
    }
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    for (const max of [1000, 640, 1600, 420]) {
      const s = Math.min(4, max / Math.max(w, h)), iw = Math.round(w * s), ih = Math.round(h * s), pad = Math.round(Math.max(iw, ih) * .08);
      c.width = iw + pad * 2; c.height = ih + pad * 2;
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, pad, pad, iw, ih);
      const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
      if (r && r.data) return r.data;
    }
    throw Error('QR tidak terbaca. Pastikan seluruh QR terlihat jelas, lalu coba lagi.');
  }
  scan = function () {
    V(PH('Scan absensi', 'Pindai QR dengan kamera, atau pilih gambar QR dari galeri')
      + '<div class="sc-wrap"><video id="cam" playsinline muted autoplay hidden></video><button class="btn" data-a="cam">Buka kamera</button>'
      + '<div class="sc-or"><span>atau</span></div>'
      + '<label class="btn ghost sc-pick">Pilih gambar dari galeri / file<input type="file" accept="image/*" id="qf" hidden></label>'
      + '<p class="note" style="margin:10px 0 0">Pakai ini bila QR sudah tersimpan di HP atau komputermu, misalnya screenshot dari grup.</p></div>');
    $('#qf').onchange = e => go(async () => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('Membaca QR…'); await submitScan(await qrFromFile(f)); });
  };

  /* ---------- 2. Pendaftaran akun baru (menunggu persetujuan admin) ---------- */
  const box = () => document.querySelector('.lg-box');
  const getRg = () => { try { return JSON.parse(localStorage.getItem('rg') || 'null'); } catch (e) { return null; } };
  const setRg = v => v ? localStorage.setItem('rg', JSON.stringify(v)) : localStorage.removeItem('rg');

  function addRegisterLink() {
    const b = box(); if (!b || b.querySelector('[data-reg]')) return;
    b.insertAdjacentHTML('beforeend', '<p class="lg-help lg-reg">Belum punya akun? <button type="button" class="lnk" data-reg>Daftar di sini</button></p>');
    if (getRg()) b.insertAdjacentHTML('beforeend', '<p class="lg-help lg-reg">Sudah mendaftar? <button type="button" class="lnk" data-rgcheck>Cek status pendaftaran</button></p>');
  }
  const baseRender = render;
  render = function () { const r = baseRender.apply(this, arguments); if (!U) addRegisterLink(); return r; };

  async function openRegister() {
    const b = box(); if (!b) return;
    b.innerHTML = '<p class="mut">Memuat…</p>';
    let info = { org: '', tahun: new Date().getFullYear(), min: 2024, max: new Date().getFullYear() };
    try { info = await api('registerInfo'); } catch (e) {}
    b.innerHTML = '<h2>Daftar akun baru</h2><p class="mut">Pendaftaranmu akan diperiksa admin. NIM dibuat otomatis setelah disetujui.</p>'
      + '<form id="rg" autocomplete="off">'
      + '<label>Nama lengkap<input name="nama" placeholder="Nama lengkap" minlength="2" maxlength="80" autocomplete="name" required></label>'
      + '<label>Angkatan (tahun masuk)<input name="angkatan" placeholder="' + info.tahun + '" inputmode="numeric" pattern="\\d{4}" maxlength="4" required></label>'
      + '<p class="rg-hint" id="rgh"></p>'
      + '<label>Jabatan / divisi<input name="jabatan" placeholder="Contoh: Staf Humas" maxlength="60" required></label>'
      + '<label>PIN (4-20 karakter)<input name="pin" type="password" minlength="4" maxlength="20" autocomplete="new-password" required></label>'
      + '<label>Ulangi PIN<input name="again" type="password" minlength="4" maxlength="20" autocomplete="new-password" required></label>'
      + '<button class="btn">Daftar</button></form>'
      + '<p class="lg-help">Sudah punya akun? <button type="button" class="lnk" data-login>Masuk</button></p>';
    const f = $('#rg'), hint = () => {
      const a = f.angkatan.value.replace(/\D/g, '');
      $('#rgh').textContent = a.length === 4 ? 'NIM-mu akan berbentuk ' + info.org + a.slice(2) + 'xxxx (diberikan setelah disetujui)' : 'NIM = tahun organisasi + angkatan + nomor urut. Angkatan ' + info.min + '–' + info.max + '.';
    };
    f.angkatan.oninput = hint; hint();
    f.onsubmit = e => {
      e.preventDefault();
      go(async () => {
        if (f.pin.value !== f.again.value) throw Error('Ulangi PIN tidak sama');
        const btn = f.querySelector('.btn'); btn.disabled = true;
        try {
          const d = await api('register', { nama: f.nama.value, angkatan: f.angkatan.value, jabatan: f.jabatan.value, pin: f.pin.value });
          setRg({ id: d.id, ticket: d.ticket, nama: f.nama.value.trim() });
          waiting();
        } finally { btn.disabled = false; }
      });
    };
  }

  // halaman "menunggu konfirmasi" setelah mengirim pendaftaran
  function waiting() {
    const r = getRg() || {};
    box().innerHTML = '<div class="rg-ok"><span class="rg-check wait">⏳</span><h2>Menunggu konfirmasi admin</h2>'
      + '<p class="mut">Terima kasih' + (r.nama ? ', ' + esc(r.nama.split(' ')[0]) : '') + '. Pendaftaranmu sudah terkirim dan sedang diperiksa admin. '
      + 'Setelah disetujui, kamu mendapat NIM untuk masuk bersama PIN yang kamu buat tadi.</p>'
      + '<p class="note">Cek statusnya kapan saja lewat tombol “Cek status pendaftaran” di halaman login (pada perangkat ini).</p>'
      + '<button type="button" class="btn" data-login>Ke halaman login</button></div>';
  }

  // hasil cek status: menunggu / disetujui (tampilkan NIM) / ditolak
  async function checkStatus() {
    const r = getRg(); if (!r) { toast('Tidak ada pendaftaran di perangkat ini'); return render(); }
    const d = await api('registerStatus', { id: r.id, ticket: r.ticket });
    if (d.status === 'approved') {
      box().innerHTML = '<div class="rg-ok"><span class="rg-check">✓</span><h2>Pendaftaran disetujui</h2>'
        + '<p class="mut">Ini NIM kamu. Catat dan simpan; NIM dipakai untuk masuk bersama PIN yang kamu buat saat mendaftar.</p>'
        + '<div class="rg-nim">' + esc(d.nim) + '</div>'
        + '<button type="button" class="btn ghost" data-copy="' + esc(d.nim) + '">Salin NIM</button>'
        + '<button type="button" class="btn" data-login data-clear>Masuk sekarang</button></div>';
    } else if (d.status === 'rejected') {
      box().innerHTML = '<div class="rg-ok"><span class="rg-check no">✕</span><h2>Pendaftaran ditolak</h2>'
        + '<p class="mut">' + (d.note ? 'Alasan: ' + esc(d.note) : 'Hubungi admin Duta Kampus untuk informasi lebih lanjut.') + '</p>'
        + '<button type="button" class="btn" data-reg data-clear>Daftar ulang</button>'
        + '<button type="button" class="btn ghost" data-login data-clear>Ke halaman login</button></div>';
    } else {
      waiting(); toast('Masih menunggu konfirmasi admin');
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reg],[data-login],[data-copy],[data-rgcheck]'); if (!b) return;
    if (b.hasAttribute('data-clear')) setRg(null);                // pendaftaran sudah selesai diproses
    if (b.hasAttribute('data-reg')) go(openRegister);
    else if (b.hasAttribute('data-login')) render();
    else if (b.hasAttribute('data-rgcheck')) go(checkStatus);
    else if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(() => toast('NIM disalin'), () => toast('Salin manual: ' + b.dataset.copy));
    else toast('Salin manual: ' + b.dataset.copy);
  });

  if (!U || location.hash === '#scan') render();
})();

/* ---------- 3. Arsip kehadiran: unduh acara + absensi sebagai file Excel (.xlsx) ----------
   Tanpa library: .xlsx adalah ZIP berisi XML, dibuat langsung di browser (ZIP tanpa kompresi).
   Tombol: data-xls="all" (semua acara) atau data-xls="<id acara>" (satu acara). */
(function () {
  const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = crcT[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const te = new TextEncoder();

  function zip(files) { // files: [[nama, string]]
    const parts = [], cen = []; let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    files.forEach(([name, text]) => {
      const nb = te.encode(name), data = te.encode(text), crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dt, true); lh.setUint16(12, dd, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nb, data);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dt, true); ch.setUint16(14, dd, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      cen.push(new Uint8Array(ch.buffer), nb);
      off += 30 + nb.length + data.length;
    });
    const cs = cen.reduce((n, a) => n + a.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  const X = v => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = n => { let s = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  // gaya sel: 0 biasa, 1 judul kolom, 2 hadir, 3 izin, 4 sakit, 5 belum, 6 tengah, 7 angka 1 desimal, 8 judul lembar
  const ST = { hadir: 2, izin: 3, sakit: 4, belum: 5 };
  function sheet(rows, widths, freeCols) { // rows: [[nilai | {v,s}]]
    const body = rows.map((r, i) => '<row r="' + (i + 1) + '">' + r.map((c, j) => {
      const o = c !== null && typeof c === 'object' ? c : { v: c }, ref = col(j) + (i + 1), s = o.s ? ' s="' + o.s + '"' : '';
      if (o.v === '' || o.v == null) return s ? '<c r="' + ref + '"' + s + '/>' : '';
      return typeof o.v === 'number' ? '<c r="' + ref + '"' + s + '><v>' + o.v + '</v></c>' : '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + X(o.v) + '</t></is></c>';
    }).join('') + '</row>').join('');
    const hdr = rows.findIndex(r => r.some(c => c && c.s === 1)) + 1;
    const pane = hdr ? '<sheetViews><sheetView workbookViewId="0"><pane ' + (freeCols ? 'xSplit="' + freeCols + '" ' : '') + 'ySplit="' + hdr + '" topLeftCell="' + col(freeCols || 0) + (hdr + 1) + '" activePane="' + (freeCols ? 'bottomRight' : 'bottomLeft') + '" state="frozen"/></sheetView></sheetViews>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + pane + '<cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + body + '</sheetData></worksheet>';
  }
  const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>'
    + '<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF1F3A8A"/><name val="Calibri"/></font></fonts>'
    + '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    + ['FF1F3A8A', 'FFD1FAE5', 'FFFEF3C7', 'FFDBEAFE', 'FFF3F4F6'].map(c => '<fill><patternFill patternType="solid"><fgColor rgb="' + c + '"/><bgColor indexed="64"/></patternFill></fill>').join('') + '</fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD1D5DB"/></left><right style="thin"><color rgb="FFD1D5DB"/></right><top style="thin"><color rgb="FFD1D5DB"/></top><bottom style="thin"><color rgb="FFD1D5DB"/></bottom><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'
    + '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
    + [3, 4, 5, 6].map(f => '<xf numFmtId="0" fontId="0" fillId="' + f + '" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>').join('')
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
    + '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
    + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  function workbook(sheets) { // sheets: [{name, xml}]
    const n = sheets.length, ns = 'http://schemas.openxmlformats.org/';
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + ns + 'officeDocument/2006/relationships"><sheets>' + sheets.map((s, i) => '<sheet name="' + X(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (n + 1) + '" Type="' + ns + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', STYLES],
      ...sheets.map((s, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', s.xml])
    ]);
  }

  const LBL = { hadir: 'Hadir', izin: 'Izin', sakit: 'Sakit', belum: 'Belum' };
  const stat = st => ({ v: LBL[st] || st, s: ST[st] || 0 });
  const r1 = n => Math.round(n * 10) / 10;

  async function arsip(which) {
    toast('Menyiapkan arsip…');
    const all = (await api('events')).slice().sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)) || String(a.id).localeCompare(String(b.id)));
    const evs = (which === 'all' ? all : all.filter(e => e.id === which)).filter(e => e.status !== 'draft'); // draft belum berjalan, tidak dihitung KPI
    if (!evs.length) throw Error(which === 'all' ? 'Belum ada acara (selain draft) untuk diarsipkan' : 'Acara draft belum bisa diarsipkan');
    const data = await Promise.all(evs.map(async e => ({ e, rows: (await api('attendanceManage', { id: e.id })).filter(r => r.nim !== '00000000') })));
    const mem = new Map(); // anggota unik, urutan seperti di daftar
    data.forEach(({ rows }) => rows.forEach(r => { if (!mem.has(r.nim)) mem.set(r.nim, { nim: r.nim, nama: r.nama, divisi: r.divisi || '' }); }));
    const st = {}; data.forEach(({ e, rows }) => rows.forEach(r => { st[e.id + '|' + r.nim] = r; }));
    const H = t => ({ v: t, s: 1 }), C = v => ({ v, s: 6 }), P = v => ({ v, s: 0 });
    const judul = which === 'all' ? 'Arsip Kehadiran Acara — KPI Duta Kampus ULBI' : 'Arsip Kehadiran — ' + evs[0].nama;
    const now = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' ');

    // lembar 1: matriks anggota x acara
    const m1 = [[{ v: judul, s: 8 }], ['Dibuat ' + now + ' WIB · ' + evs.length + ' acara · ' + mem.size + ' anggota · acara draft tidak disertakan'], [],
      [H('No'), H('Nama'), H('NIM'), H('Divisi'), ...evs.map(e => H(fd(e.tanggal) + '\n' + e.nama)), H('Hadir'), H('Izin'), H('Sakit'), H('Belum'), H('% Hadir')]];
    [...mem.values()].forEach((m, i) => {
      const cnt = { hadir: 0, izin: 0, sakit: 0, belum: 0 };
      const cells = evs.map(e => { const s = (st[e.id + '|' + m.nim] || {}).status || 'belum'; cnt[s] = (cnt[s] || 0) + 1; return stat(s); });
      m1.push([C(i + 1), P(m.nama), C(m.nim), P(m.divisi), ...cells, C(cnt.hadir), C(cnt.izin), C(cnt.sakit), C(cnt.belum), { v: r1(cnt.hadir / evs.length * 100), s: 7 }]);
    });
    const w1 = [5, 30, 13, 20, ...evs.map(() => 17), 8, 8, 8, 8, 9];

    // lembar 2: ringkasan per acara
    const m2 = [[H('No'), H('Acara'), H('Tanggal'), H('Status'), H('Hadir'), H('Izin'), H('Sakit'), H('Belum'), H('Jumlah anggota'), H('% Hadir')]];
    data.forEach(({ e, rows }, i) => {
      const n = s => rows.filter(r => r.status === s).length;
      m2.push([C(i + 1), P(e.nama), C(fd(e.tanggal)), C(e.status), C(n('hadir')), C(n('izin')), C(n('sakit')), C(n('belum')), C(rows.length), { v: rows.length ? r1(n('hadir') / rows.length * 100) : 0, s: 7 }]);
    });

    // lembar 3: detail (satu baris per anggota per acara, mudah difilter)
    const m3 = [[H('Acara'), H('Tanggal'), H('Nama'), H('NIM'), H('Divisi'), H('Status'), H('Waktu absen'), H('Metode')]];
    data.forEach(({ e, rows }) => rows.forEach(r => m3.push([P(e.nama), C(fd(e.tanggal)), P(r.nama), C(r.nim), P(r.divisi || ''), stat(r.status), C(r.ts ? ft(r.ts) : ''), C(r.metode ? String(r.metode).toUpperCase() : '')])));

    const blob = workbook([
      { name: 'Rekap Kehadiran', xml: sheet(m1, w1, 4) },
      { name: 'Daftar Acara', xml: sheet(m2, [5, 38, 14, 10, 8, 8, 8, 8, 16, 9]) },
      { name: 'Detail Absensi', xml: sheet(m3, [34, 14, 30, 13, 20, 10, 20, 10]) }
    ]);
    const slug = which === 'all' ? '' : '-' + evs[0].nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'arsip-kehadiran' + slug + '-' + now.slice(0, 10) + '.xlsx';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Arsip diunduh (' + evs.length + ' acara)');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-xls]'); if (!b || b.disabled) return;
    b.disabled = true; go(() => arsip(b.dataset.xls)).finally(() => { b.disabled = false; });
  });
})();
