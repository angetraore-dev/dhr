import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { FileText, Map, List, Activity, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getJwt } from '@/lib/api'

import Fichiers from '@/pages/Fichiers'
import Mapping from '@/pages/Mapping'
import Carte from '@/pages/Carte'
import Liste from '@/pages/Liste'
import Qualite from '@/pages/Qualite'
import Parametres from '@/pages/Parametres'
import Login from '@/pages/Login'
import Landing from "@/pages/Landing.tsx";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 30_000,
        },
    },
})

const NAV = [
    { path: '/fichiers', label: 'Fichiers', icon: FileText },
    { path: '/carte', label: 'Carte', icon: Map },
    { path: '/liste', label: 'Liste', icon: List },
    { path: '/qualite', label: 'Qualité', icon: Activity },
    { path: '/parametres', label: 'Paramètres', icon: Settings },
]

function Layout({ children }: { children: React.ReactNode }) {
    const location = useLocation()

    return (
        <div className="min-h-screen flex flex-col">
            <header className="border-b bg-white px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-lg font-bold text-gray-900">DHR</h1>
                    <span className="text-xs text-gray-500">
                        Centralisation des ouvrages hydrauliques ruraux
                    </span>
                </div>
            </header>

            <div className="flex flex-1">
                <aside className="w-56 border-r bg-gray-50 p-4">
                    <nav className="space-y-1">
                        {NAV.map(({ path, label, icon: Icon }) => {
                            const active = location.pathname.startsWith(path)
                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    className={cn(
                                        'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition',
                                        active
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-700 hover:bg-gray-100',
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </Link>
                            )
                        })}
                    </nav>
                </aside>

                <main className="flex-1 p-6">{children}</main>
            </div>
        </div>
    )
}

// --- Protection des routes ---
function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const jwt = getJwt()
    const location = useLocation()
    if (!jwt) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }
    return <Layout>{children}</Layout>
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Routes>
                    {/* Route publique (hors layout) */}
                    <Route path="/" element={<Landing />} />

                    <Route path="/login" element={<Login />} />

                    {/* Routes protégées (dans le layout) */}
                    <Route
                        path="/"
                        element={
                            <ProtectedLayout>
                                <Navigate to="/fichiers" replace />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/fichiers"
                        element={
                            <ProtectedLayout>
                                <Fichiers />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/fichiers/:id/mapping"
                        element={
                            <ProtectedLayout>
                                <Mapping />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/carte"
                        element={
                            <ProtectedLayout>
                                <Carte />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/liste"
                        element={
                            <ProtectedLayout>
                                <Liste />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/qualite"
                        element={
                            <ProtectedLayout>
                                <Qualite />
                            </ProtectedLayout>
                        }
                    />
                    <Route
                        path="/parametres"
                        element={
                            <ProtectedLayout>
                                <Parametres />
                            </ProtectedLayout>
                        }
                    />
                </Routes>
                <Toaster position="top-right" richColors />
            </BrowserRouter>
        </QueryClientProvider>
    )
}