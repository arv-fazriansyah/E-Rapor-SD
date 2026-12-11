import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/fields'
import { Page } from '@/components/page'

const FIELDS = [
  ['sekolah', 'Nama sekolah'],
  ['alamat', 'Alamat'],
  ['kepsek', 'Kepala sekolah'],
  ['nipKepsek', 'NIP kepala sekolah'],
  ['tempat', 'Tempat tanda tangan'],
  ['tanggal', 'Tanggal rapor'],
]

export function Sekolah() {
  const { db, refresh } = useData()
  const simpan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    try {
      await api('settings', 'PUT', d)
      toast.success('Tersimpan')
      await refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }
  return (
    <Page title='Sekolah' desc='Identitas sekolah yang tampil di rapor.'>
      <Card>
        <CardContent>
          <form onSubmit={simpan} className='grid gap-4 md:grid-cols-2'>
            {FIELDS.map(([k, label]) => (
              <Field key={k} label={label} name={k} defaultValue={db.settings[k] ?? ''} />
            ))}
            <Button className='justify-self-start md:col-span-2'>Simpan</Button>
          </form>
        </CardContent>
      </Card>
    </Page>
  )
}
