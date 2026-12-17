import Sheet from './Sheet'

export default function Confirm({ open, title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
  return (
    <Sheet open={open} title={title} onClose={onClose}>
      <p className="mb-6 text-[15px] leading-relaxed text-fg-2">{message}</p>
      <div className="flex gap-3">
        <button className="btn btn-ghost flex-1" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger flex-1" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
      </div>
    </Sheet>
  )
}
