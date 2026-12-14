import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/Navbar'
import {
    Database,
    FileSpreadsheet,
    GitMerge,
    MapPin,
    ArrowRight,
    CheckCircle2,
} from 'lucide-react'

export default function Landing() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Hero */}
            <section className="max-w-5xl mx-auto px-6 py-16 text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    Centralisation des ouvrages hydrauliques ruraux
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                    La plateforme DHR consolide les données de multiples sources
                    (ONEP, SODECI, UNICEF, BAD, État de Côte d'Ivoire) pour offrir
                    une vision unifiée des points d'eau en zone rurale.
                </p>
                <Link to="/login">
                    <Button size="lg">
                        Accéder à la plateforme
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </Link>
            </section>

            {/* Pipeline */}
            <section className="max-w-5xl mx-auto px-6 py-12">
                <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                    Comment ça marche ?
                </h2>
                <div className="grid md:grid-cols-4 gap-6">
                    <Step
                        icon={<FileSpreadsheet className="w-6 h-6" />}
                        step="1"
                        title="Import"
                        description="Lecture des fichiers Excel multi-sources, détection des feuilles et des entêtes."
                    />
                    <Step
                        icon={<Database className="w-6 h-6" />}
                        step="2"
                        title="Ingestion"
                        description="Parsing, normalisation des coordonnées, stockage des données brutes en JSONB."
                    />
                    <Step
                        icon={<GitMerge className="w-6 h-6" />}
                        step="3"
                        title="Rapprochement"
                        description="Résolution des localités (exact, alias, trigram) et marquage des lignes non résolues."
                    />
                    <Step
                        icon={<MapPin className="w-6 h-6" />}
                        step="4"
                        title="Consolidation"
                        description="Création d'ouvrages uniques et dédoublonnés, prêts à être cartographiés."
                    />
                </div>
            </section>

            {/* Fonctionnalités */}
            <section className="max-w-5xl mx-auto px-6 py-12">
                <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                    Fonctionnalités clés
                </h2>
                <div className="grid md:grid-cols-3 gap-6">
                    <Feature
                        icon={<MapPin className="w-5 h-5" />}
                        title="Cartographie"
                        description="Visualisation des ouvrages sur fond satellite, avec filtres et popups."
                    />
                    <Feature
                        icon={<FileSpreadsheet className="w-5 h-5" />}
                        title="Export Excel / CSV"
                        description="Export filtré des ouvrages consolidés, avec feuille Synthèse des KPI."
                    />
                    <Feature
                        icon={<CheckCircle2 className="w-5 h-5" />}
                        title="Suivi qualité"
                        description="Tableau de bord par fichier : lignes OK, non résolues, invalides, rejetées."
                    />
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t bg-white mt-12">
                <div className="max-w-5xl mx-auto px-6 py-6 text-center text-sm text-gray-500">
                    © {new Date().getFullYear()} Direction de l'Hydraulique Rurale — Côte d'Ivoire
                </div>
            </footer>
        </div>
    )
}

function Step({
                  icon,
                  step,
                  title,
                  description,
              }: {
    icon: React.ReactNode
    step: string
    title: string
    description: string
}) {
    return (
        <div className="bg-white p-6 rounded-lg border text-center">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                {icon}
            </div>
            <div className="text-xs font-medium text-blue-600 mb-1">Étape {step}</div>
            <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
        </div>
    )
}

function Feature({
                     icon,
                     title,
                     description,
                 }: {
    icon: React.ReactNode
    title: string
    description: string
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                {icon}
            </div>
            <div>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-600">{description}</p>
            </div>
        </div>
    )
}