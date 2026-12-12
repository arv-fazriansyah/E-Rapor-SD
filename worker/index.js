const TABLES = {
  classes: ['tahun', 'name', 'fase', 'wali', 'nip'],
  students: ['name', 'nis', 'nisn', 'class_id'],
  subjects: ['name', 'grp', 'sort', 'tp'],
  extras: ['name', 'ket'],
}
const MAPEL = [
  'Pendidikan Agama Islam dan Budi Pekerti', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika',
  'Ilmu Pengetahuan Alam dan Sosial (IPAS)', 'Bahasa Inggris', 'Seni Budaya', 'Koding dan Kecerdasan Artifisial',
  'Bahasa Sunda', 'Pendidikan Lingkungan Hidup',
]
const SESI_MS = 7 * 24 * 3600 * 1000

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const gagal = (error, status = 400) => json({ error }, status)

const enc = new TextEncoder()
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
const acak = (n) => hex(crypto.getRandomValues(new Uint8Array(n)))
async function hashSandi(sandi, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(sandi), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256))
}
const sandiValid = (s) => typeof s === 'string' && s.length >= 8
// tanggal hari ini (WIB), format YYYY-MM-DD
const hariIni = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10)
const kedaluwarsa = (u) => !!u.aktif_sampai && u.aktif_sampai < hariIni()
const tambahSetahun = (tgl) => {
  const d = new Date(`${tgl && tgl > hariIni() ? tgl : hariIni()}T00:00:00Z`)
  d.setUTCFullYear(d.getUTCFullYear() + 1)
  return d.toISOString().slice(0, 10)
}
const catat = (db, aksi, detail) => db.prepare('INSERT INTO logs (waktu, aksi, detail) VALUES (?, ?, ?)').bind(Date.now(), aksi, detail)

async function buatSesi(db, userId) {
  const token = acak(32)
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires < ?').bind(Date.now()),
    db.prepare('INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)').bind(await sha(token), userId, Date.now() + SESI_MS),
  ])
  return token
}

async function login(db, env, { username, password }) {
  const nama = String(username ?? '').trim()
  const sandi = String(password ?? '')
  const salah = gagal('Username atau kata sandi salah', 401)

  if (nama.toLowerCase() === 'admin') {
    if (!env.ADMIN_PASSWORD || (await sha(sandi)) !== (await sha(env.ADMIN_PASSWORD))) return salah
    await catat(db, 'login admin', 'admin').run()
    return json({ token: await buatSesi(db, 0), role: 'admin' })
  }
  const u = await db.prepare('SELECT * FROM users WHERE username = ?').bind(nama).first()
  if (!u) return salah
  if (u.kunci > Date.now()) return gagal('Terlalu banyak percobaan. Coba lagi 15 menit lagi.', 429)
  if ((await hashSandi(sandi, u.salt)) !== u.hash) {
    // 5 kali salah: kunci 15 menit
    await db
      .prepare('UPDATE users SET gagal = CASE WHEN gagal >= 4 THEN 0 ELSE gagal + 1 END, kunci = CASE WHEN gagal >= 4 THEN ? ELSE kunci END WHERE id = ?')
      .bind(Date.now() + 15 * 60 * 1000, u.id)
      .run()
    await catat(db, 'gagal login', u.username).run()
    return salah
  }
  if (!u.aktif) return gagal('Akun tidak aktif. Hubungi admin.', 403)
  if (kedaluwarsa(u)) return gagal('Masa aktif akun sudah habis. Hubungi admin.', 403)
  await db.batch([
    db.prepare('UPDATE users SET gagal = 0, kunci = 0, login_terakhir = ? WHERE id = ?').bind(Date.now(), u.id),
    catat(db, 'login', u.username),
    db.prepare('DELETE FROM logs WHERE waktu < ?').bind(Date.now() - 90 * 24 * 3600 * 1000),
  ])
  return json({ token: await buatSesi(db, u.id), role: 'wali' })
}

// Khusus admin: kelola akun wali kelas. Admin hanya melihat jumlah data, bukan isinya.
const hapusAkun = (db, id) =>
  ['sessions', 'settings', 'classes', 'students', 'subjects', 'extras', 'reports']
    .map((t) => db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(id))
    .concat(db.prepare('DELETE FROM users WHERE id = ?').bind(id))

