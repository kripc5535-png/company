import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth"; // Import getServerSession
import { authOptions } from "@/lib/auth"; // Import authOptions

// GET /api/customers/[id]
export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params; // <-- await ที่นี่
  if (!id) return NextResponse.json({ error: "ID not found" }, { status: 400 });

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer)
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });

  return NextResponse.json(customer);
}

// PUT /api/customers/[id]
export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const { id } = await context.params;

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Allow ADMIN to update any customer, or USER to update their own profile
  if (session.user.role !== "ADMIN" && session.user.id !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, phone, address } = await req.json();

  try {
    const updated = await prisma.customer.update({
      where: { id },
      data: { name, email, phone, address },
    });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: "Update failed", details: String(err) }, { status: 500 });
  }
}

// DELETE /api/customers/[id]
export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    await prisma.customer.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
  } catch (err) {
    return NextResponse.json({ error: "Delete failed", details: String(err) }, { status: 500 });
  }
}
