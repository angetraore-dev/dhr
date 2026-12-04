// Parametres.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Copy, Trash2, Save, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { setJwt, getJwt } from '@/lib/api'
import { Button } from '@/components/ui/button'

const API_KEY = import.meta.env.VITE_API_KEY || 'dhr_dev_read_key_change_me'

/** Décode la date d'expiration d'un JWT (si possible). */
function getJwtExpiration(jwt: string): string | null {
    try {
        const payload = JSON.parse(atob(jwt.split('.')[1]))
        if (payload.exp) {
            const date = new Date(payload.exp * 1000)
            return date.toLocaleString('fr-FR')
        }
    } catch {
        // JWT invalide ou non décodable
    }
    return null
}

export default function Parametres() {
    const [jwt, setJwtLocal] = useState(getJwt() || '')
    const [showJwt, setShowJwt] = useState(false)
    const [showApiKey, setShowApiKey] = useState(false)
    const navigate = useNavigate()

    const expiration = jwt ? getJwtExpiration(jwt) : null

    const handleSave = () => {
        setJwt(jwt.trim() || null)
        toast.success(jwt.trim() ? 'JWT sauvegardé' : 'JWT supprimé')
    }

    const handleDelete = () => {
        if (!confirm('Supprimer le JWT ? Les écritures seront bloquées.')) return
        setJwt(null)
        setJwtLocal('')
        toast.success('JWT supprimé')
    }

    const handleLogout = () => {
        if (!confirm('Se déconnecter ?')) return
        setJwt(null)
        setJwtLocal('')
        toast.success('Déconnecté')
        navigate('/login')
    }

    const handleCopyApiKey = async () => {
        try {
            await navigator.clipboard.writeText(API_KEY)
            toast.success('API key copiée')
        } catch {
            toast.error('Impossible de copier')
        }
    }

    return (
        <div className="max-w-2xl space-y-4">
            <h2 className="text-xl font-bold">Paramètres</h2>

            {/* JWT (écriture) */}
            <div className="border rounded-lg p-4 bg-white space-y-3">
                <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium">
                        JWT (écriture)
                    </label>
                    {jwt && expiration && (
                        <span className="text-xs text-gray-500">
                            Expire : {expiration}
                        </span>
                    )}
                </div>

                <div className="relative">
                    <textarea
                        className="w-full border rounded p-2 pr-10 text-sm font-mono"
                        rows={4}
                        value={jwt}
                        onChange={(e) => setJwtLocal(e.target.value)}
                        placeholder="Collez le JWT ici (généré via: docker compose exec backend python -c ...)"
                        style={{
                            WebkitTextSecurity: showJwt ? 'none' : 'disc',
                        } as React.CSSProperties}
                    />
                    <button
                        type="button"
                        onClick={() => setShowJwt((v) => !v)}
                        className="absolute top-2 right-2 p-1 text-gray-500 hover:text-gray-700"
                        title={showJwt ? 'Masquer' : 'Afficher'}
                    >
                        {showJwt ? (
                            <EyeOff className="w-4 h-4" />
                        ) : (
                            <Eye className="w-4 h-4" />
                        )}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <Button onClick={handleSave} size="sm">
                        <Save className="w-4 h-4 mr-1.5" />
                        Sauvegarder
                    </Button>
                    {jwt && (
                        <Button
                            onClick={handleDelete}
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                        >
                            <Trash2 className="w-4 h-4 mr-1.5" />
                            Supprimer le JWT
                        </Button>
                    )}
                    <Button onClick={handleLogout} variant="outline" size="sm">
                        <LogOut className="w-4 h-4 mr-1.5" />
                        Se déconnecter
                    </Button>
                </div>

                <p className="text-xs text-gray-500">
                    Le JWT est stocké dans <code>localStorage</code> et n'est
                    utilisé que pour les opérations d'écriture (POST, PUT).
                </p>
            </div>

            {/* API key (lecture) */}
            <div className="border rounded-lg p-4 bg-white space-y-3">
                <label className="block text-sm font-medium">
                    API key (lecture)
                </label>
                <div className="flex items-center gap-2">
                    <code className="flex-1 border rounded p-2 text-sm font-mono bg-gray-50">
                        {showApiKey
                            ? API_KEY
                            : '•'.repeat(Math.min(API_KEY.length, 32))}
                    </code>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowApiKey((v) => !v)}
                    >
                        {showApiKey ? (
                            <EyeOff className="w-4 h-4" />
                        ) : (
                            <Eye className="w-4 h-4" />
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyApiKey}
                    >
                        <Copy className="w-4 h-4" />
                    </Button>
                </div>
                <p className="text-xs text-gray-500">
                    L'API key est utilisée pour les opérations de lecture
                    (GET). Elle est injectée automatiquement par{' '}
                    <code>lib/api.ts</code>.
                </p>
            </div>
        </div>
    )
}