function periksa(body, baru) {
  const d = Object.fromEntries(['username', 'nama', 'nip', 'sekolah', 'hp', 'aktif_sampai'].map((k) => [k, String(body?.[k] ?? '').trim()]))
  if (!/^[a-z0-9._-]{3,30}$/i.test(d.username) || d.username.toLowerCase() === 'admin')
    return { error: 'Username 3-30 karakter (huruf, angka, titik, strip) dan bukan "admin"' }
  if (!d.nama) return { error: 'Nama wajib diisi' }
  if ((baru || body.password) && !sandiValid(body.password)) return { error: 'Kata sandi minimal 8 karakter' }
  if (d.aktif_sampai && !/^\d{4}-\d{2}-\d{2}$/.test(d.aktif_sampai)) return { error: 'Tanggal masa aktif tidak valid' }
  d.aktif = String(body.aktif) === '0' ? 0 : 1
  return { d }
}

async function buatAkun(db, d, password) {
  const salt = acak(16)
  const { meta } = await db
    .prepare('INSERT INTO users (username, nama, nip, sekolah, hp, aktif_sampai, aktif, salt, hash, dibuat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(d.username, d.nama, d.nip, d.sekolah, d.hp, d.aktif_sampai, d.aktif, salt, await hashSandi(password, salt), Date.now())
    .run()
  const uid = meta.last_row_id
  const mapel = db.prepare('INSERT INTO subjects (user_id, name, grp, sort) VALUES (?, ?, ?, ?)')
  const stmts = MAPEL.map((m, i) => mapel.bind(uid, m, i < 7 ? 'Mata Pelajaran Wajib' : i === 7 ? 'Mata Pelajaran Pilihan' : 'Muatan Lokal', i + 1))
  if (d.sekolah) stmts.push(db.prepare("INSERT INTO settings (user_id, key, value) VALUES (?, 'sekolah', ?)").bind(uid, d.sekolah))
  await db.batch(stmts)
}

async function admin(db, resource, method, id, rawId, body) {
  if (resource === 'logs' && method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM logs ORDER BY id DESC LIMIT 300').all()
    return json(results)
  }
  if (resource !== 'users') return gagal('Tidak diizinkan', 403)

  if (method === 'GET') {
    const { results } = await db
      .prepare(
        `SELECT id, username, nama, nip, sekolah, hp, aktif, aktif_sampai, dibuat, login_terakhir, kunci,
          (SELECT COUNT(*) FROM students s WHERE s.user_id = users.id) AS murid,
          (SELECT COUNT(*) FROM reports r WHERE r.user_id = users.id) AS rapor
         FROM users ORDER BY nama`,
      )
      .all()
    return json(results.map((u) => ({ ...u, kunci: u.kunci > Date.now() ? 1 : 0 })))
  }

  // aksi massal: aktifkan, nonaktifkan, perpanjang, buka kunci, hapus
  if (method === 'POST' && rawId === 'massal') {
    const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter(Boolean).slice(0, 100)
    if (!ids.length) return gagal('Pilih akun dulu')
    const { results } = await db.prepare(`SELECT id, username, aktif_sampai FROM users WHERE id IN (${ids.map(() => '?').join()})`).bind(...ids).all()
    const stmts = results.flatMap((u) => {
      if (body.aksi === 'aktifkan') return [db.prepare('UPDATE users SET aktif = 1 WHERE id = ?').bind(u.id)]
      if (body.aksi === 'nonaktifkan')
        return [db.prepare('UPDATE users SET aktif = 0 WHERE id = ?').bind(u.id), db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id)]
      if (body.aksi === 'perpanjang') return [db.prepare('UPDATE users SET aktif_sampai = ? WHERE id = ?').bind(tambahSetahun(u.aktif_sampai), u.id)]
      if (body.aksi === 'bukakunci') return [db.prepare('UPDATE users SET gagal = 0, kunci = 0 WHERE id = ?').bind(u.id)]
      if (body.aksi === 'hapus') return hapusAkun(db, u.id)
      return []
    })
    if (!stmts.length) return gagal('Aksi tidak dikenal')
    await db.batch([...stmts, catat(db, `${body.aksi} akun`, results.map((u) => u.username).join(', '))])
    return json({ ok: true })
  }

  if (method === 'DELETE' && id) {
    const u = await db.prepare('SELECT username FROM users WHERE id = ?').bind(id).first()
    await db.batch([...hapusAkun(db, id), catat(db, 'hapus akun', u?.username ?? String(id))])
    return json({ ok: true })
  }

  if (method === 'POST') {
    // satu akun, atau impor beberapa sekaligus (dibatasi karena hashing memakan CPU)
    const items = Array.isArray(body) ? body : [body]
    if (!items.length || items.length > 20) return gagal('Impor 1 sampai 20 akun sekali jalan')
    const siap = []
    for (const [i, item] of items.entries()) {
      const { d, error } = periksa(item, true)
      const awalan = items.length > 1 ? `Baris ${i + 1}: ` : ''
      if (error) return gagal(awalan + error)
      const nama = d.username.toLowerCase()
      if (siap.some((x) => x.d.username.toLowerCase() === nama) || (await db.prepare('SELECT id FROM users WHERE username = ?').bind(d.username).first()))
        return gagal(`${awalan}username "${d.username}" sudah dipakai`)
      siap.push({ d, password: item.password })
    }
    for (const x of siap) await buatAkun(db, x.d, x.password)
    await catat(db, 'buat akun', siap.map((x) => x.d.username).join(', ')).run()
    return json({ ok: true })
  }

  if (method === 'PUT' && id) {
    const { d, error } = periksa(body, false)
    if (error) return gagal(error)
    if (await db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').bind(d.username, id).first()) return gagal('Username sudah dipakai')
    const stmts = [
      db
        .prepare('UPDATE users SET username = ?, nama = ?, nip = ?, sekolah = ?, hp = ?, aktif_sampai = ?, aktif = ? WHERE id = ?')
        .bind(d.username, d.nama, d.nip, d.sekolah, d.hp, d.aktif_sampai, d.aktif, id),
      // update settings: sekolah agar sinkron dengan users.sekolah
      db.prepare("INSERT INTO settings (user_id, key, value) VALUES (?, 'sekolah', ?) ON CONFLICT(user_id, key) DO UPDATE SET value = ?").bind(id, d.sekolah, d.sekolah),
      catat(db, body.password ? 'ubah akun + sandi' : 'ubah akun', d.username),
    ]
    if (body.password) {
      const salt = acak(16)
      stmts.push(db.prepare('UPDATE users SET salt = ?, hash = ?, gagal = 0, kunci = 0 WHERE id = ?').bind(salt, await hashSandi(body.password, salt), id))
    }
    if (body.password || !d.aktif || kedaluwarsa(d)) stmts.push(db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id))
    await db.batch(stmts)
    return json({ ok: true })
  }
  return gagal('Tidak ditemukan', 404)
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    const [, , resource, rawId] = url.pathname.split('/')
    const id = Number(rawId) || 0
    const method = req.method
    const db = env.DB
    try {
      const body = method === 'POST' || method === 'PUT' ? await req.json() : null
      if (resource === 'login' && method === 'POST') return await login(db, env, body)

      const token = await sha((req.headers.get('Authorization') || '').replace(/^Bearer /, ''))
      const sesi = await db
        .prepare('SELECT s.user_id AS uid, u.username, u.nama, u.nip, u.aktif, u.aktif_sampai FROM sessions s LEFT JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?')
        .bind(token, Date.now())
        .first()
      if (!sesi || (sesi.uid !== 0 && (!sesi.aktif || kedaluwarsa(sesi)))) return gagal('Sesi berakhir, silakan masuk lagi', 401)
      const uid = sesi.uid

      if (resource === 'logout') {
        await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run()
        return json({ ok: true })
      }
      if (uid === 0) return await admin(db, resource, method, id, rawId, body)
      if (resource === 'users' || resource === 'logs') return gagal('Tidak diizinkan', 403)

      // Mulai dari sini semua kueri dibatasi ke user_id pemilik sesi
      if (resource === 'password' && method === 'PUT') {
        const u = await db.prepare('SELECT salt, hash FROM users WHERE id = ?').bind(uid).first()
        if ((await hashSandi(String(body.lama ?? ''), u.salt)) !== u.hash) return gagal('Kata sandi lama salah')
        if (!sandiValid(body.baru)) return gagal('Kata sandi baru minimal 8 karakter')
        const salt = acak(16)
        await db.batch([
          db.prepare('UPDATE users SET salt = ?, hash = ? WHERE id = ?').bind(salt, await hashSandi(body.baru, salt), uid),
          db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').bind(uid, token),
          catat(db, 'ganti sandi', sesi.username),
        ])
        return json({ ok: true })
      }

      if (resource === 'all' && method === 'GET') {
        const [s, c, st, su, ex] = await db.batch(
          [
            'SELECT key, value FROM settings WHERE user_id = ?',
            'SELECT * FROM classes WHERE user_id = ? ORDER BY name',
            'SELECT * FROM students WHERE user_id = ? ORDER BY name',
            'SELECT * FROM subjects WHERE user_id = ? ORDER BY sort, id',
            'SELECT * FROM extras WHERE user_id = ? ORDER BY name',
          ].map((q) => db.prepare(q).bind(uid)),
        )
        return json({
          me: { username: sesi.username, nama: sesi.nama, nip: sesi.nip },
          settings: Object.fromEntries(s.results.map((r) => [r.key, r.value])),
          classes: c.results,
          students: st.results,
          subjects: su.results,
          extras: ex.results,
        })
      }

      if (resource === 'settings' && method === 'PUT') {
        const stmt = db.prepare('INSERT INTO settings (user_id, key, value) VALUES (?1, ?2, ?3) ON CONFLICT(user_id, key) DO UPDATE SET value = ?3')
        const rows = Object.entries(body).map(([k, v]) => stmt.bind(uid, k, String(v)))
        if (rows.length) await db.batch(rows)
        return json({ ok: true })
      }

      if (resource === 'reports') {
        const tahun = url.searchParams.get('tahun')
        const semester = url.searchParams.get('semester')
        if (!tahun || !semester) return gagal('tahun dan semester wajib diisi')
        if (method === 'GET') {
          const { results } = await db.prepare('SELECT student_id, data FROM reports WHERE user_id = ? AND tahun = ? AND semester = ?').bind(uid, tahun, semester).all()
          return json(Object.fromEntries(results.map((r) => [r.student_id, JSON.parse(r.data)])))
        }
        if (method === 'PUT' && id) {
          const murid = await db.prepare('SELECT id FROM students WHERE id = ? AND user_id = ?').bind(id, uid).first()
          if (!murid) return gagal('Murid tidak ditemukan', 404)
          await db
            .prepare('INSERT INTO reports (user_id, student_id, tahun, semester, data) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(student_id, tahun, semester) DO UPDATE SET data = ?5')
            .bind(uid, id, tahun, semester, JSON.stringify(body))
            .run()
          return json({ ok: true })
        }
      }

      if (Object.hasOwn(TABLES, resource)) {
        const cols = TABLES[resource]
        if (method === 'POST' || (method === 'PUT' && id)) {
          const items = Array.isArray(body) ? body : [body]
          if (!items.length || items.some((i) => !i.name?.trim())) return gagal('Nama wajib diisi')
          if (resource === 'classes' && items.some((i) => !i.tahun)) return gagal('Tahun ajaran wajib diisi')
          if (resource === 'students') {
            const { results } = await db.prepare('SELECT id FROM classes WHERE user_id = ?').bind(uid).all()
            const milik = new Set(results.map((r) => r.id))
            if (items.some((i) => i.class_id && !milik.has(Number(i.class_id)))) return gagal('Kelas tidak ditemukan', 404)
          }
          if (method === 'PUT') {
            await db
              .prepare(`UPDATE ${resource} SET ${cols.map((c) => c + ' = ?').join()} WHERE id = ? AND user_id = ?`)
              .bind(...cols.map((c) => body[c] ?? ''), id, uid)
              .run()
          } else {
            const sql = `INSERT INTO ${resource} (user_id, ${cols.join()}) VALUES (?, ${cols.map(() => '?').join()})`
            await db.batch(items.map((i) => db.prepare(sql).bind(uid, ...cols.map((c) => i[c] ?? ''))))
          }
          return json({ ok: true })
        }
        if (method === 'DELETE' && id) {
          const stmts = [db.prepare(`DELETE FROM ${resource} WHERE id = ? AND user_id = ?`).bind(id, uid)]
          if (resource === 'students') stmts.push(db.prepare('DELETE FROM reports WHERE student_id = ? AND user_id = ?').bind(id, uid))
          if (resource === 'classes') stmts.push(db.prepare('UPDATE students SET class_id = NULL WHERE class_id = ? AND user_id = ?').bind(id, uid))
          await db.batch(stmts)
          return json({ ok: true })
        }
      }
      return gagal('Tidak ditemukan', 404)
    } catch (e) {
      console.error(e)
      return gagal('Terjadi kesalahan server', 500)
    }
  },
}
