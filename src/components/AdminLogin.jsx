/**
 * ══════════════════════════════════════════════════════════════════════════════
 *  TrendByte — Componente AdminLogin
 *  Archivo: src/components/AdminLogin.jsx
 *
 *  Formulario de inicio de sesión exclusivo para administradores de TrendByte.
 *  Se conecta con Supabase Auth.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from 'react'
import { Shield, Lock, Mail, Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../supabaseClient.js'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    setCargando(true)
    setError(null)

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) throw signInError
      // Si es exitoso, App.jsx escuchará el cambio de sesión y cambiará la vista
    } catch (err) {
      setError('Credenciales incorrectas o usuario no encontrado.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8 animate-fade-in">
      <div className="glass-card w-full max-w-md p-6 sm:p-8 relative overflow-hidden">
        {/* Glow de fondo */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-tb-cyan/20 blur-3xl rounded-full" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-tb-purple/20 blur-3xl rounded-full" />

        <div className="relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-tb-cyan to-tb-purple flex items-center justify-center mb-4 shadow-cyan">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-tb-text">Acceso Restringido</h2>
            <p className="text-sm text-tb-muted mt-1">Panel de Administración TrendByte</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-tb-muted mb-1.5 ml-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tb-faint" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-modern pl-10 min-h-[48px] text-base sm:text-sm"
                  placeholder="admin@trendbyte.com"
                  disabled={cargando}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-tb-muted mb-1.5 ml-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tb-faint" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-modern pl-10 min-h-[48px] text-base sm:text-sm"
                  placeholder="••••••••"
                  disabled={cargando}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando || !email || !password}
              className="w-full btn-primary justify-center mt-6 min-h-[48px] text-base sm:text-sm"
            >
              {cargando ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verificando...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>
          
          <div className="mt-6 text-center text-xs text-tb-faint">
            Si no eres administrador, por favor regresa al inicio.
          </div>
        </div>
      </div>
    </div>
  )
}
