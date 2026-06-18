"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  UserCog,
  BarChart3,
  FileText,
  CheckSquare,
  Calendar,
  MessageCircle,
  Bell,
  Coffee,
  Menu,
  X,
  Upload,
  Settings,
  LogOut,
  Cog,
  Sparkles,
  Grid3x3,
  Brain,
  Newspaper,
  Images,
  Megaphone,
  Terminal,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useState, useEffect } from "react"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Centro de Comando", href: "/command-center", icon: Terminal },
  { name: "Informe Ejecutivo", href: "/briefing", icon: Newspaper },
  { name: "Employees", href: "/employees", icon: UserCog },
  { name: "Scheduling Rules", href: "/rules", icon: Cog },
  { name: "Staff Scheduling", href: "/staff", icon: Users },
  { name: "Demand Matrix", href: "/demand-matrix", icon: Grid3x3 },
  { name: "Demand Intelligence", href: "/demand-intelligence", icon: Brain },
  { name: "Generar Horario", href: "/schedule-generator", icon: Sparkles },
  { name: "Sales Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Weekly Reports", href: "/reports", icon: FileText },
  { name: "Biblioteca de Assets", href: "/brand-assets", icon: Images },
  { name: "Planificador de Marketing", href: "/marketing", icon: Megaphone },
  { name: "Executive Task Center", href: "/tasks", icon: CheckSquare },
  { name: "Personal Calendar", href: "/calendar", icon: Calendar },
  { name: "Telegram Assistant", href: "/telegram", icon: MessageCircle },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formattedDate, setFormattedDate] = useState("")
  
  useEffect(() => {
    setFormattedDate(new Date().toLocaleDateString("es-AR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }))
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Coffee className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Café Martínez</h1>
            <p className="text-xs text-muted-foreground">Río Gallegos</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Upload Section */}
        <div className="border-t border-border p-4">
          <div className="rounded-lg bg-secondary p-4">
            <div className="flex items-center gap-3 mb-3">
              <Upload className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Quick Upload</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Drop Excel or PDF files here
            </p>
            <Button size="sm" variant="secondary" className="w-full">
              Browse Files
            </Button>
          </div>
        </div>

        {/* User */}
        <div className="border-t border-border p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-secondary transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback className="bg-accent text-accent-foreground text-xs">LS</AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">Lucas Spitaleri</p>
                  <p className="text-xs text-muted-foreground">Director</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Coffee className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">Café Martínez</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-medium text-accent-foreground flex items-center justify-center">
              3
            </span>
          </Button>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <div className="flex h-16 items-center justify-between border-b border-border px-6">
                <span className="font-semibold text-foreground">Menu</span>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <nav className="flex-1 space-y-1 px-3 py-4">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
              <div className="border-t border-border p-4">
                <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder-avatar.jpg" />
                    <AvatarFallback className="bg-accent text-accent-foreground text-xs">LS</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Lucas Spitaleri</p>
                    <p className="text-xs text-muted-foreground">Director</p>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Desktop Header */}
      <header className="fixed inset-x-0 top-0 z-40 hidden h-16 items-center justify-between border-b border-border bg-card px-6 lg:flex lg:left-64">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {navigation.find((item) => item.href === pathname)?.name || "Dashboard"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {formattedDate}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-medium text-accent-foreground flex items-center justify-center">
              3
            </span>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pl-64 pt-16">
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
