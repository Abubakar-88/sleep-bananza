export default function ComingSoon({ data }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
      <div>
        {data.logo && (
          <img src={data.logo.src} alt={data.logo.alt || 'Logo'} style={{ maxWidth: 220, marginBottom: 24 }} />
        )}
        <h1>{data.title || 'Coming Soon'}</h1>
        {data.text && <p>{data.text}</p>}
        {data.email && <p><a href={`mailto:${data.email}`}>{data.email}</a></p>}
        {data.phone && <p><a href={`tel:${data.phone.replace(/\s+/g, '')}`}>{data.phone}</a></p>}
      </div>
    </main>
  );
}