export default function ComingSoon({ data }) {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: 24,
        background: '#f7f5f0',
        color: '#1D2A4D',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ maxWidth: 520 }}>
        {data.logo && (
          <img
            src={data.logo.src}
            alt={data.logo.alt || 'Logo'}
            style={{ maxWidth: 220, height: 'auto', marginBottom: 32 }}
          />
        )}

        <h1 style={{ fontSize: 'clamp(28px, 6vw, 48px)', margin: '0 0 16px', lineHeight: 1.15 }}>
          {data.title || 'Coming Soon'}
        </h1>

        {data.text && (
          <p style={{ fontSize: 18, lineHeight: 1.6, margin: '0 0 32px', opacity: 0.8 }}>
            {data.text}
          </p>
        )}

        <div style={{ display: 'grid', gap: 10, fontSize: 18 }}>
          {data.email && (
            <a href={`mailto:${data.email}`} style={{ color: 'inherit', fontWeight: 600 }}>
              {data.email}
            </a>
          )}
          {data.phone && (
            <a href={`tel:${data.phone.replace(/\s+/g, '')}`} style={{ color: 'inherit', fontWeight: 600 }}>
              {data.phone}
            </a>
          )}
        </div>
      </div>
    </main>
  )
}