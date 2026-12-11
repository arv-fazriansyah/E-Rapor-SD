import { useState } from 'react'
import { useBlocker } from '@tanstack/react-router'
import { Plus, Printer, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, type Report } from '@/lib/api'
import { cetakRapor } from '@/lib/print'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Area, Field, Pick } from '@/components/fields'
import { Page } from '@/components/page'

const KONFIRMASI = 'Perubahan belum disimpan. Lanjutkan?'

export function IsiRapor() {
  const data = useData()
  const { reports, tahun, semester, kelas, murid: semua } = data
  const [pilihKelas, setKelas] = useState('')
  const [muridId, setMurid] = useState('')
  const [dirty, setDirty] = useState(false)
  // wali kelas dengan satu kelas tidak perlu memilih
  const kelasId = kelas.some((c) => String(c.id) === pilihKelas) ? pilihKelas : kelas.length === 1 ? String(kelas[0].id) : ''
  const murid = semua.filter((s) => String(s.class_id) === kelasId)
  const aktif = murid.find((s) => String(s.id) === muridId)

  useBlocker({
    shouldBlockFn: () => dirty && !window.confirm(KONFIRMASI),
    enableBeforeUnload: () => dirty,
  })

  const ganti = (set: (v: string) => void) => (v: string) => {
    if (dirty && !window.confirm(KONFIRMASI)) return
    setDirty(false)
    set(v)
  }
  const cetak = (list: typeof murid) =>
    dirty ? toast.error('Simpan dulu sebelum mencetak') : cetakRapor(list, data)

  return (
    <Page
      title='Isi Rapor'
      desc='Isi nilai dan capaian, lalu cetak atau simpan sebagai PDF.'
      actions={
        <>
          <Button variant='outline' disabled={!aktif} onClick={() => cetak([aktif!])}>
            <Printer /> Cetak murid ini
          </Button>
          <Button variant='outline' disabled={!murid.length} onClick={() => cetak(murid)}>
            <Printer /> Cetak satu kelas
          </Button>
        </>
      }
    >
      <div className='grid gap-2 sm:grid-cols-[14rem_20rem]'>
        <Pick value={kelasId} onChange={ganti((v) => { setKelas(v); setMurid('') })} placeholder='Pilih kelas' options={kelas.map((c) => [String(c.id), c.name])} />
        <Pick key={kelasId} value={muridId} onChange={ganti(setMurid)} placeholder='Pilih murid' options={murid.map((s) => [String(s.id), s.name])} />
      </div>
      {aktif && (
        // key: form dibuat ulang saat murid atau periode berganti
        <Formulir key={`${muridId}-${tahun}-${semester}`} id={muridId} awal={reports[muridId] ?? {}} setDirty={setDirty} />
      )}
    </Page>
  )
}

