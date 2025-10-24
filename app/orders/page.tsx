
'use client'

import useSWR from "swr";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect"; // Import useAuthRedirect

// Style Objects
const styles = {
  container: { padding: '2rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827' },
  filterSelect: { padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid #D1D5DB' },
  tableContainer: { backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: { padding: '1rem 1.5rem', textAlign: 'left' as const, fontSize: '0.75rem', color: '#4B5563', textTransform: 'uppercase' as const, letterSpacing: '0.05em', backgroundColor: '#F9FAFB' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#1F2937', verticalAlign: 'middle' },
  statusSelect: { padding: '0.25rem 0.5rem', borderRadius: '9999px', border: '1px solid', backgroundColor: 'transparent' },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
};

const statusStyles: { [key: string]: React.CSSProperties } = {
  PENDING: { borderColor: '#FBBF24', color: '#D97706' },
  SHIPPED: { borderColor: '#60A5FA', color: '#2563EB' },
  DELIVERED: { borderColor: '#34D399', color: '#059669' },
  CANCELED: { borderColor: '#F87171', color: '#B91C1C' },
};

const OrderStatus = ["PENDING", "SHIPPED", "DELIVERED", "CANCELED"];

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

interface Order { id: string; invoiceNo: string; customer: { name: string }; createdAt: string; status: "PENDING" | "SHIPPED" | "DELIVERED" | "CANCELED"; items: OrderItem[]; }

export default function Orders() {
  useAuthRedirect(); // Use useAuthRedirect
  const { data: orders, error, mutate } = useSWR<Order[]>("/api/orders", fetcher);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
      // optimistic update of local cache
      if (orders) {
        const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
        // update local cache without revalidation
        await mutate(updated, false);
      }

      // persist change to server
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      // revalidate to ensure consistency
      await mutate();
    } catch (err) {
      console.error('Failed to update order status', err);
      // rollback / revalidate
      await mutate();
    }
  };

const filteredOrders = orders?.filter(order => statusFilter ? order.status === statusFilter : true);

  return (
    <motion.div style={styles.container} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={styles.header}>
        <h1 style={styles.title}>Orders</h1>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={styles.filterSelect}
        >
          <option value="">All</option>
          {OrderStatus.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <motion.div style={styles.tableContainer} initial={{ y: 10 }} animate={{ y: 0 }}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Invoice</th>
              <th style={styles.th}>Customer</th>
              <th style={styles.th}>Date</th>
              <th style={{ ...styles.th, textAlign: 'right' }}>Total</th>
              <th style={{ ...styles.th, textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={5} style={styles.loadingText}>Failed to load orders.</td>
              </tr>
            )}

            {!orders && !error && (
              <tr>
                <td colSpan={5} style={styles.loadingText}>Loading...</td>
              </tr>
            )}

            {filteredOrders && filteredOrders.map((order) => {
              const total = (order.items || []).reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
              return (
                <motion.tr key={order.id} style={styles.tr} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <td style={styles.td}>#{order.invoiceNo?.slice(-6) || 'N/A'}</td>
                  <td style={styles.td}>{order.customer.name}</td>
                  <td style={styles.td}>{new Date(order.createdAt).toLocaleDateString('th-TH')}</td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>{new Intl.NumberFormat('th-TH').format(total)} ฿</td>
                  <td style={{ ...styles.td, textAlign: 'center' }}>
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value as Order['status'])}
                      style={{ ...styles.statusSelect, ...statusStyles[order.status] }}
                    >
                      {OrderStatus.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
