import { History, UserCog, Trophy, BookOpen, Building2, ClipboardPen, LayoutDashboard, School, Users } from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: Pick<SidebarData, 'navGroups'> = {
  navGroups: [
    {
      title: 'Utama',
      items: [
        { title: 'Dashboard', url: '/', icon: LayoutDashboard },
        { title: 'Isi Rapor', url: '/rapor', icon: ClipboardPen },
      ],
    },
    {
      title: 'Data Master',
      items: [
        { title: 'Murid', url: '/murid', icon: Users },
        { title: 'Kelas', url: '/kelas', icon: School },
        { title: 'Mata Pelajaran', url: '/mapel', icon: BookOpen },
        { title: 'Ekstrakurikuler', url: '/ekskul', icon: Trophy },
        { title: 'Sekolah', url: '/sekolah', icon: Building2 },
      ],
    },
  ],
}

export const adminNav: SidebarData['navGroups'] = [
  {
    title: 'Admin',
    items: [
      { title: 'Dashboard', url: '/', icon: LayoutDashboard },
      { title: 'Akun Wali Kelas', url: '/akun', icon: UserCog },
      { title: 'Log Aktivitas', url: '/log', icon: History },
    ],
  },
]
