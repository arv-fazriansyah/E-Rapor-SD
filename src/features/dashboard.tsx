import { Link } from '@tanstack/react-router'
import { BookOpen, ClipboardCheck, School, Users } from 'lucide-react'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Page } from '@/components/page'

export function Dashboard() {
  const { db, reports, kelas, murid: semua, tahun, semester } = useData()
  const terisi = semua.filter((s) => reports[s.id]).length
  const stats = [
    ['Murid', semua.length, Users],
    ['Kelas', kelas.length, School],
    ['Mata pelajaran', db.subjects.length, BookOpen],
    ['Rapor terisi', `${terisi} / ${semua.length}`, ClipboardCheck],
  ] as const
  return (
    <Page title='Dashboard' desc={`Halo, ${db.me.nama} · Tahun ajaran ${tahun}, semester ${semester}`} actions={<Button asChild><Link to='/rapor'>Isi rapor</Link></Button>}>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {stats.map(([label, value, Icon]) => (
          <Card key={label}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>{label}</CardTitle>
              <Icon className='size-4 text-muted-foreground' />
            </CardHeader>
            <CardContent className='text-2xl font-bold'>{value}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Progres per kelas</CardTitle>
          <CardDescription>Jumlah murid yang rapornya sudah disimpan.</CardDescription>
        </CardHeader>
        <CardContent className='grid gap-4'>
          {kelas.map((c) => {
            const murid = db.students.filter((s) => Number(s.class_id) === c.id)
            const n = murid.filter((s) => reports[s.id]).length
            return (
              <div key={c.id} className='grid gap-1.5'>
                <div className='flex justify-between text-sm'>
                  <span>{c.name}</span>
                  <span className='text-muted-foreground'>{n} / {murid.length}</span>
                </div>
                <div className='h-2 rounded-full bg-muted'>
                  <div className='h-2 rounded-full bg-primary' style={{ width: `${murid.length ? (n / murid.length) * 100 : 0}%` }} />
                </div>
              </div>
            )
          })}
          {!kelas.length && <p className='text-sm text-muted-foreground'>Mulai dengan menambah kelas.</p>}
        </CardContent>
      </Card>
    </Page>
  )
}
