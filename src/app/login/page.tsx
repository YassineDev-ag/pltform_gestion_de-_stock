'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, ChevronRight, Building2, Store, UtensilsCrossed, Zap, Shield, BarChart3 } from 'lucide-react'
import { useLanguage } from '@/store/language'
import { Language } from '@/types'

type RoleHint = 'admin' | 'franchise' | null

const langs: { code: Language; label: string }[] = [
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
  { code: 'en', label: 'EN' },
]

const DEMO: Record<'admin' | 'franchise', { email: string; password: string; label: string; sub: string; badge: string }> = {
  admin:     { email: 'admin@stockhub.ma',    password: 'Admin@2024!',    label: 'Super Admin',   sub: 'Accès global — Head Office',       badge: 'FRANCHISEUR' },
  franchise: { email: 'Yacoub@CTRChicken.ma', password: 'Franchise@2024!', label: 'Franchisé',    sub: 'Accès restaurant uniquement',      badge: 'FRANCHISÉ' },
}

const FEATURES = [
  { icon: BarChart3, text: 'Stocks centralisés en temps réel' },
  { icon: Zap,       text: 'Commandes automatisées & alertes' },
  { icon: Shield,    text: 'Accès sécurisé par rôle' },
]

export default function LoginPage() {
  const { t, language, setLanguage, isRTL } = useLanguage()
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [roleHint, setRoleHint] = useState<RoleHint>(null)

  const selectRole = (role: 'admin' | 'franchise') => {
    setRoleHint(role)
    setEmail(DEMO[role].email)
    setPassword(DEMO[role].password)
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (res?.error) setError(t('loginError'))
    else { router.push('/'); router.refresh() }
  }

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen flex overflow-hidden"
      style={{ background: '#0f0f0f', fontFamily: 'Inter, sans-serif' }}
    >

      {/* ─── LEFT PANEL ─────────────────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between relative overflow-hidden"
        style={{ background: '#1a1a1a', borderRight: '1px solid #2a2a2a' }}
      >
        {/* Red accent bar top */}
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: '#dc2626' }} />

        {/* Background texture */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, #dc2626 0%, transparent 50%), radial-gradient(circle at 75% 75%, #dc2626 0%, transparent 50%)'
        }} />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />

        {/* Logo */}
        <div className="relative z-10 p-10 flex items-center gap-3">
          <div
            className="w-10 h-10 flex items-center justify-center rounded-lg"
            style={{ background: '#dc2626' }}
          >
            <UtensilsCrossed className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="text-white font-black text-lg tracking-tight leading-none">IBANSAAS</div>
            <div className="text-xs tracking-[0.15em] font-semibold" style={{ color: '#666' }}>OPERATIONAL RIGOR</div>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 px-10 pb-4 flex-1 flex flex-col justify-center">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 mb-8 w-fit">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border" style={{ borderColor: '#2a2a2a', background: '#1f1f1f' }}>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-semibold tracking-wide" style={{ color: '#888' }}>ALL SYSTEMS OPERATIONAL</span>
            </div>
          </div>

          <h1 className="font-black text-white leading-[0.95] tracking-tight mb-6" style={{ fontSize: '3.4rem' }}>
            Gérez votre<br />
            réseau de<br />
            <span style={{ color: '#dc2626' }}>franchise.</span>
          </h1>

          <p className="text-sm leading-relaxed mb-10" style={{ color: '#666', maxWidth: '320px' }}>
            Stocks centralisés, commandes automatisées, suivi en temps réel pour tout votre réseau de restaurants.
          </p>

          {/* Feature list */}
          <div className="space-y-3 mb-10">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: '#1f1f1f', border: '1px solid #2a2a2a' }}
                >
                  <f.icon className="w-4 h-4" style={{ color: '#dc2626' }} strokeWidth={2} />
                </div>
                <span className="text-sm font-medium" style={{ color: '#aaa' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats bottom */}
        <div className="relative z-10 p-10 grid grid-cols-3 gap-3">
          {[
            { v: '1,284', l: 'Stock Items' },
            { v: '42,900', l: 'Total Units' },
            { v: '14', l: 'Locations' },
          ].map(s => (
            <div
              key={s.l}
              className="rounded-xl p-4"
              style={{ background: '#141414', border: '1px solid #2a2a2a' }}
            >
              <div className="font-black text-white text-xl mb-0.5">{s.v}</div>
              <div className="text-xs font-medium" style={{ color: '#555' }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── RIGHT PANEL ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col relative overflow-y-auto" style={{ background: '#0f0f0f' }}>

        {/* Top bar */}
        <div
          className="flex items-center justify-between px-8 py-5"
          style={{ borderBottom: '1px solid #1a1a1a' }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#dc2626' }}>
              <UtensilsCrossed className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-white font-black text-base tracking-tight">IBANSAAS</span>
          </div>
          <div className="hidden lg:block" />

          {/* Lang switcher */}
          <div className="flex gap-1">
            {langs.map(l => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all"
                style={language === l.code
                  ? { background: '#dc2626', color: '#fff' }
                  : { background: '#1a1a1a', color: '#666', border: '1px solid #2a2a2a' }
                }
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full" style={{ maxWidth: '420px' }}>

            {/* Heading */}
            <div className="mb-8">
              <h2 className="font-black text-white tracking-tight mb-2" style={{ fontSize: '2rem', lineHeight: 1.1 }}>
                Welcome back,<br />
                <span style={{ color: '#dc2626' }}>Administrator.</span>
              </h2>
              <p className="text-sm" style={{ color: '#555' }}>
                Sélectionnez votre rôle et connectez-vous à votre espace.
              </p>
            </div>

            {/* ── Role cards ── */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {(['admin', 'franchise'] as const).map(role => {
                const isActive = roleHint === role
                const Icon = role === 'admin' ? Building2 : Store
                return (
                  <button
                    key={role}
                    onClick={() => selectRole(role)}
                    className="relative flex flex-col items-start gap-3 p-4 rounded-xl text-left transition-all"
                    style={{
                      background: isActive ? '#1a0000' : '#141414',
                      border: `2px solid ${isActive ? '#dc2626' : '#2a2a2a'}`,
                      outline: 'none',
                    }}
                  >
                    {/* Badge */}
                    <div
                      className="text-[9px] font-black tracking-[0.12em] px-2 py-0.5 rounded"
                      style={{
                        background: isActive ? '#dc2626' : '#1f1f1f',
                        color: isActive ? '#fff' : '#555',
                      }}
                    >
                      {DEMO[role].badge}
                    </div>

                    {/* Icon */}
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        background: isActive ? '#dc2626' : '#1f1f1f',
                        border: `1px solid ${isActive ? '#dc2626' : '#333'}`,
                      }}
                    >
                      <Icon className="w-4 h-4" style={{ color: isActive ? '#fff' : '#666' }} strokeWidth={2} />
                    </div>

                    <div>
                      <p className="font-black text-sm text-white">{DEMO[role].label}</p>
                      <p className="text-xs mt-0.5 leading-snug" style={{ color: '#555' }}>{DEMO[role].sub}</p>
                    </div>

                    {/* Active dot */}
                    {isActive && (
                      <div
                        className="absolute top-3 right-3 w-2 h-2 rounded-full"
                        style={{ background: '#dc2626' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* ── Divider ── */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px" style={{ background: '#1f1f1f' }} />
              <span className="text-xs font-semibold tracking-wide" style={{ color: '#444' }}>IDENTIFIANTS</span>
              <div className="flex-1 h-px" style={{ background: '#1f1f1f' }} />
            </div>

            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-bold tracking-wide mb-2" style={{ color: '#888' }}>
                  ADRESSE EMAIL
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setRoleHint(null) }}
                  required
                  autoComplete="email"
                  placeholder="exemple@restaurant.ma"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
                  style={{
                    background: '#141414',
                    border: '2px solid #2a2a2a',
                    color: '#fff',
                    caretColor: '#dc2626',
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#dc2626'}
                  onBlur={e => e.currentTarget.style.borderColor = '#2a2a2a'}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold tracking-wide mb-2" style={{ color: '#888' }}>
                  MOT DE PASSE
                </label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••"
                    className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all pr-12"
                    style={{
                      background: '#141414',
                      border: '2px solid #2a2a2a',
                      color: '#fff',
                      caretColor: '#dc2626',
                    }}
                    onFocus={e => e.currentTarget.style.borderColor = '#dc2626'}
                    onBlur={e => e.currentTarget.style.borderColor = '#2a2a2a'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#555' }}
                  >
                    {showPw
                      ? <EyeOff className="w-4 h-4" />
                      : <Eye className="w-4 h-4" />
                    }
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{ background: '#1a0000', border: '1px solid #dc2626' }}
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#dc2626' }} />
                  <p className="text-sm font-medium" style={{ color: '#f87171' }}>{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-black text-sm tracking-wide transition-all mt-2 group"
                style={{
                  background: loading ? '#991b1b' : '#dc2626',
                  color: '#fff',
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <>
                      <span>SE CONNECTER</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                }
              </button>
            </form>

            {/* Credentials hint */}
            {roleHint && (
              <div
                className="mt-5 px-4 py-3 rounded-xl"
                style={{ background: '#141414', border: '1px solid #2a2a2a' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#dc2626' }} />
                  <p className="text-[10px] font-black tracking-[0.1em]" style={{ color: '#555' }}>
                    IDENTIFIANTS REMPLIS AUTOMATIQUEMENT
                  </p>
                </div>
                <p className="text-xs font-mono" style={{ color: '#888' }}>{DEMO[roleHint].email}</p>
              </div>
            )}

            {/* Footer note */}
            <p className="text-center text-xs mt-8" style={{ color: '#333' }}>
              Plateforme réservée aux partenaires franchisés &amp; franchiseurs autorisés.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}