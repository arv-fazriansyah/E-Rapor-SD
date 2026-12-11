// @ts-nocheck -- penyusun halaman memakai DOM langsung
import type { Db, Reports, Student } from './api'

type Data = { db: Db; reports: Reports; tahun: string; semester: string }
const $ = (s, el = document) => el.querySelector(s)
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
/* ---------- Cetak ---------- */
const kalimat = (s) => (s || '').trim().replace(/\.+$/, '');
const node = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

export function cetakRapor(list: Student[], data: Data) {
  const root = document.getElementById('print')!
  root.innerHTML = ''
  root.classList.add('ukur')
  list.forEach((murid) => buildStudent(root, murid, data))
  root.classList.remove('ukur')
  window.print()
}

function buildStudent(root: HTMLElement, m: Student, data: Data) {
  const { db, reports, tahun, semester } = data
  const s = db.settings;
  const k = db.classes.find((c) => c.id === Number(m.class_id)) || {};
  const r = reports[m.id] || {};
  let no = 0, isi;

  const newPage = () => {
    const p = node(`<section class="page"><div class="identitas">
      ${[['Nama Murid', m.name], ['Kelas', k.name], ['NIS/NISN', `${m.nis} / ${m.nisn}`], ['Fase', k.fase],
         ['Sekolah', s.sekolah], ['Semester', semester], ['Alamat', s.alamat], ['Tahun Ajaran', tahun]]
        .map(([a, b]) => `<span>${a}</span><span>${esc(b)}</span>`).join('')}
      </div><div class="isi"></div>
      <div class="kaki"><span>${esc(k.name)} | ${esc(m.name)} | ${esc(m.nis)}</span><span>Halaman : ${++no}</span></div></section>`);
    root.append(p);
    isi = $('.isi', p);
  };
  const penuh = () => isi.scrollHeight > isi.clientHeight + 1;
  const add = (html) => {
    const n = node(html);
    isi.append(n);
    if (penuh() && isi.children.length > 1) { newPage(); isi.append(n); }
  };

  newPage();
  isi.append(node('<h2>LAPORAN HASIL BELAJAR</h2>'));
  const table = () => {
    const t = node(`<table><colgroup><col style="width:10mm"><col style="width:40mm"><col style="width:20mm"><col></colgroup>
      <thead><tr><th>No</th><th>Mata Pelajaran</th><th>Nilai Akhir</th><th>Capaian Kompetensi</th></tr></thead><tbody></tbody></table>`);
    isi.append(t);
    return t;
  };
  let t = table();
  const row = (...rows) => {
    const els = rows.map((h) => node(`<table><tbody>${h}</tbody></table>`).querySelector('tr'));
    t.tBodies[0].append(...els);
    if (penuh()) {
      els.forEach((e) => e.remove());
      if (!t.tBodies[0].rows.length) t.remove();
      newPage();
      t = table();
      t.tBodies[0].append(...els);
    }
  };

  const groups = [...new Set(db.subjects.map((x) => x.grp))];
  groups.forEach((g) => {
    db.subjects.filter((x) => x.grp === g).forEach((sub, i) => {
      const v = r.mapel?.[sub.id] || {};
      const cap = [
        v.baik && `Mencapai Kompetensi dengan sangat baik dalam hal ${esc(kalimat(v.baik))}.`,
        v.kurang && `Perlu peningkatan dalam hal ${esc(kalimat(v.kurang))}.`,
      ].filter(Boolean).join('<br>');
      const tr = `<tr><td class="c">${i + 1}</td><td>${esc(sub.name)}</td><td class="c">${esc(v.nilai)}</td><td class="j">${cap}</td></tr>`;
      // Judul kelompok tidak boleh terpisah dari baris pertamanya
      if (i === 0) row(`<tr class="grp"><td colspan="4">${esc(g)}</td></tr>`, tr);
      else row(tr);
    });
  });

  newPage();
  const box = (title, text) => `<table class="kotak"><tr><th>${title}</th></tr><tr><td>${esc(text)}</td></tr></table>`;
  add(box('Kokurikuler', r.koku));
  add(`<table><colgroup><col style="width:10mm"><col style="width:58mm"><col></colgroup>
    <tr><th>No</th><th>Ekstrakurikuler</th><th>Keterangan</th></tr>
    ${(r.ekskul ?? []).filter((x) => x.nama || x.ket).map((x, i) => `<tr><td class="c">${i + 1}</td><td>${esc(x.nama)}</td><td>${esc(x.ket)}</td></tr>`).join('') || '<tr><td class="c">-</td><td>-</td><td>-</td></tr>'}</table>`);
  add(`<div class="dua"><table><colgroup><col style="width:37mm"><col></colgroup><tr><th colspan="2">Ketidakhadiran</th></tr>
    ${[['Sakit', r.sakit], ['Izin', r.izin], ['Tanpa Keterangan', r.alpa]]
      .map(([a, b]) => `<tr><td>${a}</td><td>: ${esc(b)} hari</td></tr>`).join('')}</table>
    ${box('Catatan Wali Kelas', r.catatan)}</div>`);
  add(box('Tanggapan Orang Tua/Wali Murid', ''));
  const nama = (n, nip) => `<div><div class="nama">${esc(n) || '....................................'}</div>NIP. ${esc(nip)}</div>`;
  add(`<div class="ttd"><div><br>Orang Tua Murid<div class="nama">....................................</div></div>
    <div>${esc(s.tempat)}, ${esc(s.tanggal)}<br>Wali Kelas${nama(k.wali, k.nip)}</div>
    <div class="ks">Kepala Sekolah${nama(s.kepsek, s.nipKepsek)}</div></div>`);
}

