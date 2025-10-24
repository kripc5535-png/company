'use client'

import useSWR from "swr";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";
import { motion } from "framer-motion";
import Link from "next/link"; // Added this line

// Style Objects
const styles = {
  container: { padding: '2rem' },
  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '1.5rem' },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: { padding: '1rem 1.5rem', textAlign: 'left' as const, fontSize: '0.75rem', color: '#4B5563', textTransform: 'uppercase' as const, letterSpacing: '0.05em', backgroundColor: '#F9FAFB' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#1F2937', verticalAlign: 'top' },
  invoiceNo: { fontWeight: 500, whiteSpace: 'nowrap' as const },
  itemDetails: { fontSize: '0.875rem', color: '#374151' },
  totalAmount: { textAlign: 'right' as const },
  emptyText: { textAlign: 'center' as const, padding: '2rem', color: '#6B7280' },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
};

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  invoiceNo: string;
  createdAt: string;
  items: OrderItem[];
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function OrderHistory() {
  const { session, status } = useAuthRedirect();
  const { data: orders, error } = useSWR<Order[]>(session ? "/api/orders" : null, fetcher);

  if (status === "loading") return <div style={styles.loadingText}>กำลังโหลด...</div>;
  if (!session) return null;
  if (error) return <div style={styles.loadingText}>เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลได้</div>;
  if (!orders) return <div style={styles.loadingText}>กำลังโหลดข้อมูลคำสั่งซื้อ...</div>;

  return (
    <motion.div style={styles.container} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 style={styles.title}>ประวัติการสั่งซื้อ</h1>

      <div style={styles.tableContainer}>
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Invoice No.</th>
                <th style={styles.th}>วันที่</th>
                <th style={styles.th}>สินค้า</th>
                <th style={{...styles.th, textAlign: 'right'}}>ยอดรวม</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <motion.tr 
                    key={order.id} 
                    style={styles.tr}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <td style={{...styles.td, ...styles.invoiceNo}}>{order.invoiceNo}</td>
                    <td style={styles.td}>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      {order.items.map((item) => (
                        <div key={item.id} style={styles.itemDetails}>
                          {item.name} x {item.quantity} ({item.price} ฿)
                        </div>
                      ))}
                    </td>
                    <td style={{...styles.td, ...styles.totalAmount}}>
                      {(order.items || []).reduce((sum: number, item) => sum + item.price * item.quantity, 0).toFixed(2)} ฿
                      <br />
                      <Link href={`/invoice/${order.id}`} style={{ color: '#2563EB', textDecoration: 'underline', fontSize: '0.75rem', marginTop: '0.5rem', display: 'inline-block' }}>
                        ดูใบเสร็จ
                      </Link>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={styles.emptyText}>ไม่พบประวัติการสั่งซื้อ</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}