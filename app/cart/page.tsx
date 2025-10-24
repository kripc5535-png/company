
'use client'

import { useCart } from "@/app/context/CartContext";

import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";

import { motion } from "framer-motion";

import Image from "next/image";

import Link from "next/link";

import { useRouter } from "next/navigation"; // Import useRouter

import { useState } from "react"; // Import useState

import Toast from "@/components/Toast"; // Import Toast



// Style Objects

const styles = {

  container: { padding: '2rem', maxWidth: '1200px', margin: 'auto' },

  title: { fontSize: '2.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '2rem' },

  gridContainer: {

    display: 'grid',

    gridTemplateColumns: '1fr',

    gap: '2rem',

  },

  cartItemsContainer: {

    backgroundColor: 'white',

    borderRadius: '1rem',

    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',

    overflow: 'hidden',

  },

  cartItem: {

    display: 'flex',

    alignItems: 'center',

    padding: '1rem',

    borderBottom: '1px solid #E5E7EB',

  },

  itemImage: {

    width: '80px',

    height: '80px',

    borderRadius: '0.5rem',

    objectFit: 'cover' as const,

    marginRight: '1rem',

  },

  itemDetails: {

    flexGrow: 1,

    display: 'flex',

    flexDirection: 'column' as const,

  },

  itemName: { fontSize: '1.125rem', fontWeight: 'bold', color: '#1F2937' },

  itemPrice: { color: '#4B5563' },

  quantityControl: {

    display: 'flex',

    alignItems: 'center',

    gap: '0.5rem',

  },

  quantityButton: {

    width: '2rem',

    height: '2rem',

    borderRadius: '9999px',

    border: '1px solid #D1D5DB',

    backgroundColor: 'transparent',

    cursor: 'pointer',

    color: '#4B5563',

  },

  removeButton: {

    backgroundColor: '#EF4444',

    color: 'white',

    border: 'none',

    padding: '0.5rem 1rem',

    borderRadius: '0.5rem',

    cursor: 'pointer',

    marginLeft: '1rem',

  },

  cartSummaryContainer: {

    backgroundColor: 'white',

    borderRadius: '1rem',

    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',

    padding: '1.5rem',

    display: 'flex',

    flexDirection: 'column' as const,

    gap: '1rem',

  },

  summaryRow: {

    display: 'flex',

    justifyContent: 'space-between',

    fontSize: '1rem',

    color: '#1F2937',

  },

  totalRow: {

    display: 'flex',

    justifyContent: 'space-between',

    fontSize: '1.25rem',

    fontWeight: 'bold',

    color: '#111827',

    borderTop: '1px solid #E5E7EB',

    paddingTop: '1rem',

    marginTop: '1rem',

  },

  checkoutButton: {

    width: '100%',

    padding: '1rem',

    backgroundColor: '#10B981',

    color: 'white',

    fontWeight: 'bold',

    borderRadius: '0.5rem',

    border: 'none',

    cursor: 'pointer',

    fontSize: '1.125rem',

  },

  emptyCart: {

    textAlign: 'center' as const,

    padding: '2rem',

    color: '#6B7280',

  },

  loadingText: { textAlign: 'center' as const, padding: '2rem' },

};



export default function CartPage() {

  const { session, status } = useAuthRedirect();

    const { cartItems, removeFromCart, updateQuantity, clearCart, getCartSubtotal, getCartTaxAmount, getCartTotalWithTax } = useCart();

    const router = useRouter();

    const [isProcessingOrder, setIsProcessingOrder] = useState(false);

    const [toast, setToast] = useState<string | null>(null);

  

    if (status === "loading") return <div style={styles.loadingText}>กำลังโหลด...</div>;

    if (!session) return null; // Redirect handled by hook

  

    const handleCheckout = async () => {

      setIsProcessingOrder(true);

      try {

        // 1. Get or create customerId

        console.log("Fetching customer ID for email:", session?.user?.email);

        const customerRes = await fetch(`/api/customers?email=${session?.user?.email}`);

        let customer;

  

        if (!customerRes.ok) {

                    if (!session?.user?.email) {

                      setToast("ไม่พบอีเมลผู้ใช้ในเซสชัน. ไม่สามารถสร้างข้อมูลลูกค้าได้.");

                      setIsProcessingOrder(false);

                      return;

                    }

  

                    // If customer not found, create a new one

  

                    console.log("Customer not found, attempting to create new customer.");

  

          

  

                    // Fetch user profile to get phone and address

  

                    const userProfileRes = await fetch("/api/profile");

  

                    const userProfile = userProfileRes.ok ? await userProfileRes.json() : {};

  

          

  

                    const createCustomerRes = await fetch("/api/customers", {

  

                      method: "POST",

  

                      headers: { "Content-Type": "application/json" },

  

                      body: JSON.stringify({

  

                        name: userProfile.name || session?.user?.name || "Guest User",

  

                        email: userProfile.email || session?.user?.email,

  

                        phone: userProfile.phone || "",

  

                        address: userProfile.address || "",

  

                      }),

  

                    });

  

          if (!createCustomerRes.ok) {

            throw new Error("Failed to create new customer");

          }

          customer = await createCustomerRes.json();

        } else {

          customer = await customerRes.json();

        }

        const customerId = customer.id;

  

        // 2. Prepare order items

        const orderItems = cartItems.map(item => ({

          productId: item.id,

          quantity: item.quantity,

        }));

  

        // 3. Send order to API

        const orderRes = await fetch("/api/orders", {

          method: "POST",

          headers: { "Content-Type": "application/json" },

          body: JSON.stringify({ customerId, items: orderItems }),

        });

  

        if (!orderRes.ok) {

          const errorData = await orderRes.json();

          throw new Error(errorData.error || "Failed to create order");

        }

  

        // 4. Clear cart and show success

        clearCart();

        setToast("สั่งซื้อสำเร็จ! คุณสามารถดูใบเสร็จได้ในประวัติการสั่งซื้อ");

        setTimeout(() => {

          setToast(null);

          router.push(`/OrderHistory`); // Redirect to order history

        }, 3000);

  

      } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any

        console.error("Checkout error:", error);

        setToast(error.message || "เกิดข้อผิดพลาดในการสั่งซื้อ");

      } finally {

        setIsProcessingOrder(false);

      }

    };

  

    return (

      <motion.div style={styles.container} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

        <h1 style={styles.title}>ตะกร้าสินค้า</h1>

  

        {cartItems.length === 0 ? (

          <div style={styles.emptyCart}>

            <p>ยังไม่มีสินค้าในตะกร้า</p>

            <Link href="/shop" style={{ color: '#2563EB', textDecoration: 'underline', marginTop: '1rem', display: 'inline-block' }}>

              เลือกซื้อสินค้า

            </Link>

          </div>

        ) : (

          <div style={styles.gridContainer}>

            <div style={styles.cartItemsContainer}>

              {cartItems.map((item) => (

                <div key={item.id} style={styles.cartItem}>

                  <Image

                    src={item.imageUrl || "https://via.placeholder.com/80x80"}

                    alt={item.name}

                    width={80}

                    height={80}

                    style={styles.itemImage}

                  />

                  <div style={styles.itemDetails}>

                    <span style={styles.itemName}>{item.name}</span>

                    <span style={styles.itemPrice}>{item.price} ฿</span>

                  </div>

                  <div style={styles.quantityControl}>

                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={styles.quantityButton}>-</button>

                    <span>{item.quantity}</span>

                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={styles.quantityButton}>+</button>

                  </div>

                  <button onClick={() => removeFromCart(item.id)} style={styles.removeButton}>ลบ</button>

                </div>

              ))}

            </div>

  

            <div style={styles.cartSummaryContainer}>

              <div style={styles.summaryRow}>

                <span>ราคาสินค้าทั้งหมด:</span>

                <span>{getCartSubtotal().toFixed(2)} ฿</span>

              </div>

              <div style={styles.summaryRow}>

                <span>ภาษี (7%):</span>

                <span>{getCartTaxAmount().toFixed(2)} ฿</span>

              </div>

              <div style={styles.totalRow}>

                <span>รวมทั้งหมด:</span>

                <span>{getCartTotalWithTax().toFixed(2)} ฿</span>

              </div>

              <button

                style={styles.checkoutButton}

                onClick={handleCheckout}

                disabled={isProcessingOrder || cartItems.length === 0}

              >

                {isProcessingOrder ? "กำลังดำเนินการ..." : "ดำเนินการชำระเงิน"}

              </button>

            </div>

          </div>

        )}

        {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      </motion.div>

    );

  }
