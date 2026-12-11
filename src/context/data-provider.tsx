import { createContext, useContext, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Db, type Reports } from '@/lib/api'

// tahun ajaran baru mulai Juli
const tahunSekarang = () => {
  const d = new Date()
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1
  return `${y}/${y + 1}`
}

type Ctx = {
  db: Db
  reports: Reports
  tahun: string
  semester: string
  setTahun: (v: string) => void
  setSemester: (v: string) => void
  refresh: () => Promise<void>
  daftarTahun: string[]
  // kelas dan murid pada tahun ajaran terpilih
  kelas: Db['classes']
  murid: Db['students']
}
const DataContext = createContext<Ctx | null>(null)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient()
  const [pilihTahun, setTahun] = useState('')
  const [semester, setSemester] = useState('1')
  const all = useQuery({ queryKey: ['all'], queryFn: () => api<Db>('all') })
  const tahun = pilihTahun || tahunSekarang()
  const reports = useQuery({
    queryKey: ['reports', tahun, semester],
    queryFn: () => api<Reports>(`reports?tahun=${encodeURIComponent(tahun)}&semester=${semester}`),
    enabled: !!all.data,
  })

  if (all.error || reports.error)
    return <p className='p-8 text-destructive'>{(all.error ?? reports.error)!.message}</p>
  if (!all.data || !reports.data) return <p className='p-8 text-muted-foreground'>Memuat…</p>

  const db = all.data
  const awal = Number(tahunSekarang().slice(0, 4))
  const daftarTahun = [
    ...new Set([...Array.from({ length: 7 }, (_, i) => `${awal - 3 + i}/${awal - 2 + i}`), ...db.classes.map((c) => c.tahun), tahun]),
  ].sort()
  const kelas = db.classes.filter((c) => c.tahun === tahun)
  const murid = db.students.filter((s) => {
    const c = db.classes.find((x) => x.id === Number(s.class_id))
    return !c || c.tahun === tahun
  })

  return (
    <DataContext
      value={{
        db: all.data,
        reports: reports.data,
        tahun,
        semester,
        setTahun,
        setSemester,
        refresh: () => qc.invalidateQueries(),
        daftarTahun,
        kelas,
        murid,
      }}
    >
      {children}
    </DataContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => useContext(DataContext)!
