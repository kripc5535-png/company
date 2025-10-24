import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth"; // Import getServerSession
import { authOptions } from "@/lib/auth"; // Import authOptions

// GET: ดึงสินค้าทั้งหมด
export async function GET() {
  const products = await prisma.product.findMany();
  return NextResponse.json(products);
}

// POST: สร้างสินค้าใหม่ พร้อม ID แบบ p001, p002,...
export async function POST(req: Request) {
  const session = await getServerSession(authOptions); // Get session

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, description, price, stock } = await req.json();

  // หา product ล่าสุดเพื่อสร้าง ID
  const lastProduct = await prisma.product.findFirst({
    orderBy: { createdAt: "desc" },
  });

  let newId = "p001";
  if (lastProduct) {
    const lastNum = parseInt(lastProduct.id.slice(1));
    const nextNum = (lastNum + 1).toString().padStart(3, "0");
    newId = `p${nextNum}`;
  }

  const product = await prisma.product.create({
    data: {
      id: newId,
      name,
      description: description || "",
      price: parseFloat(price),
      stock: stock !== undefined ? parseInt(stock) : 0,
    },
  });

  return NextResponse.json(product);
}
