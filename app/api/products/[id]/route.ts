import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth"; // Import getServerSession
import { authOptions } from "@/lib/auth"; // Import authOptions

// GET: ดึงสินค้าตาม ID
interface Params { id: string; }
export async function GET(req: Request, { params }: { params: Params }) {
  const { id } = params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
  return NextResponse.json(product);
}

// PUT: แก้ไขสินค้า
export async function PUT(req: Request, { params }: { params: Params }) {
  const session = await getServerSession(authOptions); // Get session

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const { name, description, price, stock } = await req.json();

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      description: description || "",
      price: parseFloat(price),
      stock: stock !== undefined ? parseInt(stock) : 0,
    },
  });

  return NextResponse.json(product);
}

// DELETE: ลบสินค้า
export async function DELETE(req: Request, { params }: { params: Params }) {
  const session = await getServerSession(authOptions); // Get session

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ message: "Deleted" });
}
