import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icons'

// Bottom sheet used for every form. Closes on backdrop tap or Escape.
export default function Sheet({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" style={{ animation: 'fade-in .2s both' }} onClick={onClose} />
      <div
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[28px] border-t border-x border-line-2 bg-ink-2 px-5 pt-3"
        style={{ animation: 'sheet-in .32s cubic-bezier(.2,.8,.2,1) both', paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="display text-[28px]">{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
