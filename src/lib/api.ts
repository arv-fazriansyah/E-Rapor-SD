export type Settings = Record<string, string>
export type Kelas = { id: number; tahun: string; name: string; fase: string; wali: string; nip: string }
export type Student = { id: number; name: string; nis: string; nisn: string; class_id: number | string }
export type Subject = { id: number; name: string; grp: string; sort: number; tp: string }
export type Extra = { id: number; name: string; ket: string }
export type Me = { username: string; nama: string; nip: string }
export type Db = { me: Me; settings: Settings; classes: Kelas[]; students: Student[]; subjects: Subject[]; extras: Extra[] }
export type Report = {
  mapel?: Record<string, { nilai?: string; baik?: string; kurang?: string }>
  ekskul?: { nama?: string; ket?: string }[]
  koku?: string
  sakit?: string
  izin?: string
  alpa?: string
  catatan?: string
}
export type Reports = Record<string, Report>

const KEY = 'rapor-sesi'
type Sesi = { token: string; role: 'admin' | 'wali' }
export const getSesi = (): Sesi | null => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}
const keluar = () => {
  sessionStorage.removeItem(KEY)
  location.assign('/')
}
export const logout = () => api('logout', 'POST', {}).catch(() => {}).finally(keluar)

export async function login(username: string, password: string) {
  const sesi = await api<Sesi>('login', 'POST', { username, password })
  sessionStorage.setItem(KEY, JSON.stringify(sesi))
  location.assign('/')
}

export async function api<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const sesi = getSesi()
  const res = await fetch('/api/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + (sesi?.token ?? ''), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json()
  if (!res.ok) {
    if (res.status === 401 && sesi && path !== 'login') keluar()
    throw new Error(data.error)
  }
  return data
}
