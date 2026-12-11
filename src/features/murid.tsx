import { useState } from 'react'
import { Upload } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Crud } from '@/components/crud'
import { Area, Field, Pick } from '@/components/fields'

function KelasPick({ value }: { value?: string }) {
  const { kelas } = useData()
  const [v, setV] = useState(value ?? '')
  return (
    <Label className='grid gap-2'>
      Kelas
      <Pick name='class_id' value={v} onChange={setV} placeholder='Pilih kelas' options={kelas.map((c) => [String(c.id), c.name])} />
    </Label>
  )
}

export function Murid() {
  const { db, murid, tahun, refresh } = useData()
  const [impor, setImpor] = useState(false)

  const kirim = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (!d.class_id) return toast.error('Pilih kelas dulu')
    const items = d.list
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => {
        const [name, nis = '', nisn = ''] = l.split(/[;\t]/).map((s) => s.trim())
        return { name, nis, nisn, class_id: d.class_id }
      })
    try {
      await api('students', 'POST', items)
      toast.success(`${items.length} murid ditambahkan`)
      setImpor(false)
      await refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <>
      <Crud
        title='Murid'
        desc={`Murid tahun ajaran ${tahun}.`}
        resource='students'
        rows={murid}
        actions={
          <Button variant='outline' onClick={() => setImpor(true)}>
            <Upload /> Impor
          </Button>
        }
        columns={[
          ['Nama', (r) => r.name],
          ['NIS', (r) => r.nis],
          ['NISN', (r) => r.nisn],
          ['Kelas', (r) => db.classes.find((c) => c.id === Number(r.class_id))?.name],
        ]}
        fields={(r) => (
          <>
            <Field label='Nama murid' name='name' defaultValue={r?.name} required />
            <Field label='NIS' name='nis' defaultValue={r?.nis} />
            <Field label='NISN' name='nisn' defaultValue={r?.nisn} />
            <KelasPick value={r ? String(r.class_id) : ''} />
          </>
        )}
      />
      <Dialog open={impor} onOpenChange={setImpor}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Impor banyak murid</DialogTitle>
            <DialogDescription>Satu murid per baris: Nama;NIS;NISN (bisa ditempel dari Excel).</DialogDescription>
          </DialogHeader>
          <form onSubmit={kirim} className='grid gap-4'>
            <KelasPick />
            <Area label='Daftar murid' name='list' rows={6} required />
            <Button>Impor</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
