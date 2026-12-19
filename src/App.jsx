import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { WishlistProvider } from './context/WishlistContext'
import { AppRoutes } from './routes/AppRoutes'
import { RouteCurtain } from './components/layout/RouteCurtain'
import { TempLanding } from './pages/TempLanding'

// এখানে আপনার WordPress সাইটের URL দিন (শেষে / ছাড়া)
const WP_URL = import.meta.env.VITE_WP_URL || 'https://sleepbonanza.com'

// WP Admin → Home Page → "Temporary Landing Page" সুইচ অন থাকলে শুধু ল্যান্ডিং পেজ দেখাবে
function LandingGate({ children }) {
  const [state, setState] = useState({ loading: true, data: null })

  useEffect(() => {
    fetch(`${WP_URL}/wp-json/sleepstore/v1/home`)
      .then((r) => r.json())
      .then((home) => setState({ loading: false, data: home?.landing?.enabled ? home.landing : null }))
      .catch(() => setState({ loading: false, data: null }))
  }, [])

  if (state.loading) return null // RouteCurtain লোডিং দেখাবে
  if (state.data) return <TempLanding content={state.data} />
  return children
}

function App() {
  return (
    <BrowserRouter>
      {/* "Sleep Banaza" loading + page-change curtain */}
      <RouteCurtain />
      <LandingGate>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <AppRoutes />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </LandingGate>
    </BrowserRouter>
  )
}

export default App