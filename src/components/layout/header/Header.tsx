import { useEffect, useRef, useState, type Ref } from "react"
import { useLocation } from "react-router-dom"
import { Menu, Search } from "lucide-react"
import { SearchBar } from "./SearchBar"
import { NotificationsDropdown } from "./NotificationsDropdown"
import { ProfileDropdown } from "./ProfileDropdown"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

interface HeaderProps {
  user: { name: string; email: string; avatar_url?: string | null; role?: string }
  menuButtonRef?: Ref<HTMLButtonElement>
  menuOpen?: boolean
  onMenuClick?: () => void
  onProfileClick?: () => void
  onSettingsClick?: () => void
  onLogout: () => void
}

export function Header({ user, menuButtonRef, menuOpen, onMenuClick, onProfileClick, onSettingsClick, onLogout }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  useEffect(() => { setSearchOpen(false) }, [location.pathname, location.search])

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between gap-2 border-b border-[#e5e7eb] bg-white px-3 sm:px-4 lg:left-[250px] lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          {onMenuClick && (
            <Button ref={menuButtonRef} aria-expanded={menuOpen} aria-controls="main-navigation" variant="ghost" size="icon" onClick={onMenuClick} className="shrink-0 lg:hidden" aria-label="Ouvrir le menu">
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <Button ref={searchButtonRef} variant="ghost" size="icon" className="shrink-0 sm:hidden" aria-label="Rechercher événements et invités" onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </Button>
          <div className="hidden min-w-0 flex-1 sm:block"><SearchBar /></div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NotificationsDropdown />
          <div className="mx-1 hidden h-8 w-px bg-[#e5e7eb] md:block" />
          <ProfileDropdown user={user} onLogout={onLogout} onProfileClick={onProfileClick} onSettingsClick={onSettingsClick} />
        </div>
      </header>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-xl" onCloseAutoFocus={(event) => { event.preventDefault(); searchButtonRef.current?.focus() }}>
          <DialogHeader>
            <DialogTitle>Rechercher</DialogTitle>
            <DialogDescription>Recherchez un événement ou un invité avec au moins deux caractères.</DialogDescription>
          </DialogHeader>
          <SearchBar expanded onNavigate={() => setSearchOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
