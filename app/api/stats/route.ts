import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [usersCount, customersCount, productsCount, ordersCount, salesToday] = await Promise.all([
      prisma.user.count(),
      prisma.customer.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: {
          createdAt: {
            gte: today,
          },
        },
        _count: {
          id: true,
        },
      }),
    ]);

    const allOrderItems = await prisma.orderItem.findMany({
      include: {
        product: true,
      },
    });

    const totalRevenueAmount = allOrderItems.reduce((acc, item) => {
        return acc + item.quantity * (item.product?.price || 0);
    }, 0);

    return NextResponse.json({
      usersCount,
      customersCount,
      productsCount,
      ordersCount,
      totalRevenue: totalRevenueAmount,
      salesToday: salesToday._count.id,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
