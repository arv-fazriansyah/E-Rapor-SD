import { useState } from 'react'
import { ArrowUpDown, Copy, Download, Pencil, Plus, RefreshCw, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Area, Field, Pick } from '@/components/fields'
import { type Akun, AdminPage, StatusBadge, status, tanggal, useAkun, waktu } from './shared'

const PER_HAL = 10
const sandiAcak = () => {
  const huruf = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => huruf[n % huruf.length]).join('')
}
const setahun = () => tanggal(Date.now() + 365 * 864e5)
const salin = (teks: string) =>
  navigator.clipboard
    .writeText(teks)
    .then(() => toast.success('Disalin'))
    .catch(() => toast.error('Gagal menyalin, blok teksnya lalu salin manual'))

function unduhCsv(rows: Akun[]) {
  // awalan ' mencegah isian dibaca sebagai rumus di Excel
  const sel = (v: unknown) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const isi = [
    ['Nama', 'Username', 'Sekolah', 'No HP', 'NIP', 'Status', 'Aktif sampai', 'Murid', 'Rapor', 'Login terakhir'],
    ...rows.map((a) => [a.nama, a.username, a.sekolah, a.hp, a.nip, status(a), a.aktif_sampai, a.murid, a.rapor, waktu(a.login_terakhir)]),
  ]
    .map((r) => r.map(sel).join(';'))
    .join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff' + isi], { type: 'text/csv' }))
  link.download = 'akun-wali-kelas.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

type Kolom = 'nama' | 'aktif_sampai' | 'login_terakhir' | 'murid'

export function AdminAkun() {
  const query = useAkun()
  const akun = query.data ?? []
  const [cari, setCari] = useState('')
  const [filter, setFilter] = useState('semua')
  const [urut, setUrut] = useState<{ k: Kolom; naik: boolean }>({ k: 'nama', naik: true })
  const [hal, setHal] = useState(0)
  const [pilih, setPilih] = useState<number[]>([])
  const [edit, setEdit] = useState<{ row?: Akun } | null>(null)
  const [impor, setImpor] = useState(false)
  const [info, setInfo] = useState('')
  const [konfirmasi, setKonfirmasi] = useState<{ ids: number[]; teks: string } | null>(null)
  const [sibuk, setSibuk] = useState(false)

  const tampil = akun
    .filter((a) => `${a.nama} ${a.username} ${a.sekolah} ${a.hp}`.toLowerCase().includes(cari.toLowerCase()))
    .filter((a) => filter === 'semua' || (filter === 'Terkunci' ? a.kunci : status(a) === filter))
    .sort((a, b) => {
      const x = a[urut.k]
      const y = b[urut.k]
      return (typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string)) * (urut.naik ? 1 : -1)
    })
  const jmlHal = Math.max(1, Math.ceil(tampil.length / PER_HAL))
  const halaman = Math.min(hal, jmlHal - 1)
  const baris = tampil.slice(halaman * PER_HAL, (halaman + 1) * PER_HAL)
  const semuaDipilih = baris.length > 0 && baris.every((a) => pilih.includes(a.id))

  const jalankan = async (fn: () => Promise<unknown>, pesan: string, selesai?: () => void) => {
    setSibuk(true)
    try {
      await fn()
      selesai?.()
      toast.success(pesan)
      await query.refetch()
    } catch (e) {
      toast.error((e as Error).message)
    }
    setSibuk(false)
  }
  const massal = (aksi: string, ids = pilih) =>
    jalankan(() => api('users/massal', 'POST', { aksi, ids }), 'Berhasil', () => {
      setPilih([])
      setKonfirmasi(null)
    })

  const kepala = (k: Kolom, label: string) => (
    <TableHead>
      <Button variant='ghost' size='sm' className='-ms-3' onClick={() => setUrut({ k, naik: urut.k === k ? !urut.naik : true })}>
        {label} <ArrowUpDown />
      </Button>
    </TableHead>
  )

  return (
    <AdminPage
      title='Akun Wali Kelas'
      desc={`${akun.length} akun terdaftar.`}
      actions={
        <>
          <Button variant='outline' onClick={() => unduhCsv(tampil)} disabled={!tampil.length}>
            <Download /> Ekspor CSV
          </Button>
          <Button variant='outline' onClick={() => setImpor(true)}>
            <Upload /> Impor
          </Button>
          <Button onClick={() => setEdit({})}>
            <Plus /> Tambah akun
          </Button>
        </>
      }
    >
      <div className='flex flex-wrap gap-2'>
        <Input placeholder='Cari nama, username, sekolah, HP…' value={cari} onChange={(e) => { setCari(e.target.value); setHal(0); setPilih([]) }} className='max-w-xs' />
        <Pick
          value={filter}
          onChange={(v) => { setFilter(v); setHal(0); setPilih([]) }}
          className='w-44'
          options={['semua', 'Aktif', 'Segera habis', 'Habis', 'Nonaktif', 'Terkunci'].map((s) => [s, s === 'semua' ? 'Semua status' : s])}
        />
      </div>

      {pilih.length > 0 && (
        <div className='flex flex-wrap items-center gap-2 rounded-md border bg-muted/50 p-2'>
          <span className='px-2 text-sm font-medium'>{pilih.length} dipilih</span>
          <Button size='sm' variant='outline' disabled={sibuk} onClick={() => massal('perpanjang')}>Perpanjang 1 tahun</Button>
          <Button size='sm' variant='outline' disabled={sibuk} onClick={() => massal('aktifkan')}>Aktifkan</Button>
          <Button size='sm' variant='outline' disabled={sibuk} onClick={() => massal('nonaktifkan')}>Nonaktifkan</Button>
          <Button size='sm' variant='outline' disabled={sibuk} onClick={() => massal('bukakunci')}>Buka kunci</Button>
          <Button size='sm' variant='destructive' onClick={() => setKonfirmasi({ ids: pilih, teks: `${pilih.length} akun` })}>Hapus</Button>
        </div>
      )}

      <Card className='py-0'>
        <CardContent className='px-2'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-10'>
                  <Checkbox aria-label='Pilih semua' checked={semuaDipilih} onCheckedChange={(v) => setPilih(v ? baris.map((a) => a.id) : [])} />
                </TableHead>
                {kepala('nama', 'Wali kelas')}
                <TableHead>Status</TableHead>
                {kepala('aktif_sampai', 'Aktif sampai')}
                {kepala('murid', 'Murid / Rapor')}
                {kepala('login_terakhir', 'Login terakhir')}
                <TableHead className='text-end'>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {baris.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Checkbox aria-label={`Pilih ${a.username}`} checked={pilih.includes(a.id)} onCheckedChange={(v) => setPilih(v ? [...pilih, a.id] : pilih.filter((x) => x !== a.id))} />
                  </TableCell>
                  <TableCell>
                    <div className='font-medium'>{a.nama}</div>
                    <div className='text-xs text-muted-foreground'>{[a.username, a.sekolah, a.hp].filter(Boolean).join(' · ')}</div>
                  </TableCell>
                  <TableCell><StatusBadge a={a} /></TableCell>
                  <TableCell>{a.aktif_sampai || 'Tanpa batas'}</TableCell>
                  <TableCell>{a.murid} / {a.rapor}</TableCell>
                  <TableCell className='whitespace-nowrap text-muted-foreground'>{waktu(a.login_terakhir)}</TableCell>
                  <TableCell className='text-end whitespace-nowrap'>
                    <Button variant='ghost' size='icon' aria-label={`Ubah ${a.username}`} onClick={() => setEdit({ row: a })}>
                      <Pencil />
                    </Button>
                    <Button variant='ghost' size='icon' aria-label={`Hapus ${a.username}`} onClick={() => setKonfirmasi({ ids: [a.id], teks: `akun "${a.username}"` })}>
                      <Trash2 className='text-destructive' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!baris.length && (
                <TableRow>
                  <TableCell colSpan={7} className='h-24 text-center text-muted-foreground'>
                    {query.error ? query.error.message : 'Tidak ada akun.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className='flex items-center justify-end gap-2 text-sm'>
        <span className='text-muted-foreground'>Halaman {halaman + 1} dari {jmlHal}</span>
        <Button size='sm' variant='outline' disabled={!halaman} onClick={() => { setHal(halaman - 1); setPilih([]) }}>Sebelumnya</Button>
        <Button size='sm' variant='outline' disabled={halaman >= jmlHal - 1} onClick={() => { setHal(halaman + 1); setPilih([]) }}>Berikutnya</Button>
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent aria-describedby={undefined} className='max-h-[90svh] overflow-y-auto sm:max-w-xl'>
          <DialogHeader>
            <DialogTitle>{edit?.row ? 'Ubah akun' : 'Tambah akun'}</DialogTitle>
          </DialogHeader>
          {edit && (
            <FormAkun
              row={edit.row}
              sibuk={sibuk}
              simpan={(body) =>
                jalankan(() => api(edit.row ? `users/${edit.row.id}` : 'users', edit.row ? 'PUT' : 'POST', body), 'Tersimpan', () => {
                  setEdit(null)
                  if (body.password) setInfo(`Alamat: ${location.origin}\nUsername: ${body.username}\nKata sandi: ${body.password}`)
                })
              }
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!info} onOpenChange={(o) => !o && setInfo('')}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Info login untuk pelanggan</DialogTitle>
            <DialogDescription>Kata sandi hanya tampil sekali ini.</DialogDescription>
          </DialogHeader>
          <pre className='rounded-md bg-muted p-3 text-sm break-all whitespace-pre-wrap select-all'>{info}</pre>
          <DialogFooter>
            <Button onClick={() => salin(info)}><Copy /> Salin</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={impor} onOpenChange={setImpor}>
        <DialogContent className='sm:max-w-xl'>
          <DialogHeader>
            <DialogTitle>Impor akun</DialogTitle>
            <DialogDescription>Satu akun per baris, maksimal 20: Nama;Username;Kata sandi;Sekolah;No HP. Masa aktif 1 tahun.</DialogDescription>
          </DialogHeader>
          <form
            className='grid gap-4'
            onSubmit={(e) => {
              e.preventDefault()
              const teks = String(new FormData(e.currentTarget).get('list'))
              const items = teks.split('\n').filter((l) => l.trim()).map((l) => {
                const [nama, username, password, sekolah = '', hp = ''] = l.split(/[;\t]/).map((s) => s.trim())
                return { nama, username, password, sekolah, hp, aktif: '1', aktif_sampai: setahun() }
              })
              jalankan(() => api('users', 'POST', items), `${items.length} akun dibuat`, () => setImpor(false))
            }}
          >
            <Area label='Daftar akun' name='list' rows={8} required />
            <Button disabled={sibuk}>Impor</Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!konfirmasi}
        onOpenChange={(o) => !o && setKonfirmasi(null)}
        title='Hapus akun?'
        desc={`${konfirmasi?.teks} beserta seluruh murid dan rapornya akan dihapus permanen.`}
        cancelBtnText='Batal'
        confirmText='Hapus'
        destructive
        isLoading={sibuk}
        handleConfirm={() => massal('hapus', konfirmasi!.ids)}
      />
    </AdminPage>
  )
}

function FormAkun({ row, sibuk, simpan }: { row?: Akun; sibuk: boolean; simpan: (b: Record<string, string>) => void }) {
  const [aktif, setAktif] = useState(String(row?.aktif ?? 1))
  const [sandi, setSandi] = useState('')
  const [sampai, setSampai] = useState(row ? row.aktif_sampai : setahun())
  return (
    <form
      autoComplete='off'
      className='grid gap-4 sm:grid-cols-2'
      onSubmit={(e) => {
        e.preventDefault()
        simpan({ ...(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>), aktif })
      }}
    >
      <Field label='Nama wali kelas' name='nama' defaultValue={row?.nama} required />
      <Field label='NIP' name='nip' defaultValue={row?.nip} />
      <Field label='Sekolah' name='sekolah' defaultValue={row?.sekolah} />
      <Field label='No HP' name='hp' type='tel' defaultValue={row?.hp} />
      <Field label='Username' name='username' defaultValue={row?.username} autoCapitalize='none' required />
      <div className='grid grid-cols-[1fr_auto] items-end gap-2'>
        <Field label={row ? 'Sandi baru (opsional)' : 'Kata sandi'} name='password' value={sandi} onChange={(e) => setSandi(e.target.value)} minLength={8} required={!row} />
        <Button type='button' variant='outline' size='icon' aria-label='Buat sandi acak' onClick={() => setSandi(sandiAcak())}>
          <RefreshCw />
        </Button>
      </div>
      <Field label='Aktif sampai (kosong = tanpa batas)' name='aktif_sampai' type='date' value={sampai} onChange={(e) => setSampai(e.target.value)} />
      <Label className='grid gap-2'>
        Status
        <Pick value={aktif} onChange={setAktif} options={[['1', 'Aktif'], ['0', 'Nonaktif']]} />
      </Label>
      <Button className='sm:col-span-2' disabled={sibuk}>Simpan</Button>
    </form>
  )
}
