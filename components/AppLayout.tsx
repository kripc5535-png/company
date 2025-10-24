
'use client'

import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import { ShoppingCart } from 'lucide-react'; // Import ShoppingCart icon
import Link from 'next/link'; // Import Link for navigation
import { useCart } from '@/app/context/CartContext'; // Import useCart hook

const noSidebarPaths = ['/login', '/register']

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const shouldShowSidebarOnRoute = !noSidebarPaths.includes(pathname)

  const { cartItems } = useCart(); // Use cart context
  const cartItemCount = (cartItems || []).reduce((total, item) => total + item.quantity, 0); // Calculate total items

  const cartIconStyle = {
    position: 'fixed' as const,
    top: '1rem',
    right: '1rem',
    zIndex: 50,
    background: 'white',
    border: '1px solid #E5E7EB',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '0.25rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    textDecoration: 'none',
    color: '#1F2937',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      {shouldShowSidebarOnRoute && (
        <Sidebar isSidebarOpen={true} />
      )}
      <main style={{
        flexGrow: 1,
        padding: '2rem',
        marginLeft: shouldShowSidebarOnRoute ? '16rem' : '0',
        transition: 'margin-left 0.3s ease-in-out',
      }}>
        {shouldShowSidebarOnRoute && (
          <Link href="/cart" style={cartIconStyle}>
            <ShoppingCart size={20} />
            <span>({cartItemCount})</span>
          </Link>
        )}
        {children}
      </main>
    </div>
  )
}
