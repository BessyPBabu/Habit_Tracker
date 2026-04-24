// Shared full-page background used by all pages
const BG = 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1920&q=85'

export default function Layout({ children, overlay = 'from-black/40 via-black/20 to-black/60' }) {
  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Nature photo bg */}
      <div style={{
        position: 'fixed', inset: 0,
        backgroundImage: `url(${BG})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 30%',
        backgroundAttachment: 'fixed',
        zIndex: 0,
      }} />
      {/* Gradient overlay — inner pages use stronger one for readability */}
      <div style={{
        position: 'fixed', inset: 0,
        background: overlay,
        zIndex: 1,
      }} />
      {/* Content */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {children}
      </div>
    </div>
  )
}
