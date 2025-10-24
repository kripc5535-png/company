'use client'

import { useState, useEffect, ChangeEvent } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";
import Toast from "@/components/Toast";

interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  imageUrl?: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const styles = {
  container: {
    maxWidth: '900px',
    margin: '2.5rem auto',
    padding: '2.5rem',
    backgroundColor: '#F9FAFB',
    borderRadius: '1rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    gap: '2.5rem',
  },
  profileSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: '1rem',
  },
  profileImage: {
    width: '128px',
    height: '128px',
    borderRadius: '50%',
    objectFit: 'cover' as const,
    border: '4px solid white',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  uploadButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3B82F6',
    color: 'white',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    border: 'none',
    fontSize: '0.875rem',
  },
  formContainer: {
    flex: 1,
  },
  title: {
    fontSize: '2.25rem',
    fontWeight: 'bold',
    marginBottom: '2rem',
    color: '#111827',
  },
  form: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1.5rem',
  },
  input: {
    width: '100%',
    padding: '0.875rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    backgroundColor: 'white',
  },
  textarea: {
    width: '100%',
    padding: '0.875rem',
    border: '1px solid #D1D5DB',
    borderRadius: '0.5rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    backgroundColor: 'white',
    gridColumn: 'span 2',
  },
  button: {
    gridColumn: 'span 2',
    padding: '1rem',
    backgroundColor: '#16A34A',
    color: 'white',
    fontWeight: 600,
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    marginTop: '1rem',
  },
  loadingText: {
    padding: '1rem',
    textAlign: 'center' as const,
  },
};

export default function ProfilePage() {
  const { session, status } = useAuthRedirect();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(
    "/placeholder.jpg"
  );
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const { data: userData, error: swrError } = useSWR<UserProfile>(
    session ? `/api/profile` : null,
    fetcher
  );

  useEffect(() => {
    if (status === "loading" || !session) return;

    if (swrError) {
      console.error("Error fetching user data:", swrError);
      setToast("ไม่สามารถโหลดข้อมูลโปรไฟล์ได้");
      setLoading(false);
      return;
    }

    if (userData) {
      setName(userData.name || "");
      setEmail(userData.email || "");
      setPhone(userData.phone || "");
      setAddress(userData.address || "");
      setPostalCode(userData.postalCode || "");
      setImageUrl(userData.imageUrl || "/placeholder.jpg");
      setLoading(false);
    }
  }, [session, status, userData, swrError]);

  if (status === "loading" || loading) {
    return <div style={styles.loadingText}>Loading profile...</div>;
  }

  if (!session) {
    return null; // Redirect handled by hook
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const res = await fetch(`/api/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address, postalCode }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Update failed");
      }
      setToast("บันทึกข้อมูลโปรไฟล์สำเร็จ");
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error("Failed to update profile:", error);
      setToast(error.message || "เกิดข้อผิดพลาดในการบันทึกโปรไฟล์");
    }
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div
      style={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={styles.profileSection}>
        <img
          src={imageUrl}
          alt="Profile"
          style={styles.profileImage}
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: "none" }}
          id="profile-image-upload"
        />
        <label htmlFor="profile-image-upload" style={styles.uploadButton}>
          เปลี่ยนรูปโปรไฟล์
        </label>
      </div>
      <div style={styles.formContainer}>
        <h2 style={styles.title}>แก้ไขโปรไฟล์</h2>
        <form style={styles.form} onSubmit={handleSubmit}>
          <input
            style={styles.input}
            placeholder="ชื่อ"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            style={styles.input}
            placeholder="อีเมล"
            value={email}
            readOnly // Email should not be editable
          />
          <input
            style={styles.input}
            placeholder="เบอร์โทรศัพท์"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            type="tel"
          />
          <input
            style={styles.input}
            placeholder="รหัสไปรษณีย์"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
          />
          <textarea
            style={styles.textarea}
            placeholder="ที่อยู่"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={4}
          />
          <button style={styles.button}>
            บันทึกข้อมูล
          </button>
        </form>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </motion.div>
  );
}