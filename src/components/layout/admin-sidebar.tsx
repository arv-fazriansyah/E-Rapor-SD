import { LogOut, ShieldCheck } from 'lucide-react'
import { logout } from '@/lib/api'
import { useLayout } from '@/context/layout-provider'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'
import { adminNav } from './data/sidebar-data'
import { NavGroup } from './nav-group'

export function AdminSidebar() {
  const { variant } = useLayout()
  return (
    <Sidebar collapsible='icon' variant={variant}>
      <SidebarHeader className='flex-row items-center group-data-[collapsible=icon]:flex-col'>
        <SidebarMenu className='min-w-0 flex-1 group-data-[collapsible=icon]:hidden'>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg'>
              <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                <ShieldCheck className='size-4' />
              </div>
              <div className='grid flex-1 text-start text-sm leading-tight'>
                <span className='truncate font-semibold'>Aplikasi Rapor</span>
                <span className='truncate text-xs'>Panel Admin</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        {adminNav.map((g) => (
          <NavGroup key={g.title} {...g} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip='Keluar' onClick={logout}>
              <LogOut /> <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
