'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { Sun, Moon, Laptop } from 'lucide-react'

export const ThemeSwitcher = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const getButtonStyle = (currentTheme: string, buttonTheme: string) => ({
    padding: '0.5rem',
    borderRadius: '0.375rem',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: currentTheme === buttonTheme ? (theme === 'dark' ? '#374151' : '#E5E7EB') : 'transparent',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    transition: 'background-color 0.2s, color 0.2s',
  });

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const iconStyle = {
    width: '1.25rem',
    height: '1.25rem',
  };

  return (
    <div style={containerStyle}>
      <button 
        onClick={() => setTheme('light') }
        style={getButtonStyle(theme || 'system', 'light')}
      >
        <Sun style={iconStyle} />
      </button>
      <button 
        onClick={() => setTheme('dark')}
        style={getButtonStyle(theme || 'system', 'dark')}
      >
        <Moon style={iconStyle} />
      </button>
      <button 
        onClick={() => setTheme('system')}
        style={getButtonStyle(theme || 'system', 'system')}
      >
        <Laptop style={iconStyle} />
      </button>
    </div>
  )
}