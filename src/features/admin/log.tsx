import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AdminPage, useLogs, waktu } from './shared'

export function AdminLog() {
  const [cari, setCari] = useState('')
  const logs = (useLogs().data ?? []).filter((l) => `${l.aksi} ${l.detail}`.toLowerCase().includes(cari.toLowerCase()))
  return (
    <AdminPage title='Log Aktivitas' desc='300 kejadian terakhir (disimpan 90 hari).'>
      <Input placeholder='Cari aksi atau username…' value={cari} onChange={(e) => setCari(e.target.value)} className='max-w-xs' />
      <Card className='py-0'>
        <CardContent className='px-2'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Akun</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className='whitespace-nowrap text-muted-foreground'>{waktu(l.waktu)}</TableCell>
                  <TableCell className={l.aksi === 'gagal login' ? 'text-destructive' : ''}>{l.aksi}</TableCell>
                  <TableCell>{l.detail}</TableCell>
                </TableRow>
              ))}
              {!logs.length && (
                <TableRow>
                  <TableCell colSpan={3} className='h-24 text-center text-muted-foreground'>
                    Belum ada aktivitas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminPage>
  )
}
