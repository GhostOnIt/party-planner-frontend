import { useState, useRef, useEffect } from "react"
import { ChevronDown, LogOut, User, Settings, Globe } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { cn, resolveUrl } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useCurrentSubscription } from "@/hooks/useSubscription"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ProfileDropdownProps {
  user: {
    name: string
    email: string
    avatar_url?: string | null
    role?: string
  }
  onLogout: () => void
  onProfileClick?: () => void
  onSettingsClick?: () => void
}

export function ProfileDropdown({ user, onLogout, onProfileClick, onSettingsClick }: ProfileDropdownProps) {
  const [showProfile, setShowProfile] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const navigate = useNavigate()
  const profileRef = useRef<HTMLDivElement>(null)

  const { data: subscriptionData } = useCurrentSubscription()
  const subscription = subscriptionData?.subscription
  const quota = subscriptionData?.quota

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Get user initials
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  // Get plan name
  const getPlanName = (planType: string | null | undefined) => {
    if (!planType) return "Aucun plan"
    if (planType === "essai-gratuit") return "Essai Gratuit"
    if (planType === "pro") return "Plan PRO"
    if (planType === "agence") return "Plan Agence"
    if (planType === "starter") return "Plan Starter"
    return planType.toUpperCase()
  }
  const planName = getPlanName(subscription?.plan_type)
  const isAdmin = user.role === 'admin'

  const eventsRemaining = quota?.remaining ?? 0
  const isUnlimited = quota?.is_unlimited ?? false

  const handleProfileClick = () => {
    if (onProfileClick) {
      onProfileClick()
    } else {
      navigate("/profile")
    }
    setShowProfile(false)
  }

  const handleSettingsClick = () => {
    if (onSettingsClick) {
      onSettingsClick()
    } else {
      navigate("/settings")
    }
    setShowProfile(false)
  }

  const handlePublicSiteClick = () => {
    navigate("/")
    setShowProfile(false)
  }

  const handleLogoutConfirm = () => {
    setShowLogoutDialog(false)
    setShowProfile(false)
    onLogout()
  }

  return (
    <div className="relative" ref={profileRef} onKeyDown={(event) => { if (event.key === "Escape") { setShowProfile(false); profileRef.current?.querySelector("button")?.focus() } }}>
      <button
        aria-label="Menu du compte"
        aria-expanded={showProfile}
        onClick={() => setShowProfile(!showProfile)}
        className={cn(
          "flex min-h-11 items-center gap-2 p-1.5 sm:pr-3 rounded-xl transition-all duration-200",
          showProfile ? "bg-[#f3f4f6]" : "hover:bg-[#f3f4f6]",
        )}
      >
        <Avatar className="h-9 w-9 rounded-xl overflow-hidden shrink-0">
          <AvatarImage src={resolveUrl(user.avatar_url)} alt={user.name} className="object-cover" />
          <AvatarFallback className="rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-sm font-semibold text-white">
            {initials || "U"}
          </AvatarFallback>
        </Avatar>
        <div className="hidden min-w-0 max-w-36 sm:block text-left">
          <p className="truncate text-sm font-medium text-[#1a1a2e]">{user.name}</p>
          <p className="text-xs text-[#9ca3af]">{isAdmin ? 'Admin' : planName}</p>
        </div>
        <ChevronDown className={cn("w-4 h-4 text-[#9ca3af] transition-transform", showProfile && "rotate-180")} />
      </button>

      {showProfile && (
        <div className="fixed right-4 top-20 w-64 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 bg-white rounded-2xl shadow-xl border border-[#e5e7eb] overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-b border-[#e5e7eb] bg-gradient-to-br from-[#4F46E5]/5 to-[#7C3AED]/5">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 rounded-xl overflow-hidden shrink-0">
                <AvatarImage src={resolveUrl(user.avatar_url)} alt={user.name} className="object-cover" />
                <AvatarFallback className="rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-lg font-semibold text-white">
                  {initials || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-[#1a1a2e]">{user.name}</p>
                <p className="break-all text-xs text-[#9ca3af]">{user.email}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-medium bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white rounded-full">
                {isAdmin ? 'Admin' : planName}
              </span>
              <span className="text-xs text-[#9ca3af]">
                {isAdmin ? 'Accès total' : (isUnlimited ? "Illimité" : `${eventsRemaining} événements restants`)}
              </span>
            </div>
          </div>
          <div className="p-2">
            <button
              onClick={handleProfileClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1a1a2e] transition-colors"
            >
              <User className="w-4 h-4" />
              Mon profil
            </button>
            <button
              onClick={handleSettingsClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1a1a2e] transition-colors"
            >
              <Settings className="w-4 h-4" />
              Paramètres
            </button>
            <button
              onClick={handlePublicSiteClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1a1a2e] transition-colors"
            >
              <Globe className="w-4 h-4" />
              Voir le site public
            </button>
          </div>
          <div className="p-2 border-t border-[#e5e7eb]">
            <button
              onClick={() => {
                setShowLogoutDialog(true)
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#EF4444] hover:bg-[#FEF2F2] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      )}

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Déconnexion</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir vous déconnecter ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogoutConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Se déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

