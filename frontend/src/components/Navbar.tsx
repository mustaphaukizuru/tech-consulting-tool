import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import Logo from '@/components/Logo'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const links = [
  { to: '/dashboard', label: 'Overview' },
  { to: '/projects', label: 'Projects' },
  { to: '/clients', label: 'Clients' },
  { to: '/time', label: 'Hours' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-wine text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 pt-3 sm:px-8 md:flex-nowrap md:pt-0">
        <Link to="/dashboard" aria-label="Jornal, overview"><Logo /></Link>
        <nav aria-label="Main" className="order-3 -mx-1 flex w-full overflow-x-auto md:order-none md:w-auto md:flex-1 md:justify-center">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('flex min-h-[48px] items-center border-b-4 px-3 font-medium transition-colors sm:px-4 md:min-h-[72px]', isActive ? 'border-apricot text-white' : 'border-transparent text-[#ecd3dc] hover:text-white')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden text-[#ecd3dc] sm:inline">{user?.fullName}</span>
          <button type="button" onClick={handleLogout} aria-label="Sign out" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-wine-dark"><LogOut size={20} /></button>
        </div>
      </div>
    </header>
  )
}
