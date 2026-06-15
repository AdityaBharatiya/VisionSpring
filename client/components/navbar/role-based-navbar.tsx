"use client"

import * as React from "react"
import { Menu, Home, LayoutDashboard, Users, Package, FileText, LogOut, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"

type UserRole = "Admin" | "Donor" | "Employee"

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface RoleBasedNavbarProps {
  userRole?: UserRole
}

const roleMenuItems: Record<UserRole, NavItem[]> = {
  Admin: [
    { name: "Home", href: "/", icon: Home },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Users", href: "/users", icon: Users },
    { name: "Outreach Program", href: "/programmes", icon: Users },
    { name: "Stocks", href: "/inventory", icon: Package },
    { name: "Requests", href: "/requests", icon: FileText },
  ],
  Donor: [
    { name: "Home", href: "/", icon: Home },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Outreach Program", href: "/programmes", icon: Users },
    { name: "Requests", href: "/requests", icon: FileText },
  ],
  Employee: [
    { name: "Home", href: "/", icon: Home },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Outreach Program", href: "/programmes", icon: Users },
  ],
}

export default function RoleBasedNavbar({ userRole = "Admin" }: RoleBasedNavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const pathname = usePathname()

  const currentMenuItems = roleMenuItems[userRole]

  const isActiveLink = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  const NavItems = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {currentMenuItems.map((item) => {
        const Icon = item.icon
        const isActive = isActiveLink(item.href)

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => mobile && setIsOpen(false)}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors
              ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }
              ${mobile ? "w-full justify-start" : ""}
            `}
          >
            <Icon className="h-4 w-4" />
            {item.name}
          </Link>
        )
      })}
    </>
  )

  const SignOutButton = ({ mobile = false }: { mobile?: boolean }) => (
    <Button
      variant={mobile ? "ghost" : "outline"}
      size="sm"
      className={`
        flex items-center gap-2 text-sm font-medium
        ${mobile ? "w-full justify-start px-3 py-2 h-auto" : ""}
      `}
      onClick={() => {
        // Handle sign out logic here
        console.log("Signing out...")
        if (mobile) setIsOpen(false)
      }}
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </Button>
  )

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <img 
              src="https://scontent.fbom61-1.fna.fbcdn.net/v/t1.6435-9/68378846_10157669265418578_3058642955343495168_n.png?_nc_cat=101&ccb=1-7&_nc_sid=a5f93a&_nc_ohc=O4ELWNE7JXgQ7kNvwFtuM4l&_nc_oc=AdlbxdooHUoaKNPnEOSMtc34Lm6K97XEXM30nPjpkJwy2TcxaUVUhgG8vP1JmOTePP8&_nc_zt=23&_nc_ht=scontent.fbom61-1.fna&_nc_gid=WcruNMfZNGsvOVtgl_chww&oh=00_AfRFPWot0RlOG1PWxcxr2c-MmjLVmj_wx6Cz2W8NQxlW6Q&oe=689A1C41"
              alt="VisionSpring Logo"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="text-xl font-bold">VisionSpring</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            <NavItems />
          </div>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {/* Role Badge */}
            <Badge variant="secondary" className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {userRole}
            </Badge>

            {/* Sign Out Button (All roles) */}
            <SignOutButton />
          </div>

          {/* Mobile Menu Button */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="flex flex-col gap-4">
                {/* Mobile Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img 
                      src="https://scontent.fbom61-1.fna.fbcdn.net/v/t1.6435-9/68378846_10157669265418578_3058642955343495168_n.png?_nc_cat=101&ccb=1-7&_nc_sid=a5f93a&_nc_ohc=O4ELWNE7JXgQ7kNvwFtuM4l&_nc_oc=AdlbxdooHUoaKNPnEOSMtc34Lm6K97XEXM30nPjpkJwy2TcxaUVUhgG8vP1JmOTePP8&_nc_zt=23&_nc_ht=scontent.fbom61-1.fna&_nc_gid=WcruNMfZNGsvOVtgl_chww&oh=00_AfRFPWot0RlOG1PWxcxr2c-MmjLVmj_wx6Cz2W8NQxlW6Q&oe=689A1C41"
                      alt="VisionSpring Logo"
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                    <span className="text-lg font-bold">VisionSpring</span>
                  </div>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {userRole}
                  </Badge>
                </div>

                {/* Mobile Navigation */}
                <div className="flex flex-col gap-2">
                  <NavItems mobile />
                </div>

                {/* Mobile Sign Out */}
                <div className="border-t pt-4">
                  <SignOutButton mobile />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  )
}
