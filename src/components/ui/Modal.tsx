'use client'
import { X } from 'lucide-react'
import { ReactNode, useEffect } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  const sizeClass = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/40 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
      <div className={`relative bg-white rounded-3xl shadow-modal w-full ${sizeClass} animate-scaleIn border border-border`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-grotesk font-bold text-txt text-base tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors text-txt2 hover:text-txt"
          >
            <X size={15} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  loading?: boolean
  children?: ReactNode
}

export function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirmer', danger = false, loading = false, children }: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="font-jakarta text-txt2 text-sm mb-4 leading-relaxed">{message}</p>
      {children}
      <div className="flex gap-2.5 mt-5 justify-end">
        <button onClick={onClose} disabled={loading} className="px-4 py-2.5 rounded-xl border border-border font-jakarta text-sm text-txt2 font-semibold hover:bg-gray-50 transition-colors">
          Annuler
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`px-4 py-2.5 rounded-xl font-jakarta text-sm text-white font-semibold transition-all disabled:opacity-55 ${
            danger ? 'bg-primary hover:bg-red-700 shadow-glow' : 'bg-dark hover:bg-gray-900'
          }`}
        >
          {loading ? '...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
