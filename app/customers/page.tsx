
'use client'

import useSWR from "swr";
import { motion } from "framer-motion";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect"; // Import useAuthRedirect
import { useRouter } from "next/navigation"; // Import useRouter

// Style Objects
const styles = {
  container: {
    padding: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#111827',
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
  },
  th: {
    padding: '1rem 1.5rem',
    textAlign: 'left' as const,
    fontSize: '0.75rem',
    color: '#4B5563',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    backgroundColor: '#F9FAFB',
  },
  tr: {
    borderBottom: '1px solid #F3F4F6',
  },
  td: {
    padding: '1rem 1.5rem',
    fontSize: '0.875rem',
    color: '#1F2937',
  },
  tdName: {
    fontWeight: 500,
  },
  tdEmail: {
    color: '#6B7280',
  },
  loadingText: {
    textAlign: 'center' as const,
    padding: '2rem',
  },
};

interface User { 
  id: string; 
  name: string; 
  email: string; 
  phone?: string; 
  address?: string; 
}

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function CustomersPage() {
  const { session, status } = useAuthRedirect(); // Use useAuthRedirect
  const router = useRouter(); // Use useRouter
  const { data: users, error } = useSWR<User[]>("/api/users", fetcher);

  // Check if user is admin
  if (status === "loading") return <div style={styles.loadingText}>Loading...</div>;
  if (!session || session.user.role !== "ADMIN") {
    router.push("/shop"); // Redirect non-admin users
    return null;
  }

  if (error) return <div style={styles.loadingText}>เกิดข้อผิดพลาด: ไม่สามารถโหลดข้อมูลผู้ใช้ได้</div>;
  if (!users) return <div style={styles.loadingText}>กำลังโหลดข้อมูลผู้ใช้...</div>;

  return (
    <motion.div 
      style={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.header}>
        <h1 style={styles.title}>ผู้ใช้</h1>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ชื่อ</th>
              <th style={styles.th}>อีเมล</th>
              <th style={styles.th}>เบอร์โทรศัพท์</th>
              <th style={styles.th}>ที่อยู่</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <motion.tr 
                key={user.id} 
                style={styles.tr}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <td style={{...styles.td, ...styles.tdName}}>{user.name}</td>
                <td style={{...styles.td, ...styles.tdEmail}}>{user.email}</td>
                <td style={styles.td}>{user.phone}</td>
                <td style={styles.td}>{user.address}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
