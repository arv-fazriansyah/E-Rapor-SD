import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { useData } from '@/context/data-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Page } from '@/components/page'

type Row = { id: number; name: string }
type Props<T extends Row> = {
  title: string
  desc: string
  resource: string
  rows: T[]
  columns: [string, (row: T) => React.ReactNode][]
  fields: (row?: T) => React.ReactNode
  actions?: React.ReactNode
}

export function Crud<T extends Row>({ title, desc, resource, rows, columns, fields, actions }: Props<T>) {
  const { refresh } = useData()
  const [edit, setEdit] = useState<{ row?: T } | null>(null)
  const [hapus, setHapus] = useState<T | null>(null)
  const [cari, setCari] = useState('')
  const tampil = rows.filter((r) => r.name.toLowerCase().includes(cari.toLowerCase()))

  const run = async (fn: () => Promise<unknown>, pesan: string, done: () => void) => {
    try {
      await fn()
      done()
      toast.success(pesan)
      await refresh()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  const simpan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    const id = edit?.row?.id
    run(() => api(resource + (id ? '/' + id : ''), id ? 'PUT' : 'POST', body), 'Tersimpan', () => setEdit(null))
  }

  return (
    <Page
      title={title}
      desc={desc}
      actions={
        <>
          {actions}
          <Button onClick={() => setEdit({})}>
            <Plus /> Tambah
          </Button>
        </>
      }
    >
      <Input placeholder='Cari nama…' value={cari} onChange={(e) => setCari(e.target.value)} className='max-w-xs' />
      <Card className='py-0'>
        <CardContent className='px-2'>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(([h]) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
                <TableHead className='w-24 text-end'>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tampil.map((row) => (
                <TableRow key={row.id}>
                  {columns.map(([h, cell]) => (
                    <TableCell key={h}>{cell(row)}</TableCell>
                  ))}
                  <TableCell className='text-end'>
                    <Button variant='ghost' size='icon' aria-label={`Ubah ${row.name}`} onClick={() => setEdit({ row })}>
                      <Pencil />
                    </Button>
                    <Button variant='ghost' size='icon' aria-label={`Hapus ${row.name}`} onClick={() => setHapus(row)}>
                      <Trash2 className='text-destructive' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!tampil.length && (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} className='h-24 text-center text-muted-foreground'>
                    Belum ada data.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent aria-describedby={undefined} className='max-h-[90svh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>{edit?.row ? 'Ubah' : 'Tambah'} data</DialogTitle>
          </DialogHeader>
          <form onSubmit={simpan} className='grid gap-4'>
            {edit && fields(edit.row)}
            <DialogFooter>
              <Button>Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!hapus}
        onOpenChange={(o) => !o && setHapus(null)}
        title='Hapus data?'
        desc={`"${hapus?.name}" akan dihapus permanen.`}
        cancelBtnText='Batal'
        confirmText='Hapus'
        destructive
        handleConfirm={() => run(() => api(`${resource}/${hapus!.id}`, 'DELETE'), 'Terhapus', () => setHapus(null))}
      />
    </Page>
  )
}
