/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente Principal App
 *  Archivo: src/App.jsx
 *
 *  Estructura principal de la aplicación:
 *  - Navbar fija superior
 *  - Sección Hero con gradiente animado y propuesta de valor
 *  - Sección de estadísticas (KPIs)
 *  - Catálogo de productos
 *  - Footer
 *  - Widget TrendBotChat flotante (siempre visible)
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from 'react'
import {
  Zap, Shield, Truck, Cpu, Star, MapPin, Award, ChevronDown
} from 'lucide-react'
import Navbar          from './components/Navbar.jsx'
import Catalogo        from './components/Catalogo.jsx'
import TrendBotChat    from './components/TrendBotChat.jsx'
import AdminLogin      from './components/AdminLogin.jsx'
import AdminDashboard  from './components/AdminDashboard.jsx'
import { supabase }    from './supabaseClient.js'

// ─── Tarjeta de estadística / KPI ─────────────────────────────────────────────
const StatCard = ({ icono: Icono, valor, label, color }) => (
  <div className="glass-card p-5 flex items-center gap-4">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ background: `${color}20`, border: `1px solid ${color}40` }}
    >
      <Icono className="w-6 h-6" style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-bold text-tb-text">{valor}</p>
      <p className="text-xs text-tb-muted mt-0.5">{label}</p>
    </div>
  </div>
)

// ─── Tarjeta de característica ────────────────────────────────────────────────
const FeatureCard = ({ icono: Icono, titulo, descripcion, color }) => (
  <div className="glass-card p-6 group hover:border-glow-cyan">
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
      style={{ background: `${color}15`, border: `1px solid ${color}30` }}
    >
      <Icono className="w-5 h-5" style={{ color }} />
    </div>
    <h3 className="font-semibold text-tb-text mb-2">{titulo}</h3>
    <p className="text-sm text-tb-muted leading-relaxed">{descripcion}</p>
  </div>
)

/**
 * Componente principal App — Shell de la aplicación TrendByte.
 */
