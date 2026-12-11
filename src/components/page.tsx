import { useData } from '@/context/data-provider'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Pick } from '@/components/fields'

type PageProps = {
  title: string
  desc: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function Page({ title, desc, actions, children }: PageProps) {
  const { tahun, semester, setTahun, setSemester, daftarTahun } = useData()
  return (
    <>
      <Header fixed>
        <div className='me-auto max-sm:hidden'><Search placeholder='Cari menu' /></div>
        <Pick value={tahun} onChange={setTahun} className='w-32 max-sm:ms-auto' options={daftarTahun.map((t) => [t, t])} />
        <Pick value={semester} onChange={setSemester} className='w-32' options={[['1', 'Semester 1'], ['2', 'Semester 2']]} />
        <ThemeSwitch />
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>{title}</h2>
            <p className='text-muted-foreground'>{desc}</p>
          </div>
          <div className='flex flex-wrap gap-2'>{actions}</div>
        </div>
        {children}
      </Main>
    </>
  )
}
