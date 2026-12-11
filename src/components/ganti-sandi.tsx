import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field } from '@/components/fields'

export function GantiSandi({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const kirim = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await api('password', 'PUT', Object.fromEntries(new FormData(e.currentTarget)))
      toast.success('Kata sandi diganti')
      onOpenChange(false)
    } catch (err) {
      toast.error((err as Error).message)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Ganti kata sandi</DialogTitle>
        </DialogHeader>
        <form onSubmit={kirim} className='grid gap-4'>
          <Field label='Kata sandi lama' name='lama' type='password' autoComplete='current-password' required />
          <Field label='Kata sandi baru (min. 8 karakter)' name='baru' type='password' autoComplete='new-password' minLength={8} required />
          <Button>Simpan</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
