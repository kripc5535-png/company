'use client'

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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

export default function EditProduct() {
  const { session, status } = useAuthRedirect();
  const router = useRouter();
  const { id } = useParams();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading" || !session) return;

    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch product");
        const data = await res.json();
        setName(data.name);
        setDescription(data.description);
        setPrice(data.price);
        setStock(data.stock);
      } catch (error) {
        console.error("Failed to fetch product:", error);
        setToast("โหลดข้อมูลสินค้าไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id, session, status]);

  if (status === "loading") {
    return <div style={styles.loadingText}>Loading...</div>;
  }

  if (!session) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, price, stock }),
      });
      if (!res.ok) throw new Error("Update failed");
      setToast("บันทึกการแก้ไขสำเร็จ");
      setTimeout(() => router.push("/products"), 1500);
    } catch (error) {
      console.error("Failed to update product:", error);
      setToast("เกิดข้อผิดพลาดในการบันทึก");
    }
  }

  if (loading) return <div style={styles.loadingText}>Loading...</div>;

  return (
    <motion.div 
      style={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h2 style={styles.title}>แก้ไขสินค้า</h2>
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
          บันทึกการแก้ไข
        </button>
      </form>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </motion.div>
  );
}