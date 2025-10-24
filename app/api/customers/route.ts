import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth"; // Import getServerSession
import { authOptions } from "@/lib/auth"; // Import authOptions

// GET /api/customers
// GET /api/customers?email=...
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");

  if (email) {
    const customer = await prisma.customer.findUnique({
      where: { email },
    });
    if (customer) {
      return NextResponse.json(customer);
    } else {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }
  }

  // If no email is provided, fetch all customers (ADMIN only)
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(customers);
}

// POST /api/customers
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, email, phone, address } = await req.json();

  // หาเลข id ล่าสุดในรูปแบบ c00x
  const lastCustomer = await prisma.customer.findFirst({
    orderBy: { createdAt: "desc" },
  });

  let newId = "c001";
  if (lastCustomer && /^c00\d+$/.test(lastCustomer.id)) {
    const num = parseInt(lastCustomer.id.slice(3)) + 1;
    newId = `c00${num}`.slice(-4); // c001, c002, ...
  }

  const newCustomer = await prisma.customer.create({
    data: {
      id: newId,
      name,
      email,
      phone,
      address,
    },
  });

  return NextResponse.json(newCustomer);
}
