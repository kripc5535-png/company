'use client'

import { motion } from "framer-motion";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { LayoutDashboard, Users, Package, ShoppingCart, History, LogOut, UserCircle } from "lucide-react";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useTheme } from 'next-themes';

interface SidebarProps {
  isSidebarOpen: boolean;
}

// Style Objects
const getStyles = (theme: string | undefined, isSidebarOpen: boolean) => ({
  aside: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    zIndex: 40,
    width: isSidebarOpen ? '16rem' : '0',
    height: '100vh',
    backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    borderRight: `1px solid ${theme === 'dark' ? '#374151' : '#E5E7EB'}`,
    overflowX: 'hidden' as const,
    transition: 'width 0.3s ease-in-out',
  },
  sidebarContent: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100%',
  },
  header: {
    padding: '1rem',
    borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#E5E7EB'}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
  },
  logoIcon: {
    height: '1.5rem',
    width: '1.5rem',
    stroke: theme === 'dark' ? '#F9FAFB' : '#1F2937',
  },
  logoText: {
    fontWeight: 'bold',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
  },
  nav: {
    flexGrow: 1,
    padding: '1rem',
  },
  navList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  navItem: {
    // Handled by motion.div
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
    fontSize: '1rem',
    fontWeight: 400,
    borderRadius: '0.5rem',
    textDecoration: 'none',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    transition: 'background-color 0.2s',
  },
  navLinkHover: {
    backgroundColor: theme === 'dark' ? '#374151' : '#F3F4F6',
  },
  navIcon: {
    width: '1.5rem',
    height: '1.5rem',
    color: theme === 'dark' ? '#9CA3AF' : '#6B7280',
    transition: 'color 0.2s',
  },
  navText: {
    marginLeft: '0.75rem',
  },
  footer: {
    padding: '1rem',
    borderTop: `1px solid ${theme === 'dark' ? '#374151' : '#E5E7EB'}`,
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  userEmail: {
    fontSize: '0.875rem',
    color: theme === 'dark' ? '#D1D5DB' : '#4B5563',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
    fontSize: '1rem',
    fontWeight: 400,
    borderRadius: '0.5rem',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    transition: 'background-color 0.2s',
  },
  logoutButtonHover: {
    backgroundColor: theme === 'dark' ? '#374151' : '#F3F4F6',
  },
  loginRegisterLink: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem',
    fontSize: '1rem',
    fontWeight: 400,
    borderRadius: '0.5rem',
    textDecoration: 'none',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    transition: 'background-color 0.2s',
  },
  loginRegisterLinkHover: {
    backgroundColor: theme === 'dark' ? '#374151' : '#F3F4F6',
  },
});

export default function Sidebar({ isSidebarOpen }: SidebarProps) {
  const { data: session } = useSession();
  const { theme } = useTheme();
  const currentStyles = getStyles(theme, isSidebarOpen);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "ADMIN";

  const navLinks = isAdmin
    ? [
        { href: "/", label: "Dashboard", icon: LayoutDashboard },
        { href: "/customers", label: "ลูกค้า", icon: Users },
        { href: "/products", label: "สินค้า", icon: Package },
        { href: "/products/new", label: "เพิ่มสินค้า", icon: Package },
        { href: "/orders", label: "คำสั่งซื้อ", icon: ShoppingCart },
      ]
    : [
        { href: "/profile", label: "โปรไฟล์", icon: UserCircle },
        { href: "/shop", label: "เลือกซื้อ", icon: ShoppingCart },
        { href: "/OrderHistory", label: "ประวัติการสั่งซื้อ", icon: History },
      ];

  return (
    <aside style={currentStyles.aside}>
      <div style={currentStyles.sidebarContent}>
        <div style={currentStyles.header}>
          <Link href="/" style={currentStyles.logoLink}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={currentStyles.logoIcon}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
            <span style={currentStyles.logoText}>DB Shop</span>
          </Link>
        </div>
        <nav style={currentStyles.nav}>
          <ul style={currentStyles.navList}>
            {session && navLinks.map(({ href, label, icon: Icon }) => (
              <li key={href} style={currentStyles.navItem}>
                <motion.div whileHover={{ x: 5 }}>
                  <Link href={href} style={currentStyles.navLink} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = currentStyles.navLinkHover.backgroundColor} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ''}>
                    <Icon style={currentStyles.navIcon} />
                    <span style={currentStyles.navText}>{label}</span>
                  </Link>
                </motion.div>
              </li>
            ))}
          </ul>
        </nav>
        <div style={currentStyles.footer}>
          <ThemeSwitcher />
        </div>
        <div style={currentStyles.footer}>
          {session ? (
            <div style={currentStyles.userInfo}>
              <span style={currentStyles.userEmail}>{session.user?.email}</span>
              <button
                onClick={handleSignOut}
                style={currentStyles.logoutButton} onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = currentStyles.logoutButtonHover.backgroundColor)} onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}>
                <LogOut style={currentStyles.navIcon} />
                <span style={currentStyles.navText}>Logout</span>
              </button>
            </div>
          ) : (
            <div style={currentStyles.userInfo}>
              <Link href="/login" style={currentStyles.loginRegisterLink} onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = currentStyles.loginRegisterLinkHover.backgroundColor)} onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}>
                <span style={currentStyles.navText}>Login</span>
              </Link>
              <Link href="/register" style={currentStyles.loginRegisterLink} onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = currentStyles.loginRegisterLinkHover.backgroundColor)} onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}>
                <span style={currentStyles.navText}>Register</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}