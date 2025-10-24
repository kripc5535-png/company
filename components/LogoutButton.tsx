'use client'

import { signOut } from "next-auth/react";
import { motion } from "framer-motion";

const styles = {
  button: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.375rem',
    backgroundColor: 'white',
    cursor: 'pointer',
    fontSize: '1rem',
    color: '#1F2937',
    transition: 'background-color 0.2s',
  },
  buttonHover: {
    backgroundColor: '#F3F4F6',
  },
};

export default function LogoutButton() {
  return (
    <motion.button
      onClick={() => signOut({ callbackUrl: "/login" })}
      style={styles.button}
      whileHover={{ backgroundColor: styles.buttonHover.backgroundColor }}
      whileTap={{ scale: 0.95 }}
    >
      Logout
    </motion.button>
  );
}