'use client'

import { motion, type Variants } from "framer-motion";
import { Users, UserCircle, Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";

// Define styles as objects
const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  statCard: (index: number) => ({
    padding: '1.5rem',
    borderRadius: '1rem',
    color: 'white',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: `linear-gradient(to bottom right, ${cardColors[index % cardColors.length][0]}, ${cardColors[index % cardColors.length][1]})`,
  }),
  cardContent: {
    // No specific styles needed here, flex properties are on the parent
  },
  cardLabel: {
    fontSize: '1.125rem',
    fontWeight: 500,
    opacity: 0.9,
  },
  cardValue: {
    fontSize: '2.25rem',
    fontWeight: 'bold',
  },
  cardIcon: {
    width: '3rem',
    height: '3rem',
    opacity: 0.8,
  },
  recentOrdersContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  recentOrdersHeader: {
    fontSize: '1.25rem',
    fontWeight: 600,
    padding: '1.5rem',
    color: '#1F2937',
  },
  tableContainer: {
    overflowX: 'auto' as const,
  },
  table: {
    width: '100%',
    textAlign: 'left' as const,
    borderCollapse: 'collapse' as const,
  },
  th: {
    padding: '1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#4B5563',
    backgroundColor: '#F9FAFB',
  },
  tr: {
    borderBottom: '1px solid #E5E7EB',
  },
  td: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: '#1F2937',
  },
  errorBox: {
    padding: '1.5rem',
    borderRadius: '1rem',
    backgroundColor: '#FEE2E2',
    color: '#B91C1C',
  },
  emptyText: {
    padding: '1.5rem',
    color: '#6B7280',
  },
};

const cardColors = [
  ['#3B82F6', '#2563EB'], // Blue
  ['#10B981', '#059669'], // Green
  ['#F59E0B', '#D97706'], // Amber
  ['#8B5CF6', '#7C3AED'], // Violet
  ['#EF4444', '#DC2626'], // Red
  ['#6366F1', '#4F46E5'], // Indigo
];

interface Stats {
  usersCount: number;
  customersCount: number;
  productsCount: number;
  ordersCount: number;
  totalRevenue: number;
  salesToday: number;
}

interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  product?: { price: number }; // Optional product for calculation
}

interface Order {
  id: string;
  invoiceNo: string;
  createdAt: string;
  customer?: { name: string };
  items: OrderItem[];
}

interface Props {
  stats: Stats;
  recentOrders: Order[];
  statsError?: Error;
  recentOrdersError?: Error;
}

const cards = [
  { key: "usersCount", label: "ผู้ใช้ทั้งหมด", icon: Users },
  { key: "customersCount", label: "ลูกค้าทั้งหมด", icon: UserCircle },
  { key: "productsCount", label: "สินค้าทั้งหมด", icon: Package },
  { key: "ordersCount", label: "คำสั่งซื้อทั้งหมด", icon: ShoppingCart },
  { key: "totalRevenue", label: "รายได้ทั้งหมด", icon: DollarSign },
  { key: "salesToday", label: "ยอดขายวันนี้", icon: TrendingUp },
];

export default function Dashboard({ stats, recentOrders, statsError, recentOrdersError }: Props) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <motion.div
        style={styles.statsGrid}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {statsError ? (
          <div style={styles.errorBox}>เกิดข้อผิดพลาดในการโหลดข้อมูลสถิติ</div>
        ) : (
          cards.map((c, idx) => {
            const Icon = c.icon;
            const value = stats[c.key as keyof Stats] || 0; // Use keyof Stats
            return (
              <motion.div
                key={c.key}
                variants={itemVariants}
                style={styles.statCard(idx)}
              >
                <div style={styles.cardContent}>
                  <p style={styles.cardLabel}>{c.label}</p>
                  <p style={styles.cardValue}>
                    {c.key.includes('Revenue') || c.key.includes('Sales') ? `${new Intl.NumberFormat('th-TH').format(value)} ฿` : new Intl.NumberFormat('th-TH').format(value)}
                  </p>
                </div>
                <Icon style={styles.cardIcon} />
              </motion.div>
            );
          })
        )}
      </motion.div>

      <motion.div
        style={styles.recentOrdersContainer}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, type: "spring" }}
      >
        <h2 style={styles.recentOrdersHeader}>🛒 คำสั่งซื้อล่าสุด</h2>
        {recentOrdersError ? (
          <div style={styles.errorBox}>เกิดข้อผิดพลาดในการโหลดข้อมูลคำสั่งซื้อล่าสุด</div>
        ) : recentOrders.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Invoice</th>
                  <th style={styles.th}>ลูกค้า</th>
                  <th style={styles.th}>วันที่</th>
                  <th style={{...styles.th, textAlign: 'right'}}>ยอดรวม</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => {
                  const total = (o.items || []).reduce((sum: number, item: OrderItem) => sum + (item.product?.price || 0) * item.quantity, 0);
                  return (
                    <tr key={o.id} style={styles.tr}>
                      <td style={{...styles.td, fontFamily: 'monospace'}}>#{o.id.slice(-6)}</td>
                      <td style={{...styles.td, fontWeight: 500}}>{o.customer?.name || "N/A"}</td>
                      <td style={styles.td}>{new Date(o.createdAt).toLocaleDateString('th-TH')}</td>
                      <td style={{...styles.td, fontWeight: 600, textAlign: 'right'}}>{new Intl.NumberFormat('th-TH').format(total)} ฿</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={styles.emptyText}>ยังไม่มีคำสั่งซื้อล่าสุด</p>
        )}
      </motion.div>
    </div>
  );
}