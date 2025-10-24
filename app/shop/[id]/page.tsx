'use client'

import { useState } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { motion } from "framer-motion";
import Image from "next/image";
import { useCart } from "@/app/context/CartContext";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";
import Toast from "@/components/Toast";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '2.5rem auto',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
  },
  productHeader: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '1.5rem',
  },
  productImage: {
    borderRadius: '0.75rem',
    objectFit: 'cover' as const,
  },
  productDetails: {
    textAlign: 'center' as const,
  },
  productName: {
    fontSize: '2.25rem',
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: '0.5rem',
  },
  productPrice: {
    fontSize: '1.75rem',
    color: '#4B5563',
    marginBottom: '1rem',
  },
  productDescription: {
    fontSize: '1rem',
    color: '#6B7280',
    lineHeight: '1.5',
    marginBottom: '1.5rem',
  },
  stockInfo: {
    fontSize: '0.875rem',
    color: '#4B5563',
    marginBottom: '1.5rem',
  },
  addToCartButton: {
    padding: '1rem 2rem',
    backgroundColor: '#10B981',
    color: 'white',
    fontWeight: 'bold',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.125rem',
    transition: 'background-color 0.2s',
  },
  quantityControl: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  quantityButton: {
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '9999px',
    border: '1px solid #D1D5DB',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    color: '#4B5563',
    fontSize: '1.25rem',
  },
  quantityInput: {
    width: '3rem',
    textAlign: 'center' as const,
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    padding: '0.5rem',
  },
  loadingText: { textAlign: 'center' as const, padding: '2rem' },
  errorText: { textAlign: 'center' as const, padding: '2rem', color: 'red' },
};

// Media query for larger screens
if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
  styles.container.flexDirection = 'row';
  styles.productHeader.flexDirection = 'row';
  styles.productHeader.alignItems = 'flex-start';
  styles.productDetails.textAlign = 'left';
}

export default function ProductDetailPage() {
  const { session, status } = useAuthRedirect();
  const { id } = useParams();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState<string | null>(null);

  const { data: product, error } = useSWR<Product>(id ? `/api/products/${id}` : null, fetcher);

  if (status === "loading") return <div style={styles.loadingText}>Loading...</div>;
  if (!session) return null; // Redirect handled by hook

  if (error) return <div style={styles.errorText}>Error loading product details.</div>;
  if (!product) return <div style={styles.loadingText}>Loading product details...</div>;

  const handleAddToCart = () => {
    if (quantity > 0 && quantity <= product.stock) {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
        quantity: quantity, // Quantity to add to cart
      });
      setToast("เพิ่มสินค้าลงในตะกร้าแล้ว!");
    } else if (quantity > product.stock) {
      setToast("สินค้าในสต็อกไม่เพียงพอ");
    } else {
      setToast("กรุณาระบุจำนวนสินค้าที่ถูกต้อง");
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity > 0 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    } else if (newQuantity > product.stock) {
      setToast(`มีสินค้าในสต็อกเพียง ${product.stock} ชิ้น`);
      setQuantity(product.stock);
    } else {
      setQuantity(1); // Minimum quantity is 1
    }
  };

  return (
    <motion.div
      style={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.productHeader}>
        <Image
          src={product.imageUrl || "/placeholder-image.jpg"}
          alt={product.name}
          width={400}
          height={400}
          style={styles.productImage}
        />
        <div style={styles.productDetails}>
          <h1 style={styles.productName}>{product.name}</h1>
          <p style={styles.productPrice}>{product.price.toFixed(2)} ฿</p>
          <p style={styles.productDescription}>{product.description}</p>
          <p style={styles.stockInfo}>คงเหลือ: {product.stock} ชิ้น</p>

          <div style={styles.quantityControl}>
            <button
              style={styles.quantityButton}
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
            >
              -
            </button>
            <input
              type="number"
              style={styles.quantityInput}
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value === '' ? 1 : parseInt(e.target.value, 10))}
              min="1"
              max={product.stock}
            />
            <button
              style={styles.quantityButton}
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= product.stock}
            >
              +
            </button>
          </div>

          <button
            style={styles.addToCartButton}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? "สินค้าหมด" : "เพิ่มลงในตะกร้า"}
          </button>
        </div>
      </div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </motion.div>
  );
}
