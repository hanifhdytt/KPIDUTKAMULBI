/* Tambahan v5.7.0: scan QR dari galeri + pendaftaran akun. Memakai token warna/spasi dari style.css. */

/* -- scan -- */
.sc-wrap { max-width: 460px; }
.sc-or { display: flex; align-items: center; gap: var(--s3); margin: var(--s4) 0; font-size: .8rem; color: var(--m); }
.sc-or::before, .sc-or::after { content: ""; flex: 1; height: 1px; background: var(--l); }
.sc-pick { cursor: pointer; display: flex; margin: 0; }

/* -- pendaftaran (di dalam .lg-box halaman login) -- */
.lg-box .lg-reg { margin-top: var(--s2) !important; }
.lg-box .lnk { font-size: inherit; }
.rg-hint { margin: calc(-1 * var(--s2)) 0 var(--s4); font-size: .82rem; color: var(--m); }
.rg-ok { text-align: center; }
.rg-check {
  display: grid; place-items: center;
  width: 56px; height: 56px; margin: 0 auto var(--s3);
  border-radius: 50%; background: var(--okl); color: var(--ok);
  font-size: 1.6rem; font-weight: 700;
}
.rg-nim {
  margin: var(--s4) 0; padding: 14px;
  border: 1px dashed var(--p); border-radius: var(--r);
  background: var(--pl); color: var(--p);
  font-size: 1.9rem; font-weight: 700; letter-spacing: .12em;
  font-variant-numeric: tabular-nums; user-select: all;
}
.rg-ok .btn + .btn { margin-top: var(--s2); }
/* tambahkan di akhir tambahan.css */
.rg-check.wait { background: var(--al); color: var(--a); font-size: 1.4rem; }
.rg-check.no { background: #fee2e2; color: #b91c1c; }
.rg-ok h2 { margin: 0 0 var(--s2); font-size: 1.3rem; }
.rg-ok > p { margin: 0 0 var(--s4); }
.rg-ok .btn { margin-top: var(--s2); }

/* ---- perapihan halaman Anggota & Acara ----
   Kolom grid (.cols) otomatis selebar isinya sehingga tabel mendorong halaman melewati
   tepi kanan layar. min-width:0 membuat kolom boleh menyusut; tabel lalu bergeser ke
   samping di dalam kotaknya sendiri (.tbl sudah overflow-x:auto). */
.cols > *, #av > * { min-width: 0; }
.tbl { max-width: 100%; }
@media (min-width: 700px) {
  .tbl .who { min-width: 140px; }   /* nama tidak terpecah jadi 4 baris sempit */
  .tbl th, .tbl td { padding-left: 8px; padding-right: 8px; }
  /* kolom Aksi menempel di tepi kanan kotak: tombol selalu terlihat walau tabel digeser */
  .tbl th:last-child, .tbl td:last-child {
    position: sticky; right: 0;
    box-shadow: -8px 0 8px -8px rgba(22, 34, 74, .18);
  }
  .tbl td:last-child { background: var(--c); }
  .tbl th:last-child { background: var(--bg); }
}
@media (min-width: 900px) { .cols { grid-template-columns: 280px minmax(0, 1fr); } }
/* -- peringatan absensi & notifikasi -- */
.card.baru { border-left: 3px solid var(--a); }
.card summary { cursor: pointer; font-weight: 600; font-size: .9rem; }
.card details .tbl { margin-top: var(--s2); }
.warn-item { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: var(--s3); margin-bottom: var(--s2); font: inherit; color: var(--t); text-align: left; cursor: pointer; }
.warn-item small { display: block; }
.warn-item:focus-visible { outline: 2px solid var(--a); outline-offset: 2px; }
nav .badge { display: inline-block; min-width: 16px; padding: 0 4px; margin-left: 3px; border-radius: 8px; background: var(--a); color: #fff; font-size: .65rem; font-style: normal; line-height: 16px; text-align: center; }
nav .badge[hidden] { display: none; }
