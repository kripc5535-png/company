'use client'

import { useEffect } from "react";
import { motion } from "framer-motion";

interface ToastProps {
  message: string;
  onClose: () => void;
  actionLabel?: string;        // ข้อความปุ่ม action (เช่น "ลบ")
  onAction?: () => void;       // ฟังก์ชันเรียกเมื่อกดปุ่ม action
}

const styles = {
  container: {
    position: 'fixed' as const,
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    pointerEvents: 'none' as const,
  },
  toastContent: {
    backgroundColor: '#1F2937',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '0.375rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    pointerEvents: 'auto' as const,
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  actionButton: {
    padding: '0.25rem 0.75rem',
    backgroundColor: '#DC2626',
    borderRadius: '0.25rem',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  actionButtonHover: {
    backgroundColor: '#B91C1C',
  },
  closeButton: {
    marginLeft: 'auto',
    color: '#D1D5DB',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    transition: 'color 0.2s',
  },
  closeButtonHover: {
    color: 'white',
  },
};

export default function Toast({ message, onClose, actionLabel, onAction }: ToastProps) {
  // ปิดอัตโนมัติหลัง 3 วินาที ถ้าไม่มี action
  useEffect(() => {
    if (!actionLabel) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [onClose, actionLabel]);

  return (
    <div style={styles.container}>
      <motion.div 
        style={styles.toastContent}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.3 }}
      >
        <span>{message}</span>
        {actionLabel && onAction && (
          <button
            style={styles.actionButton}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = styles.actionButtonHover.backgroundColor}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = styles.actionButton.backgroundColor}
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
        <button
          style={styles.closeButton}
          onMouseEnter={(e) => e.currentTarget.style.color = styles.closeButtonHover.color}
          onMouseLeave={(e) => e.currentTarget.style.color = styles.closeButton.color}
          onClick={onClose}
        >
          ✕
        </button>
      </motion.div>
    </div>
  );
}