export default function App() {
  const [seccionActiva,  setSeccionActiva]  = useState('inicio')
  const [municipioUsuario]                  = useState('Pasto')
  const [session, setSession] = useState(null)
  const [showAdmin, setShowAdmin] = useState(false)

  useEffect(() => {
    let subscription = null

    try {
      supabase.auth.getSession().then(({ data }) => {
        setSession(data?.session ?? null)
      }).catch(() => {
        setSession(null)
      })

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session)
      })
      subscription = data?.subscription
    } catch (err) {
      console.warn('[TrendByte] Auth no disponible:', err.message)
      setSession(null)
    }

    return () => {
      if (subscription) subscription.unsubscribe()
    }
  }, [])

  const navegarA = (seccion) => {
    setSeccionActiva(seccion)
    if (seccion === 'catalogo') {
      document.getElementById('seccion-catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (seccion === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setShowAdmin(false)
  }

  return (
    <div className="min-h-screen bg-tb-bg">

      {/* ── Navbar fija ─────────────────────────────────────────────────────── */}
      <Navbar seccionActiva={seccionActiva} onNavegar={navegarA} />

      {/* ── Contenido principal ─────────────────────────────────────────────── */}
      <main>

        {/* ══ SECCIÓN HERO ════════════════════════════════════════════════════ */}
        <section
          id="seccion-inicio"
          className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
        >
          {/* Fondo decorativo con gradientes */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Orbe cian superior izquierda */}
            <div
              className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 animate-float"
              style={{
                background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)',
                filter: 'blur(60px)',
              }}
            />
            {/* Orbe morado superior derecha */}
            <div
              className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full opacity-10"
              style={{
                background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
                filter: 'blur(60px)',
                animationDelay: '1.5s',
              }}
            />
            {/* Grid de puntos decorativo */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

            {/* Badge superior */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-tb-border bg-tb-surface/50 backdrop-blur-sm mb-8 animate-fade-in">
              <div className="ai-status-dot" />
              <Cpu className="w-3.5 h-3.5 text-tb-cyan" />
              <span className="text-xs text-tb-muted font-medium">
                Sistema T.I.D.E. activo — IA Potenciada
              </span>
              <Star className="w-3 h-3 text-tb-warning fill-current" />
            </div>

            {/* Título principal */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-tight mb-6 animate-slide-up">
              <span className="text-gradient">Electrónicos</span>
              <br />
              <span className="text-tb-text">del Futuro para</span>
              <br />
              <span className="relative">
                <span className="text-gradient-gold">Nariño</span>
                {/* Línea decorativa bajo "Nariño" */}
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 200 8"
                  fill="none"
                >
                  <path
                    d="M0 6 Q50 1 100 6 Q150 11 200 6"
                    stroke="url(#grad)"
                    strokeWidth="2"
                    fill="none"
                  />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>

            {/* Subtítulo */}
            <p className="text-lg sm:text-xl text-tb-muted max-w-2xl mx-auto mb-10 animate-fade-in leading-relaxed">
              La primera tienda virtual de electrónicos potenciada por{' '}
              <span className="text-tb-cyan font-semibold">Inteligencia Artificial</span>{' '}
              en el departamento. Entregas en máximo{' '}
              <span className="text-tb-purple font-semibold">3 días hábiles</span>{' '}
              a cualquier municipio.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-up">
              <button
                id="hero-btn-catalogo"
                onClick={() => navegarA('catalogo')}
                className="btn-primary text-base px-8 py-3.5"
              >
                <Zap className="w-5 h-5" />
                Explorar catálogo
              </button>
              <button
                id="hero-btn-trendbot"
                className="btn-secondary text-base px-8 py-3.5"
                onClick={() => document.getElementById('trendbotchat-btn-toggle')?.click()}
              >
                <Cpu className="w-5 h-5" />
                Hablar con TrendBot
              </button>
            </div>

            {/* Indicador de scroll */}
            <div className="flex flex-col items-center gap-2 animate-pulse-soft">
              <span className="text-xs text-tb-faint">Descubre más</span>
              <ChevronDown className="w-5 h-5 text-tb-faint" />
            </div>
          </div>
        </section>

        {/* ══ SECCIÓN ESTADÍSTICAS ════════════════════════════════════════════ */}
        <section className="py-16 border-y border-tb-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icono={MapPin}  valor="64"    label="Municipios de Nariño cubiertos" color="#06b6d4" />
              <StatCard icono={Truck}   valor="≤ 3d"  label="Días máx. de entrega garantizada" color="#8b5cf6" />
              <StatCard icono={Shield}  valor="100%"  label="Garantía en todos los productos" color="#10b981" />
              <StatCard icono={Award}   valor="5★"    label="Calificación promedio de clientes" color="#f59e0b" />
            </div>
          </div>
        </section>

        {/* ══ SECCIÓN CARACTERÍSTICAS (Sistema T.I.D.E.) ═════════════════════ */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Encabezado */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-tb-border bg-tb-surface/30 mb-4">
                <Cpu className="w-3.5 h-3.5 text-tb-purple" />
                <span className="text-xs text-tb-muted font-medium tracking-widest uppercase">
                  Sistema T.I.D.E.
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-tb-text mb-3">
                Tecnología <span className="text-gradient">que trabaja</span> por ti
              </h2>
              <p className="text-tb-muted max-w-xl mx-auto">
                Cuatro módulos de IA trabajando en sincronía para darte la mejor experiencia de compra
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <FeatureCard
                icono={Cpu}
                titulo="TrendBot IA"
                descripcion="Asistente conversacional entrenado en todo nuestro catálogo. Responde preguntas, recomienda productos y guía tu compra en tiempo real."
                color="#06b6d4"
              />
              <FeatureCard
                icono={Truck}
                titulo="LogiQuick"
                descripcion="Motor de logística inteligente que selecciona automáticamente la mejor transportadora para tu municipio, garantizando entregas en ≤ 3 días."
                color="#8b5cf6"
              />
              <FeatureCard
                icono={Shield}
                titulo="StockPredictor"
                descripcion="Sistema predictivo de inventario que monitorea el stock en tiempo real y emite alertas tempranas antes de que se agoten los productos."
                color="#10b981"
              />
              <FeatureCard
                icono={Star}
                titulo="DataInsights"
                descripcion="Panel de analíticas que procesa el historial de compras para identificar tendencias y optimizar el catálogo según las preferencias de Nariño."
                color="#f59e0b"
              />
            </div>
          </div>
        </section>

        {/* ══ SECCIÓN CATÁLOGO ════════════════════════════════════════════════ */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Catalogo municipioUsuario={municipioUsuario} />
          </div>
        </section>

      </main>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-tb-border bg-tb-surface/30 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-tb-cyan to-tb-purple flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-bold">
                <span className="text-gradient">Trend</span>
                <span className="text-tb-text">Byte</span>
              </span>
            </div>

            {/* Enlace Admin - visible y accesible */}
            <button 
              onClick={() => setShowAdmin(true)}
              className="flex items-center gap-2 px-5 py-3 sm:px-4 sm:py-2 rounded-lg border border-tb-border bg-tb-surface/50 text-sm font-medium text-tb-muted hover:text-tb-cyan hover:border-tb-cyan/50 active:bg-tb-cyan/10 active:text-tb-cyan transition-all min-h-[48px]"
            >
              <Shield className="w-4 h-4" />
              Administrar Catálogo
            </button>

            {/* Info central */}
            <p className="text-xs text-tb-faint text-center">
              © 2026 TrendByte — Electrónicos con IA para Nariño, Colombia
            </p>
          </div>
        </div>
      </footer>

      {/* ── Widget TrendBotChat (siempre visible) ───────────────────────────── */}
      <TrendBotChat clienteId={null} />

      {/* ── Modal Admin (se abre encima de todo) ──────────────────────────── */}
      {showAdmin && (
        <div className="fixed inset-0 z-[9999] bg-tb-bg/95 backdrop-blur-md overflow-y-auto">
          {/* Botón cerrar */}
          <div className="sticky top-0 z-10 flex justify-between items-center px-4 sm:px-6 py-3 sm:py-4 bg-tb-bg/80 backdrop-blur-sm border-b border-tb-border">
            <h2 className="text-base sm:text-lg font-bold text-tb-text flex items-center gap-2">
              <Shield className="w-5 h-5 text-tb-cyan" />
              Panel de Administración
            </h2>
            <button
              onClick={() => setShowAdmin(false)}
              className="px-3 sm:px-4 py-2 rounded-lg border border-tb-border text-sm text-tb-muted hover:text-red-400 hover:border-red-400/50 active:bg-red-500/10 transition-all min-h-[44px]"
            >
              ✕ Cerrar
            </button>
          </div>

          {/* Contenido: Login o Dashboard */}
          <div className="p-4">
            {session ? (
              <AdminDashboard onLogout={handleLogout} />
            ) : (
              <AdminLogin />
            )}
          </div>
        </div>
      )}

    </div>
  )
}
