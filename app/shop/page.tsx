'use client'

import useSWR from "swr";
import { useState } from "react";
import Toast from "@/components/Toast";
import { useCart } from "@/app/context/CartContext";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link"; // Added this line

// Style Objects
const styles = {
  container: { padding: '2rem' },
  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '1.5rem' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column' as const,
  },
  imageContainer: {
    width: '100%',
    height: '200px',
    position: 'relative' as const,
  },
  cardContent: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column' as const,
    flexGrow: 1,
  },
  productName: { fontSize: '1.25rem', fontWeight: 600, color: '#1F2937' },
  productDesc: { color: '#6B7280', marginTop: '0.25rem', flexGrow: 1 },
  cardFooter: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' },
  productPrice: { fontSize: '1.125rem', fontWeight: 'bold', color: '#111827' },
  addButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#2563EB',
    color: 'white',
    fontSize: '0.875rem',
    fontWeight: 500,
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
  },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
};

interface Product { id: string; name: string; description: string; price: number; stock: number; imageUrl: string; }

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function Shop() {
  const { session, status } = useAuthRedirect();
  const { data: products, error } = useSWR<Product[]>(session ? "/api/products" : null, fetcher);
  const { addToCart } = useCart();
  const [toast, setToast] = useState<string | null>(null);

  if (status === "loading") return <div style={styles.loadingText}>กำลังโหลด...</div>;
  if (!session) return null;
  if (error) return <div style={styles.loadingText}>เกิดข้อผิดพลาด: ไม่สามารถโหลดสินค้าได้</div>;
  if (!products) return <div style={styles.loadingText}>กำลังโหลดสินค้า...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>เลือกซื้อสินค้า</h1>

      <motion.div 
        style={styles.grid}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.1 }}
      >
        {products.map((product: Product, index) => (
          <motion.div 
            key={product.id} 
            style={styles.productCard}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <Link href={`/shop/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div style={styles.imageContainer}>
                <Image
                  src={product.imageUrl || "https://via.placeholder.com/300x200"}
                  alt={product.name}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
              <div style={styles.cardContent}>
                <h2 style={styles.productName}>{product.name}</h2>
                <p style={styles.productDesc}>{product.description}</p>
              </div>
            </Link>
            <div style={styles.cardFooter}>
              <span style={styles.productPrice}>{product.price} ฿</span>
              <button
                onClick={() => {
                  if (product.stock > 0) {
                    addToCart({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      imageUrl: product.imageUrl,
                      stock: product.stock,
                      quantity: 1,
                    });
                    setToast(`${product.name} เพิ่มลงในตะกร้าแล้ว`);
                  } else {
                    setToast("สินค้าหมด");
                  }
                }}
                style={styles.addButton}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? "สินค้าหมด" : "เพิ่มลงตะกร้า"}
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}