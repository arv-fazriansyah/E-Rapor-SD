import { Link } from '@tanstack/react-router'
import { AlarmClock, UserCheck, Users, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AdminPage, StatusBadge, status, tanggal, useAkun, useLogs, waktu } from './shared'

export function AdminDashboard() {
  const akun = useAkun().data ?? []
  const logs = useLogs().data ?? []
  const perlu = akun.filter((a) => status(a) !== 'Aktif' || a.kunci)
  const terbaru = [...akun].filter((a) => a.login_terakhir).sort((a, b) => b.login_terakhir - a.login_terakhir).slice(0, 6)

  const hari = Array.from({ length: 14 }, (_, i) => {
    const ms = Date.now() - (13 - i) * 864e5
    return { ms, n: logs.filter((l) => l.aksi === 'login' && tanggal(l.waktu) === tanggal(ms)).length }
  })
  const maks = Math.max(1, ...hari.map((h) => h.n))

  const stats = [
    ['Total akun', akun.length, `${akun.filter((a) => a.dibuat > Date.now() - 30 * 864e5).length} baru dalam 30 hari`, Users],
    ['Akun aktif', akun.filter((a) => a.aktif && status(a) !== 'Habis').length, `${akun.filter((a) => a.login_terakhir > Date.now() - 7 * 864e5).length} login 7 hari terakhir`, UserCheck],
    ['Perlu perpanjangan', akun.filter((a) => ['Habis', 'Segera habis'].includes(status(a))).length, 'habis atau sisa ≤ 30 hari', AlarmClock],
    ['Total murid', akun.reduce((n, a) => n + a.murid, 0), `${akun.reduce((n, a) => n + a.rapor, 0)} rapor tersimpan`, GraduationCap],
  ] as const

  return (
    <AdminPage title='Dashboard' desc='Ringkasan pelanggan dan pemakaian aplikasi.' actions={<Button asChild><Link to='/akun'>Kelola akun</Link></Button>}>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {stats.map(([label, value, sub, Icon]) => (
          <Card key={label}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>{label}</CardTitle>
              <Icon className='size-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{value}</div>
              <p className='text-xs text-muted-foreground'>{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className='grid gap-4 lg:grid-cols-7'>
        <Card className='lg:col-span-4'>
          <CardHeader>
            <CardTitle>Login wali kelas</CardTitle>
            <CardDescription>14 hari terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex h-56 items-end gap-1.5'>
              {hari.map((h) => (
                <div key={h.ms} className='flex h-full flex-1 flex-col items-center justify-end gap-1' title={`${tanggal(h.ms)}: ${h.n} login`}>
                  <span className='text-xs text-muted-foreground'>{h.n || ''}</span>
                  <div className='w-full rounded-t-sm bg-primary' style={{ height: `${(h.n / maks) * 80}%`, minHeight: 2 }} />
                  <span className='text-xs text-muted-foreground'>{new Date(h.ms).getDate()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className='lg:col-span-3'>
          <CardHeader>
            <CardTitle>Login terbaru</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-3'>
            {terbaru.map((a) => (
              <div key={a.id} className='flex justify-between gap-2 text-sm'>
                <span className='truncate font-medium'>{a.nama}</span>
                <span className='shrink-0 text-muted-foreground'>{waktu(a.login_terakhir)}</span>
              </div>
            ))}
            {!terbaru.length && <p className='text-sm text-muted-foreground'>Belum ada login.</p>}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Perlu perhatian</CardTitle>
          <CardDescription>Akun habis, segera habis, nonaktif, atau terkunci.</CardDescription>
        </CardHeader>
        <CardContent className='grid gap-3'>
          {perlu.slice(0, 10).map((a) => (
            <div key={a.id} className='flex flex-wrap items-center justify-between gap-2 text-sm'>
              <span>
                <span className='font-medium'>{a.nama}</span> <span className='text-muted-foreground'>{a.sekolah}</span>
              </span>
              <span className='flex items-center gap-2'>
                <span className='text-muted-foreground'>{a.aktif_sampai}</span>
                <StatusBadge a={a} />
              </span>
            </div>
          ))}
          {!perlu.length && <p className='text-sm text-muted-foreground'>Semua akun baik-baik saja.</p>}
        </CardContent>
      </Card>
    </AdminPage>
  )
}
