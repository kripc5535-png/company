
'use client'

import useSWR from "swr";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect"; // Import useAuthRedirect
import { useRouter } from "next/navigation"; // Import useRouter

// Style Objects
const styles = {
  container: { padding: '2rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827' },
  addButton: { padding: '0.75rem 1.5rem', backgroundColor: '#2563EB', color: 'white', borderRadius: '0.5rem', textDecoration: 'none', fontWeight: 500, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' },
  tableContainer: { backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: { padding: '1rem 1.5rem', textAlign: 'left' as const, fontSize: '0.75rem', color: '#4B5563', textTransform: 'uppercase' as const, letterSpacing: '0.05em', backgroundColor: '#F9FAFB' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#1F2937', verticalAlign: 'middle' },
  productName: { fontWeight: 500 },
  productPrice: { color: '#6B7280' },
  editLink: { color: '#2563EB', fontWeight: 500, textDecoration: 'none' },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
  productImage: { borderRadius: '0.375rem' },
};

interface Product { id: string; name: string; price: number; stock: number; imageUrl?: string; }

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ProductsPage() {
  const { session, status } = useAuthRedirect(); // Use useAuthRedirect
  const router = useRouter(); // Use useRouter
  const { data: products, error } = useSWR<Product[]>("/api/products", fetcher);

  // Check if user is admin
  if (status === "loading") return <div style={styles.loadingText}>Loading...</div>;
  if (!session || session.user.role !== "ADMIN") {
    router.push("/shop"); // Redirect non-admin users
    return null;
  }

  if (error) return <div style={styles.loadingText}>เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลสินค้าได้</div>;
  if (!products) return <div style={styles.loadingText}>กำลังโหลดข้อมูลสินค้า...</div>;

  return (
    <motion.div style={styles.container} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={styles.header}>
        <h1 style={styles.title}>สินค้า</h1>
        <Link href="/products/new" style={styles.addButton}>เพิ่มสินค้าใหม่</Link>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>รูปภาพ</th>
              <th style={styles.th}>ชื่อสินค้า</th>
              <th style={styles.th}>ราคา</th>
              <th style={styles.th}>สต็อก</th>
              <th style={styles.th}><span style={{display: 'none'}}>Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <motion.tr key={product.id} style={styles.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <td style={styles.td}>
                  <Image 
                    src={product.imageUrl || 'https://via.placeholder.com/150'}
                    alt={product.name}
                    width={40}
                    height={40}
                    style={styles.productImage}
                  />
                </td>
                <td style={{...styles.td, ...styles.productName}}>{product.name}</td>
                <td style={{...styles.td, ...styles.productPrice}}>{product.price} ฿</td>
                <td style={styles.td}>{product.stock}</td>
                <td style={{...styles.td, textAlign: 'right' as const}}>
                  <Link href={`/products/${product.id}`} style={styles.editLink}>แก้ไข</Link>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