function Formulir({ id, awal, setDirty }: { id: string; awal: Report; setDirty: (v: boolean) => void }) {
  const { db, tahun, semester, refresh } = useData()
  const [busy, setBusy] = useState(false)
  const [ekskul, setEkskul] = useState<Baris[]>(() =>
    (awal.ekskul?.filter((x) => x.nama || x.ket) ?? []).map((x) => ({ uid: crypto.randomUUID(), nama: x.nama ?? '', ket: x.ket ?? '' }))
  )

  const simpan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const body: Report = {
      mapel: Object.fromEntries(db.subjects.map((m) => [m.id, { nilai: d['n_' + m.id], baik: d['b_' + m.id], kurang: d['p_' + m.id] }])),
      ekskul: ekskul.filter((x) => x.nama || x.ket).map(({ nama, ket }) => ({ nama, ket })),
      koku: d.koku,
      sakit: d.sakit,
      izin: d.izin,
      alpa: d.alpa,
      catatan: d.catatan,
    }
    setBusy(true)
    try {
      await api(`reports/${id}?tahun=${encodeURIComponent(tahun)}&semester=${semester}`, 'PUT', body)
      await refresh()
      setDirty(false)
      toast.success('Rapor tersimpan')
    } catch (err) {
      toast.error((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={simpan} onInput={() => setDirty(true)} className='grid gap-4'>
      {db.subjects.map((m) => (
        <Mapel key={m.id} m={m} v={awal.mapel?.[m.id] ?? {}} setDirty={setDirty} />
      ))}
      <Card>
        <CardHeader>
          <CardTitle>Kokurikuler, ekstrakurikuler, dan kehadiran</CardTitle>
        </CardHeader>
        <CardContent className='grid gap-4'>
          <Area label='Kokurikuler' name='koku' defaultValue={awal.koku} />
          <EkskulList rows={ekskul} setRows={(v) => { setEkskul(v); setDirty(true) }} />
          <div className='grid gap-4 sm:grid-cols-3'>
            <Field label='Sakit (hari)' name='sakit' type='number' min={0} defaultValue={awal.sakit} />
            <Field label='Izin (hari)' name='izin' type='number' min={0} defaultValue={awal.izin} />
            <Field label='Tanpa keterangan (hari)' name='alpa' type='number' min={0} defaultValue={awal.alpa} />
          </div>
          <Area label='Catatan wali kelas' name='catatan' defaultValue={awal.catatan} />
        </CardContent>
      </Card>
      <Button className='sticky bottom-4 justify-self-end shadow-lg' disabled={busy}>
        <Save /> Simpan rapor
      </Button>
    </form>
  )
}

type MapelProps = {
  m: { id: number; name: string; tp: string }
  v: { nilai?: string; baik?: string; kurang?: string }
  setDirty: (v: boolean) => void
}

function Mapel({ m, v, setDirty }: MapelProps) {
  const [baik, setBaik] = useState(v.baik ?? '')
  const [kurang, setKurang] = useState(v.kurang ?? '')
  const tp = (m.tp || '').split('\n').map((x) => x.trim()).filter(Boolean)

  const blok = (label: string, name: string, value: string, set: (v: string) => void) => (
    <div className='grid content-start gap-2'>
      <Area label={label} name={name} value={value} onChange={(e) => set(e.target.value)} />
      {tp.length > 0 && (
        <Pick value='' placeholder='+ pilih tujuan pembelajaran' options={[...new Set(tp)].map((t) => [t, t])} onChange={(t) => { if (t) { set(t); setDirty(true) } }} />
      )}
    </div>
  )

  return (
    <Card className='gap-3'>
      <CardHeader>
        <CardTitle>{m.name}</CardTitle>
      </CardHeader>
      <CardContent className='grid gap-4 md:grid-cols-[7rem_1fr_1fr]'>
        <Field className='content-start' label='Nilai akhir' name={'n_' + m.id} type='number' min={0} max={100} defaultValue={v.nilai} />
        {blok('Sangat baik dalam hal', 'b_' + m.id, baik, setBaik)}
        {blok('Perlu peningkatan dalam hal', 'p_' + m.id, kurang, setKurang)}
      </CardContent>
    </Card>
  )
}

type Baris = { uid: string; nama: string; ket: string }

function EkskulList({ rows, setRows }: { rows: Baris[]; setRows: (v: Baris[]) => void }) {
  const { db } = useData()
  const ubah = (uid: string, isi: Partial<Baris>) => setRows(rows.map((x) => (x.uid === uid ? { ...x, ...isi } : x)))

  return (
    <div className='grid gap-3'>
      <p className='text-sm font-medium'>Ekstrakurikuler</p>
      {rows.map((row, i) => {
        // nama lama yang sudah dihapus dari data master tetap ditampilkan
        const nama = [...new Set([...db.extras.map((x) => x.name), ...(row.nama ? [row.nama] : [])])]
        const pilihan = [
          ...new Set((db.extras.find((x) => x.name === row.nama)?.ket ?? '').split('\n').map((x) => x.trim()).filter(Boolean)),
        ]
        return (
          <div key={row.uid} className='grid items-start gap-2 rounded-md border p-3 md:grid-cols-[16rem_1fr_auto]'>
            <Pick value={row.nama} placeholder='Pilih kegiatan' options={nama.map((n) => [n, n])} onChange={(v) => v && ubah(row.uid, { nama: v, ket: '' })} />
            <div className='grid gap-2'>
              <Input aria-label={`Keterangan ekstrakurikuler ${i + 1}`} placeholder='Keterangan' value={row.ket} onChange={(e) => ubah(row.uid, { ket: e.target.value })} />
              {pilihan.length > 0 && (
                <Pick value='' placeholder='+ pilih keterangan' options={pilihan.map((p) => [p, p])} onChange={(v) => v && ubah(row.uid, { ket: v })} />
              )}
            </div>
            <Button type='button' variant='ghost' size='icon' aria-label={`Hapus ekstrakurikuler ${i + 1}`} onClick={() => setRows(rows.filter((x) => x.uid !== row.uid))}>
              <Trash2 className='text-destructive' />
            </Button>
          </div>
        )
      })}
      <Button type='button' variant='outline' className='justify-self-start' onClick={() => setRows([...rows, { uid: crypto.randomUUID(), nama: '', ket: '' }])}>
        <Plus /> Tambah ekstrakurikuler
      </Button>
      {!db.extras.length && <p className='text-sm text-muted-foreground'>Daftar kegiatan masih kosong. Isi dulu di menu Ekstrakurikuler.</p>}
    </div>
  )
}
