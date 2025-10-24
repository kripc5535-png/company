
'use client'

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, User } from 'lucide-react';
import { useTheme } from 'next-themes';

// Style Objects
const getStyles = (theme: string | undefined) => ({
  container: {
    minHeight: '100vh',
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '1fr',
  },
  formContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    background: theme === 'dark' ? '#1F2937' : '#FFFFFF',
  },
  formWrapper: {
    width: '100%',
    maxWidth: '400px',
  },
  header: {
    textAlign: 'left' as const,
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: theme === 'dark' ? '#F9FAFB' : '#111827',
  },
  subtitle: {
    marginTop: '0.5rem',
    fontSize: '1.125rem',
    color: theme === 'dark' ? '#D1D5DB' : '#4B5563',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },
  inputContainer: {
    position: 'relative' as const,
  },
  inputIcon: {
    position: 'absolute' as const,
    left: '0.75rem',
    top: '50%',
    transform: 'translateY(-50%)',
    height: '1.25rem',
    width: '1.25rem',
    color: theme === 'dark' ? '#9CA3AF' : '#9CA3AF',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem 0.75rem 2.5rem',
    border: `1px solid ${theme === 'dark' ? '#4B5563' : '#D1D5DB'}`,
    borderRadius: '0.5rem',
    fontSize: '1rem',
    outline: 'none',
    backgroundColor: theme === 'dark' ? '#374151' : '#FFFFFF',
    color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  inputFocus: {
    borderColor: '#2563EB',
    boxShadow: '0 0 0 2px rgba(37, 99, 235, 0.2)',
  },
  button: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: 'none',
    borderRadius: '0.5rem',
    background: '#2563EB',
    color: 'white',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  buttonHover: {
    backgroundColor: '#1D4ED8',
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  error: {
    fontSize: '0.875rem',
    color: '#DC2626',
    textAlign: 'center' as const,
  },
  linkText: {
    textAlign: 'center' as const,
    fontSize: '0.875rem',
    color: theme === 'dark' ? '#D1D5DB' : '#4B5563',
    marginTop: '2rem',
  },
  link: {
    color: '#2563EB',
    textDecoration: 'underline',
  },
  imageContainer: {
    display: 'none',
    background: theme === 'dark' ? '#374151' : '#F3F4F6',
  },
});

// Media query for larger screens
if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
  getStyles('light').container.gridTemplateColumns = '1fr 1fr'; // Apply to light theme
  getStyles('dark').container.gridTemplateColumns = '1fr 1fr'; // Apply to dark theme
  getStyles('light').imageContainer.display = 'block';
  getStyles('dark').imageContainer.display = 'block';
}

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { theme } = useTheme();
  const currentStyles = getStyles(theme);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }
    
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        router.push("/login");
      } else {
        const data = await res.json();
        setError(data.error || "การลงทะเบียนล้มเหลว");
      }
    } catch (error) {
        console.error("Registration error:", error);
        setError("เกิดข้อผิดพลาดบางอย่าง");
    } finally {
        setIsLoading(false);
    }
  };

  if (!mounted) {
    return <div style={{minHeight: '100vh', background: theme === 'dark' ? '#111827' : '#F9FAFB'}}></div>;
  }

  return (
    <div style={currentStyles.container}>
      <div style={currentStyles.formContainer}>
        <motion.div 
          style={currentStyles.formWrapper}
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={currentStyles.header}>
            <h1 style={currentStyles.title}>สร้างบัญชีใหม่</h1>
            <p style={currentStyles.subtitle}>เริ่มต้นเส้นทางการช็อปปิ้งของคุณกับเรา</p>
          </div>
          <form onSubmit={handleSubmit} style={currentStyles.form}>
            <motion.div 
              style={currentStyles.inputContainer}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <User style={currentStyles.inputIcon} />
              <input id="name" type="text" placeholder="ชื่อของคุณ" value={name} onChange={e => setName(e.target.value)} required style={currentStyles.input}/>
            </motion.div>
            <motion.div 
              style={currentStyles.inputContainer}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Mail style={currentStyles.inputIcon} />
              <input id="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required style={currentStyles.input}/>
            </motion.div>
            <motion.div 
              style={currentStyles.inputContainer}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Lock style={currentStyles.inputIcon} />
              <input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required style={currentStyles.input}/>
            </motion.div>
            <motion.div 
              style={currentStyles.inputContainer}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Lock style={currentStyles.inputIcon} />
              <input id="confirmPassword" type="password" placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required style={currentStyles.input}/>
            </motion.div>

            {error && <p style={currentStyles.error}>{error}</p>}

            <motion.button 
              type="submit"
              disabled={isLoading}
              style={isLoading ? {...currentStyles.button, ...currentStyles.buttonDisabled} : currentStyles.button}
              whileHover={currentStyles.buttonHover}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              {isLoading ? 'กำลังสร้างบัญชี...' : 'ลงทะเบียน'}
            </motion.button>
          </form>
          <p style={currentStyles.linkText}>
            มีบัญชีอยู่แล้ว?{' '}
            <Link href="/login" style={currentStyles.link}>
              เข้าสู่ระบบที่นี่
            </Link>
          </p>
        </motion.div>
      </div>
      <div style={currentStyles.imageContainer}>
        <motion.img 
          src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Register background image"
          style={{height: '100%', width: '100%', objectFit: 'cover'}}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
