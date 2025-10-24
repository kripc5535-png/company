'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";
import { motion } from "framer-motion";

// Style Objects
const styles = {
  container: {
    maxWidth: '960px',
    margin: '2.5rem auto',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: 'bold',
    marginBottom: '1.5rem',
    color: '#1F2937',
    textAlign: 'center' as const,
  },
  form: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  button: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#2563EB',
    color: 'white',
    fontWeight: 600,
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    marginTop: '0.5rem',
  },
  loadingText: {
    padding: '1rem',
    textAlign: 'center' as const,
  },
};

// Media query for larger screens
if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
  styles.form.gridTemplateColumns = '1fr 1fr';
  styles.button.gridColumn = 'span 2';
}

export default function NewProduct() {
  const { session, status } = useAuthRedirect();
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);

  if (status === "loading") {
    return <div style={styles.loadingText}>Loading...</div>;
  }

  if (!session || session.user.role !== "ADMIN") {
    router.push("/shop"); // Redirect non-admin users
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, price, stock }),
      });
      if (!res.ok) throw new Error("Creation failed");
      setToast("เพิ่มสินค้าใหม่สำเร็จ");
      setTimeout(() => router.push("/products"), 1500);
    } catch {
      setToast("เกิดข้อผิดพลาดในการเพิ่มสินค้า");
    }
  }

  return (
    <motion.div 
      style={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h2 style={styles.title}>เพิ่มสินค้าใหม่</h2>
      <form style={styles.form} onSubmit={handleSubmit}>
        <input
          style={styles.input}
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          style={styles.input}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="Price"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value === '' ? 0 : parseFloat(e.target.value))}
          required
        />
        <input
          style={styles.input}
          placeholder="Stock"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
          required
        />
        <button style={styles.button}>
          เพิ่มสินค้า
        </button>
      </form>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </motion.div>
  );
}