import { useState } from 'react'
import { useData } from '@/context/data-provider'
import { Label } from '@/components/ui/label'
import { Crud } from '@/components/crud'
import { Area, Field, Pick } from '@/components/fields'

const GRUP = ['Mata Pelajaran Wajib', 'Mata Pelajaran Pilihan', 'Muatan Lokal']

function GrupPick({ value }: { value?: string }) {
  const [v, setV] = useState(value ?? GRUP[0])
  return (
    <Label className='grid gap-2'>
      Kelompok
      <Pick name='grp' value={v} onChange={setV} options={GRUP.map((g) => [g, g])} />
    </Label>
  )
}

export function Mapel() {
  const { db } = useData()
  return (
    <Crud
      title='Mata Pelajaran'
      desc='Mata pelajaran dan tujuan pembelajaran.'
      resource='subjects'
      rows={db.subjects}
      columns={[
        ['Urutan', (r) => r.sort],
        ['Mata pelajaran', (r) => r.name],
        ['Kelompok', (r) => r.grp],
        ['Tujuan', (r) => (r.tp || '').split('\n').filter((x) => x.trim()).length],
      ]}
      fields={(r) => (
        <>
          <Field label='Mata pelajaran' name='name' defaultValue={r?.name} required />
          <GrupPick value={r?.grp} />
          <Field label='Urutan' name='sort' type='number' defaultValue={r?.sort ?? db.subjects.length + 1} />
          <Area label='Tujuan pembelajaran (satu per baris)' name='tp' rows={5} defaultValue={r?.tp} />
        </>
      )}
    />
  )
}
