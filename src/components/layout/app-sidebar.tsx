import { useState } from 'react'
import { GraduationCap, KeyRound, LogOut } from 'lucide-react'
import { logout } from '@/lib/api'
import { useData } from '@/context/data-provider'
import { useLayout } from '@/context/layout-provider'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { GantiSandi } from '@/components/ganti-sandi'

export function AppSidebar() {
  const { variant } = useLayout()
  const { db } = useData()
  const [ganti, setGanti] = useState(false)
  return (
    <Sidebar collapsible='icon' variant={variant}>
      <SidebarHeader className='flex-row items-center group-data-[collapsible=icon]:flex-col'>
        <SidebarMenu className='min-w-0 flex-1 group-data-[collapsible=icon]:hidden'>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg'>
              <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                <GraduationCap className='size-4' />
              </div>
              <div className='grid flex-1 text-start text-sm leading-tight'>
                <span className='truncate font-semibold'>Aplikasi Rapor</span>
                <span className='truncate text-xs'>{db.settings.sekolah || 'Nama sekolah'}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip='Ganti kata sandi' onClick={() => setGanti(true)}>
              <KeyRound /> <span className='truncate'>{db.me.nama}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip='Keluar' onClick={logout}>
              <LogOut /> <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
      <GantiSandi open={ganti} onOpenChange={setGanti} />
    </Sidebar>
  )
}
