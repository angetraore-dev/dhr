import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NavbarProps {
    showLogin?: boolean
}

export function Navbar({ showLogin = true }: NavbarProps) {
    const location = useLocation()
    const isHome = location.pathname === '/'

    return (
        <header className="border-b bg-white">
            <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-900">
                                            <img src="/logo-minhas.jpeg" alt="DHR" className="h-8 w-auto" />

                    </span>
                    <span className="text-xs text-gray-500 hidden sm:inline">
                        Direction de l'Hydraulique Rurale
                    </span>
                </Link>

                <div className="flex items-center gap-3">
                    {/* Lien Accueil (masqué si on est déjà sur la page d'accueil) */}
                    {!isHome && (
                        <Link
                            to="/"
                            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition"
                        >
                            <Home className="w-4 h-4" />
                            Accueil
                        </Link>
                    )}

                    {/* Bouton "Se connecter" (conditionnel) */}
                    {showLogin && (
                        <Link to="/login">
                            <Button size="sm">
                                Se connecter <ArrowRight className="w-4 h-4 ml-1.5" />
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    )
}