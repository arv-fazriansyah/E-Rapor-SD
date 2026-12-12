import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field } from '@/components/fields'
import { Page } from '@/components/page'

type FieldDef = { key: string; label: string; locked: boolean }

const FIELDS: FieldDef[] = [
  { key: 'sekolah', label: 'Nama sekolah', locked: true },
  { key: 'alamat', label: 'Alamat', locked: false },
  { key: 'kepsek', label: 'Kepala sekolah', locked: false },
  { key: 'nipKepsek', label: 'NIP kepala sekolah', locked: false },
  { key: 'tempat', label: 'Tempat tanda tangan', locked: false },
  { key: 'tanggal', label: 'Tanggal rapor', locked: false },
]

export function Sekolah() {
  const { db, refresh } = useData()
  const simpan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    // Jangan simpan 'sekolah' karena sudah dikunci oleh admin
    delete d.sekolah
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
            {FIELDS.map(({ key, label, locked }) => (
              <Field
                key={key}
                label={label}
                name={key}
                defaultValue={db.settings[key] ?? ''}
                disabled={locked}
                suffix={locked ? <Lock className='h-4 w-4 text-muted-foreground' /> : undefined}
              />
            ))}
            <Button className='justify-self-start md:col-span-2'>Simpan</Button>
          </form>
        </CardContent>
      </Card>
    </Page>
  )
}
