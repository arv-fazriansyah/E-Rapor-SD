import { useData } from '@/context/data-provider'
import { Crud } from '@/components/crud'
import { Field } from '@/components/fields'

export function Kelas() {
  const { db, kelas, tahun } = useData()
  return (
    <Crud
      title='Kelas'
      desc={`Kelas Anda pada tahun ajaran ${tahun}.`}
      resource='classes'
      rows={kelas}
      columns={[
        ['Nama kelas', (r) => r.name],
        ['Fase', (r) => r.fase],
        ['Wali kelas', (r) => r.wali],
        ['NIP', (r) => r.nip],
      ]}
      fields={(r) => (
        <>
          <input type='hidden' name='tahun' value={tahun} />
          <Field label='Nama kelas' name='name' defaultValue={r?.name} placeholder='Kelas 5 B' required />
          <Field label='Fase' name='fase' defaultValue={r?.fase} />
          <Field label='Wali kelas' name='wali' defaultValue={r?.wali ?? db.me.nama} />
          <Field label='NIP wali kelas' name='nip' defaultValue={r?.nip ?? db.me.nip} />
        </>
      )}
    />
  )
}
