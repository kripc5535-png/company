import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const { searchParams } = new URL(req.url);
  const isRecent = searchParams.get("recent") === "true";

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let whereClause = {};
  let take;

  if (isRecent) {
    take = 5;
  } else if (session.user.role === "USER") {
    const customer = await prisma.customer.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!customer) {
      return NextResponse.json([]); // No customer profile, no orders
    }
    whereClause = { customerId: customer.id };
  }
  // For ADMIN, whereClause remains empty, fetching all orders.

  const orders = await prisma.order.findMany({
    where: whereClause,
    take: take,
    include: {
      customer: true,
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // ✅ แปลงข้อมูล ส่ง price + name ไปด้วย
  const formatted = orders.map((o) => ({
    ...o,
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      name: i.product?.name ?? "",
      price: i.product?.price ?? 0,
      quantity: i.quantity,
    })),
  }));

  return NextResponse.json(formatted);
}

interface OrderItem {
  productId: string;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerId, items }: { customerId: string; items: OrderItem[] } = body;

    // ✅ หาเลข Invoice ล่าสุด
    const lastOrder = await prisma.order.findFirst({
      orderBy: { createdAt: "desc" },
      select: { invoiceNo: true },
    });

    let nextNo = 1;
    if (lastOrder?.invoiceNo) {
      const match = lastOrder.invoiceNo.match(/INV-(\d+)/);
      if (match) {
        nextNo = parseInt(match[1], 10) + 1;
      }
    }
    const invoiceNo = `INV-${nextNo.toString().padStart(4, "0")}`;

    // ตรวจสอบ stock
    for (const i of items) {
      const product = await prisma.product.findUnique({
        where: { id: i.productId },
      });
      if (!product || product.stock < i.quantity) {
        return NextResponse.json(
          { error: `สินค้า ${i.productId} สต็อกไม่พอ` },
          { status: 400 }
        );
      }
    }

    // ✅ สร้าง Order
    const order = await prisma.order.create({
      data: {
        customerId,
        invoiceNo,
        items: {
          create: items.map((i: OrderItem) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });

    // อัพเดต stock
    for (const i of items) {
      await prisma.product.update({
        where: { id: i.productId },
        data: { stock: { decrement: i.quantity } },
      });
    }

    // ✅ แปลงข้อมูลก่อนส่งออก
    const formatted = {
      ...order,
      items: order.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        name: i.product?.name ?? "",
        price: i.product?.price ?? 0,
        quantity: i.quantity,
      })),
    };

    return NextResponse.json(formatted, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "สร้าง Order ไม่สำเร็จ" },
      { status: 500 }
    );
  }
}
