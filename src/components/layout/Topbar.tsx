'use client'
import { Bell, Globe, ChevronDown } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useLanguage } from '@/store/language'
import { Language } from '@/types'
import { useState } from 'react'

interface TopbarProps {
  title: string
  subtitle?: string
}

const langs: { code: Language; flag: string; label: string }[] = [
  { code: 'fr', flag: '🇫🇷', label: 'Français' },
  { code: 'ar', flag: '🇲🇦', label: 'Arabe' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
]

export function Topbar({ title, subtitle }: TopbarProps) {
  const { data: session } = useSession()
  const { language, setLanguage, t } = useLanguage()
  const [langOpen, setLangOpen] = useState(false)
  const isAdmin = session?.user?.role === 'admin'
  const accentColor = isAdmin ? '#e30613' : '#634BBE'
  const current = langs.find(l => l.code === language) || langs[0]

  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-border px-7 py-4 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_0_rgba(14,12,21,.06)]">
      <div>
        <h1 className="font-grotesk font-bold text-txt text-lg leading-none tracking-tight">{title}</h1>
        {subtitle && <p className="font-jakarta text-txt2 text-xs mt-0.5 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2.5">
        {/* Language dropdown */}
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-white hover:bg-gray-50 transition-all font-jakarta text-xs font-semibold text-txt2 hover:text-txt"
          >
            <Globe size={14} />
            <span>{current.flag} {current.label}</span>
            <ChevronDown size={12} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
          </button>
          {langOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
              <div className="absolute right-0 top-10 bg-white rounded-2xl shadow-modal border border-border py-1.5 min-w-[150px] z-50 animate-scaleIn">
                {langs.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => { setLanguage(lang.code); setLangOpen(false) }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-jakarta font-semibold transition-colors ${
                      language === lang.code
                        ? 'text-txt bg-violet-light'
                        : 'text-txt2 hover:bg-gray-50 hover:text-txt'
                    }`}
                  >
                    <span className="text-base">{lang.flag}</span>
                    <span>{lang.label}</span>
                    {language === lang.code && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl border border-border bg-white flex items-center justify-center hover:bg-gray-50 transition-all">
          <Bell size={15} className="text-txt2" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary border-2 border-white" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 pl-1">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-grotesk font-bold text-white text-sm shadow-sm"
            style={{ background: accentColor }}
          >
            {session?.user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="font-grotesk font-bold text-txt text-xs tracking-tight">{session?.user?.name}</p>
            <p className="font-jakarta text-txt2 text-[0.65rem] mt-0.5">{session?.user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
