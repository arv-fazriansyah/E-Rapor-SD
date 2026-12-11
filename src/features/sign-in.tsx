import { useState } from 'react'
import { GraduationCap, Loader2, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { login } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/password-input'

export function SignIn() {
  const [user, setUser] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await login(user, pw)
    } catch (err) {
      toast.error((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className='container grid h-svh max-w-none items-center justify-center'>
      <div className='mx-auto flex w-full flex-col justify-center space-y-2 py-8 sm:w-[400px] sm:p-8'>
        <div className='mb-4 flex items-center justify-center'>
          <GraduationCap className='me-2' />
          <h1 className='text-xl font-medium'>Aplikasi Rapor</h1>
        </div>
        <Card className='gap-4'>
          <CardHeader>
            <CardTitle className='text-lg tracking-tight'>Masuk</CardTitle>
            <CardDescription>Masuk dengan akun wali kelas Anda.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className='grid gap-3'>
              <Label htmlFor='user'>Username</Label>
              <Input id='user' value={user} onChange={(e) => setUser(e.target.value)} autoComplete='username' autoCapitalize='none' required />
              <Label htmlFor='pw'>Kata sandi</Label>
              <PasswordInput id='pw' value={pw} onChange={(e) => setPw(e.target.value)} autoComplete='current-password' required />
              <Button className='mt-2' disabled={busy}>
                {busy ? <Loader2 className='animate-spin' /> : <LogIn />}
                Masuk
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
