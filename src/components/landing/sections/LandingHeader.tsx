'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Menu, ChevronRight, Target, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { ColorModeToggle } from '@/components/theme-switcher'
import { ThemeDrawer, ThemeDrawerTrigger } from '@/components/theme-drawer'

interface NavItem {
  label: string
  href: string
}

const navItems: NavItem[] = [
  { label: 'Features', href: '#features' },
  { label: 'Intelligence', href: '#smart' },
  { label: 'Roles', href: '#roles' },
  { label: 'Benefits', href: '#benefits' },
]

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'fixed left-0 right-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'border-b border-border bg-background/80 shadow-sm backdrop-blur-xl'
            : 'bg-transparent'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between lg:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 transition-transform hover:scale-105"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary lg:size-10">
                <Target className="size-5 text-white lg:size-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight lg:text-xl">
                  Canarys Vision
                </span>
                <span className="-mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Platform
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                    'after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-primary after:transition-all after:duration-300',
                    'hover:after:w-1/2'
                  )}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              {/* Theme Controls */}
              <ThemeDrawerTrigger onClick={() => setThemeDrawerOpen(true)} />
              <ColorModeToggle />

              {/* Sign In Button */}
              <Button asChild size="sm" className="gap-1.5">
                <Link href="/login">
                  Sign In
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>

            {/* Mobile Menu */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                onClick={() => setThemeDrawerOpen(true)}
              >
                <Palette className="size-4" />
              </Button>
              <ColorModeToggle />
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-9">
                    <Menu className="size-5" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] p-0">
                  <div className="flex h-full flex-col">
                    {/* Mobile Header */}
                    <div className="border-b border-border p-4">
                      <div className="flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                          <Target className="size-4 text-white" />
                        </div>
                        <span className="font-bold">Canarys Vision</span>
                      </div>
                    </div>

                    {/* Mobile Nav Links */}
                    <nav className="flex-1 p-4">
                      <div className="space-y-1">
                        {navItems.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
                          >
                            {item.label}
                          </a>
                        ))}
                      </div>
                    </nav>

                    {/* Mobile Actions */}
                    <div className="space-y-2 border-t border-border p-4">
                      <Button asChild className="w-full">
                        <Link
                          href="/login"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Sign In
                        </Link>
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Theme Drawer */}
      <ThemeDrawer
        open={themeDrawerOpen}
        onClose={() => setThemeDrawerOpen(false)}
      />
    </>
  )
}
