'use client'

import { useParams } from "next/navigation";
import useSWR from "swr";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";

// Define interfaces for data
interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Customer {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  postalCode?: string;
}

interface User {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  postalCode?: string | null;
}

interface Order {
  id: string;
  invoiceNo: string;
  createdAt: string;
  customer: Customer;
  user?: User;
  items: OrderItem[];
}

const TAX_RATE = 0.07; // 7% tax rate

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const styles = {
  container: {
    maxWidth: '800px',
    margin: '2rem auto',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: '0.5rem',
  },
  subTitle: {
    fontSize: '1rem',
    color: '#4B5563',
    marginBottom: '1.5rem',
  },
  invoiceDetailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    marginBottom: '1.5rem',
    borderBottom: '1px solid #E5E7EB',
    paddingBottom: '1rem',
  },
  sellerInfo: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  customerDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  detailValue: {
    color: '#4B5563',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: '1rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginBottom: '1.5rem',
  },
  th: {
    padding: '0.75rem',
    textAlign: 'left' as const,
    borderBottom: '1px solid #E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  td: {
    padding: '0.75rem',
    borderBottom: '1px solid #E5E7EB',
  },
  totalRow: {
    fontWeight: 'bold',
    backgroundColor: '#F9FAFB',
  },
  printButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#2563EB',
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.125rem',
    marginTop: '2rem',
  },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
  errorText: { textAlign: 'center' as const, padding: '2rem', color: 'red' },
  footerGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    marginTop: '2rem',
  },
  notesSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  notesBox: {
    border: '1px solid #E5E7EB',
    minHeight: '6rem',
    borderRadius: '0.5rem',
    padding: '0.5rem',
  },
  signatorySection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  signatoryBox: {
    border: '1px solid #E5E7EB',
    minHeight: '6rem',
    borderRadius: '0.5rem',
    padding: '0.5rem',
  },
};

const generateRandomTaxId = () => {
  let taxId = '';
  for (let i = 0; i < 13; i++) {
    taxId += Math.floor(Math.random() * 10);
  }
  return taxId;
};

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return "วันที่ไม่ถูกต้อง";
  }
};

export default function InvoicePage() {
  const { id } = useParams();
  const componentRef = useRef<HTMLDivElement>(null);

  const { data: order, error } = useSWR<Order>(id ? `/api/orders/${id}` : null, fetcher);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: order ? `Invoice-${order.invoiceNo}` : "Invoice",
  } as any);

  const [canPrint, setCanPrint] = useState(false);

  useEffect(() => {
    if (componentRef.current) {
      setCanPrint(true);
    }
  }, []);

  if (error) return <div style={styles.errorText}>Error loading invoice details.</div>;
  if (!order || !order.customer || !order.items) return <div style={styles.loadingText}>กำลังโหลดข้อมูลใบแจ้งหนี้...</div>;

  console.log("Order data for invoice:", order);
  console.log("Customer data for invoice:", order.customer);

  const subtotal = (order.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxAmount = subtotal * TAX_RATE;
  const totalAmount = subtotal + taxAmount;

  return (
    <motion.div
      style={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div ref={componentRef} style={{ padding: '1rem' }}> {/* Printable area */}
        <div style={styles.header}>
          <h1 style={styles.title}>ใบกำกับภาษี / ใบเสร็จรับเงิน</h1>
          {order.invoiceNo && <p style={styles.subTitle}><strong>เลขที่:</strong> {order.invoiceNo} / <strong>ปีที่:</strong> {new Date(order.createdAt).getFullYear()}</p>}
        </div>

        <div style={styles.invoiceDetailsGrid}>


          {order.customer && (
            <div style={styles.customerDetails}>
              <p style={styles.detailLabel}>รายละเอียดลูกค้า</p>
              <p style={styles.detailValue}><strong>ลูกค้า:</strong> {(order.user?.name || order.user?.name) || 'N/A'}</p>
              <p style={styles.detailValue}><strong>ที่อยู่:</strong> {(order.user?.address || order.user?.address) || 'N/A'}</p>
              <p style={styles.detailValue}><strong>โทรศัพท์:</strong> {(order.user?.phone || order.user?.phone) || 'N/A'}</p>
              <p style={styles.detailValue}><strong>เลขประจำตัวผู้เสียภาษี:</strong> {generateRandomTaxId()}</p>
              <p style={styles.detailValue}><strong>อีเมล:</strong> {(order.user?.email || order.user?.email) || 'N/A'}</p>
              <p style={styles.detailValue}><strong>วันที่:</strong> {formatDate(order.createdAt)}</p>
            </div>
          )}
        </div>

        <h2 style={styles.sectionTitle}>รายการสินค้า</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>รายการสินค้า</th>
              <th style={styles.th}>จำนวน</th>
              <th style={styles.th}>ราคาต่อหน่วย</th>
              <th style={{...styles.th, textAlign: 'right'}}>จำนวนเงิน</th>
            </tr>
          </thead>
          <tbody>
            {(order.items || []).map((item) => (
              <tr key={item.id}>
                <td style={styles.td}>{item.name || 'N/A'}</td>
                <td style={styles.td}>{item.quantity || 0}</td>
                <td style={styles.td}>{(item.price || 0).toFixed(2)} ฿</td>
                <td style={{...styles.td, textAlign: 'right'}}>{((item.price || 0) * (item.quantity || 0)).toFixed(2)} ฿</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>ยอดรวม (ไม่รวมภาษี)</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>{subtotal.toFixed(2)} ฿</td>
            </tr>
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>ส่วนลด</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>0.00 ฿</td>
            </tr>
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>ค่าจัดส่ง</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>0.00 ฿</td>
            </tr>
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>รวมราคาสุทธิ</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>{subtotal.toFixed(2)} ฿</td>
            </tr>
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>ภาษีมูลค่าเพิ่ม (7%)</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>{taxAmount.toFixed(2)} ฿</td>
            </tr>
            <tr style={styles.totalRow}>
              <td colSpan={3} style={styles.td}>ยอดรวมทั้งหมด</td>
              <td style={{...styles.td, textAlign: 'right'}}>{totalAmount.toFixed(2)} ฿</td>
            </tr>
            <tr>
              <td colSpan={3} style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>ราคาไม่รวมภาษีมูลค่าเพิ่ม</td>
              <td style={{...styles.td, textAlign: 'right', fontWeight: 'bold'}}>{subtotal.toFixed(2)} ฿</td>
            </tr>
          </tbody>
        </table>

        <div style={styles.footerGrid}>
          <div style={styles.notesSection}>
            <p style={styles.detailLabel}>หมายเหตุ</p>
            <div style={styles.notesBox}></div>
          </div>
          <div style={styles.signatorySection}>
            <p style={styles.detailLabel}>ผู้มีอำนาจลงนาม</p>
            <div style={styles.signatoryBox}></div>
          </div>
        </div>
      </div>

      <button onClick={handlePrint} style={styles.printButton} disabled={!canPrint}>
        ดาวน์โหลด PDF
      </button>
    </motion.div>
  );
}
