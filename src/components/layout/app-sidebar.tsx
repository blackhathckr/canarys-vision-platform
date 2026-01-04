"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  IconDashboard,
  IconEye,
  IconFileDescription,
  IconInnerShadowTop,
  IconListDetails,
  IconUsers,
  IconAlertTriangle,
  IconCalendarEvent,
  IconPhoto,
  IconTarget,
  IconBinaryTree,
} from "@tabler/icons-react"

import { NavMain } from "@/components/layout/nav-main"
import { NavDocuments } from "@/components/layout/nav-documents"
import { NavUser } from "@/components/layout/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { UserRole } from "@/lib/constants/roles"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user?: {
    id: string
    email: string
    firstName: string
    lastName: string
    avatar?: string | null
    role: UserRole
  }
}

// Navigation items for the main section
const navMain = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: IconDashboard,
  },
  {
    title: "Visions",
    url: "/visions",
    icon: IconEye,
  },
  {
    title: "Activities",
    url: "/activities",
    icon: IconListDetails,
  },
  {
    title: "Teams",
    url: "/teams",
    icon: IconUsers,
  },
  {
    title: "Reviews",
    url: "/reviews",
    icon: IconCalendarEvent,
  },
  {
    title: "Challenges",
    url: "/challenges",
    icon: IconAlertTriangle,
  },
  {
    title: "Ishikawa",
    url: "/fishbone",
    icon: IconBinaryTree,
  },
  {
    title: "Risks",
    url: "/risks",
    icon: IconTarget,
  },
]

// Navigation items for documents and gallery
const navDocuments = [
  {
    name: "Documents",
    url: "/documents",
    icon: IconFileDescription,
  },
  {
    name: "Gallery",
    url: "/gallery",
    icon: IconPhoto,
  },
]

// Admin navigation items (only for executives)
const navAdmin = [
  {
    title: "User Management",
    url: "/users",
    icon: IconUsers,
  },
]

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const pathname = usePathname()

  // Check if user is an executive
  const isExecutive = user?.role && ['CEO', 'COO', 'CIO', 'CTO'].includes(user.role)

  // Format user data for NavUser component
  const userData = user ? {
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    avatar: user.avatar || undefined,
    role: user.role,
  } : {
    name: "Guest",
    email: "guest@example.com",
    avatar: undefined,
  }

  // Add active state to nav items
  const navMainWithActive = navMain.map((item) => ({
    ...item,
    isActive: pathname === item.url || pathname?.startsWith(`${item.url}/`),
  }))

  // Combine admin nav if user is executive
  const finalNavMain = isExecutive
    ? [...navMainWithActive, ...navAdmin.map((item) => ({
        ...item,
        isActive: pathname === item.url || pathname?.startsWith(`${item.url}/`),
      }))]
    : navMainWithActive

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/dashboard">
                <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
                  <IconInnerShadowTop className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Canarys Vision</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Platform
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={finalNavMain} />
        <NavDocuments items={navDocuments} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
