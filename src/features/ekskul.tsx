import { useData } from '@/context/data-provider'
import { Crud } from '@/components/crud'
import { Area, Field } from '@/components/fields'

export function Ekskul() {
  const { db } = useData()
  return (
    <Crud
      title='Ekstrakurikuler'
      desc='Daftar kegiatan dan pilihan keterangannya.'
      resource='extras'
      rows={db.extras}
      columns={[
        ['Kegiatan', (r) => r.name],
        ['Pilihan keterangan', (r) => (r.ket || '').split('\n').filter((x) => x.trim()).length],
      ]}
      fields={(r) => (
        <>
          <Field label='Nama kegiatan' name='name' defaultValue={r?.name} required />
          <Area label='Pilihan keterangan (satu per baris)' name='ket' rows={5} defaultValue={r?.ket} />
        </>
      )}
    />
  )
}
