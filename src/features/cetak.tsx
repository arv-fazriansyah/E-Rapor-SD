import { useState } from 'react'
import { Printer } from 'lucide-react'
import { cetakRapor } from '@/lib/print'
import { useData } from '@/context/data-provider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Pick } from '@/components/fields'
import { Page } from '@/components/page'

export function Cetak() {
  const data = useData()
  const { reports, kelas, murid: semua, tahun } = data
  const [pilihKelas, setKelas] = useState('')
  const [dipilih, setDipilih] = useState<string[]>([])
  // wali kelas dengan satu kelas tidak perlu memilih
  const kelasId = kelas.some((c) => String(c.id) === pilihKelas) ? pilihKelas : kelas.length === 1 ? String(kelas[0].id) : ''
  const murid = semua.filter((s) => String(s.class_id) === kelasId)
  const semuaTerpilih = murid.length > 0 && dipilih.length === murid.length

  const gantiKelas = (v: string) => {
    setKelas(v)
    setDipilih([])
  }
  const centang = (id: string, on: boolean) => setDipilih(on ? [...dipilih, id] : dipilih.filter((x) => x !== id))
  const pilihSemua = (on: boolean) => setDipilih(on ? murid.map((s) => String(s.id)) : [])
  const cetak = () => cetakRapor(murid.filter((s) => dipilih.includes(String(s.id))), data)

  return (
    <Page
      title='Cetak Rapor'
      desc='Pilih murid yang rapornya sudah selesai, lalu cetak atau simpan sebagai PDF.'
      actions={
        <Button disabled={!dipilih.length} onClick={cetak}>
          <Printer /> Cetak terpilih ({dipilih.length})
        </Button>
      }
    >
      <div className='max-w-xs'>
        <Pick value={kelasId} onChange={gantiKelas} placeholder='Pilih kelas' options={kelas.map((c) => [String(c.id), c.name])} />
      </div>
      {!kelas.length ? (
        <p className='text-sm text-muted-foreground'>Belum ada kelas di tahun ajaran {tahun}. Tambah dulu di menu Kelas.</p>
      ) : !murid.length ? (
        <p className='text-sm text-muted-foreground'>Belum ada murid di kelas ini.</p>
      ) : (
        <Card className='py-0'>
          <CardContent className='px-2'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-10'>
                    <Checkbox
                      aria-label='Pilih semua murid'
                      checked={semuaTerpilih}
                      onCheckedChange={(v) => pilihSemua(v === true)}
                    />
                  </TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>NIS</TableHead>
                  <TableHead>Status rapor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {murid.map((s) => {
                  const id = String(s.id)
                  return (
                    <TableRow key={id}>
                      <TableCell>
                        <Checkbox
                          aria-label={`Pilih ${s.name}`}
                          checked={dipilih.includes(id)}
                          onCheckedChange={(v) => centang(id, v === true)}
                        />
                      </TableCell>
                      <TableCell>{s.name}</TableCell>
                      <TableCell>{s.nis}</TableCell>
                      <TableCell>
                        <Badge variant={reports[id] ? 'default' : 'secondary'}>{reports[id] ? 'Sudah diisi' : 'Belum diisi'}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </Page>
  )
}
