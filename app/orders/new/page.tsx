'use client'

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";

interface Product { id: string; name: string; price: number; stock: number; }
interface Customer { id: string; name: string; email: string; address?: string; }

// Style Objects
const styles = {
  container: { padding: '2rem' },
  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2rem',
    alignItems: 'flex-start' as const,
  },
  productListColumn: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  sectionTitle: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1F2937' },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1rem',
  },
  productCard: {
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    border: '1px solid #E5E7EB',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: { fontWeight: 'bold', color: '#1F2937' },
  productPrice: { fontSize: '0.875rem', color: '#4B5563' },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    padding: '0.5rem 0.75rem',
    backgroundColor: '#2563EB',
    color: 'white',
    fontWeight: 600,
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.875rem',
  },
  orderSummaryColumn: {
    position: 'sticky' as const,
    top: '6rem',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    padding: '1.5rem',
  },
  summaryTitle: { fontSize: '1.25rem', fontWeight: 'bold', color: '#1F2937', paddingBottom: '1rem', marginBottom: '1rem', borderBottom: '1px solid #E5E7EB' },
  customerInfo: { display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  customerInfoTitle: { fontSize: '1.125rem', fontWeight: 600, color: '#374151' },
  customerInfoText: { color: '#4B5563' },
  itemDetails: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' },
  itemName: { fontWeight: 600, color: '#1F2937' },
  itemPrice: { color: '#6B7280' },
  quantityControl: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  quantityButton: { width: '1.5rem', height: '1.5rem', borderRadius: '9999px', border: '1px solid #D1D5DB', color: '#4B5563', cursor: 'pointer', backgroundColor: 'transparent' },
  emptyItems: { textAlign: 'center' as const, padding: '2rem', color: '#6B7280' },
  totalSection: { borderTop: '1px solid #E5E7EB', paddingTop: '1rem', marginTop: '1rem', display: 'flex', flexDirection: 'column' as const, gap: '0.5rem' },
  totalText: { display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: 600 },
  confirmButton: { width: '100%', marginTop: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#10B981', color: 'white', fontWeight: 'bold', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontSize: '1.125rem' },
  loadingText: { padding: '2.5rem', textAlign: 'center' as const },
  noCustomerContainer: {
    maxWidth: '960px',
    margin: '2rem auto',
    textAlign: 'center' as const,
    padding: '2.5rem',
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  noCustomerTitle: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1F2937' },
  noCustomerText: { marginTop: '0.5rem', fontSize: '1rem', color: '#4B5563' },
};

// Media queries
if (typeof window !== 'undefined') {
  if (window.matchMedia('(min-width: 1024px)').matches) {
    styles.gridContainer.gridTemplateColumns = '2fr 1fr';
  }
}

export default function NewOrder() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<{ productId: string; quantity: number }[]>([]);
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    fetch("/api/products").then(r => r.json()).then(setProducts);
  }, []);

  useEffect(() => {
    if (session?.user?.email) {
      fetch(`/api/customers?email=${session.user.email}`)
        .then(res => res.ok ? res.json() : null)
        .then(customerData => {
          if (customerData?.id) {
            setCustomer(customerData);
            setCustomerId(customerData.id);
          }
        });
    }
  }, [session]);

  const updateItemQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setItems(prev => prev.filter(i => i.productId !== productId));
    } else {
      setItems(prev => prev.map(i => i.productId === productId ? { ...i, quantity: newQuantity } : i));
    }
  };

  const addItem = (productId: string) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        return prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  async function handleSubmit() {
    if (!customerId || items.length === 0) {
      alert("กรุณาเลือกสินค้าอย่างน้อย 1 รายการ");
      return;
    }
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId, items }),
    });
    if (res.ok) {
      router.push("/OrderHistory");
    } else {
      alert("สร้างออเดอร์ไม่สำเร็จ");
    }
  }

  const total = (items || []).reduce((sum, i) => {
    const product = products.find(p => p.id === i.productId);
    return sum + (product?.price || 0) * i.quantity;
  }, 0);

  if (!session) {
    return <div style={styles.loadingText}>กำลังโหลดข้อมูลผู้ใช้...</div>;
  }

  if (!customer) {
    return (
      <div style={styles.noCustomerContainer}>
          <h3 style={styles.noCustomerTitle}>ไม่พบข้อมูลลูกค้า</h3>
          <p style={styles.noCustomerText}>เราไม่พบข้อมูลลูกค้าที่ผูกกับบัญชีของคุณ</p>
          <p style={styles.noCustomerText}>กรุณาติดต่อผู้ดูแลระบบเพื่อลงทะเบียนข้อมูลลูกค้า</p>
      </div>
    );
  }

  return (
    <motion.div style={styles.container} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 style={styles.title}>สร้างออเดอร์ใหม่</h1>
        <div style={styles.gridContainer}>
            <div style={styles.productListColumn}>
                <h2 style={styles.sectionTitle}>รายการสินค้าทั้งหมด</h2>
                <div style={styles.productGrid}>
                    {products.map(p => (
                    <motion.div 
                      key={p.id} 
                      style={styles.productCard}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                        <div>
                        <p style={styles.productName}>{p.name}</p>
                        <p style={styles.productPrice}>฿{p.price}</p>
                        </div>
                        <button onClick={() => addItem(p.id)} style={styles.addButton}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{height: '1rem', width: '1rem'}} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            <span>เพิ่ม</span>
                        </button>
                    </motion.div>
                    ))}
                </div>
            </div>

            <div style={styles.orderSummaryColumn}>
                <div style={styles.summaryCard}>
                    <h2 style={styles.summaryTitle}>สรุปรายการ</h2>
                    
                    <div style={styles.customerInfo}>
                        <h3 style={styles.customerInfoTitle}>ข้อมูลผู้สั่ง</h3>
                        <p style={styles.customerInfoText}>ชื่อ: {customer.name}</p>
                        <p style={styles.customerInfoText}>ที่อยู่: {customer.address}</p>
                    </div>

                    <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                        {items.length > 0 ? (
                            items.map(i => {
                                const product = products.find(p => p.id === i.productId);
                                if (!product) return null;
                                return (
                                <div key={i.productId} style={styles.itemDetails}>
                                    <div>
                                        <p style={styles.itemName}>{product.name}</p>
                                        <p style={styles.itemPrice}>฿{product.price.toFixed(2)}</p>
                                    </div>
                                    <div style={styles.quantityControl}>
                                        <button onClick={() => updateItemQuantity(i.productId, i.quantity - 1)} style={styles.quantityButton}>-</button>
                                        <span>{i.quantity}</span>
                                        <button onClick={() => updateItemQuantity(i.productId, i.quantity + 1)} style={styles.quantityButton}>+</button>
                                    </div>
                                </div>
                                );
                            })
                        ) : (
                            <p style={styles.emptyItems}>ยังไม่มีสินค้าในรายการ</p>
                        )}
                    </div>

                    {items.length > 0 && (
                        <div style={styles.totalSection}>
                            <div style={styles.totalText}>
                                <span>รวมทั้งหมด</span>
                                <span>฿{total.toFixed(2)}</span>
                            </div>
                            <button onClick={handleSubmit} style={styles.confirmButton}>
                                ยืนยันการสั่งซื้อ
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </motion.div>
  );
}