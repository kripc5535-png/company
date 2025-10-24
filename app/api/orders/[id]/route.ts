import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth"; // Import getServerSession
import { authOptions } from "@/lib/auth"; // Import authOptions

export async function GET(req: Request, context: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            name: true,
            email: true,
            phone: true,
            address: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
            address: true,
            postalCode: true,
          },
        },
        items: {
          select: {
            id: true,
            productId: true,
            quantity: true,
            product: {
              select: {
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // If not ADMIN, ensure user can only view their own orders
    // Prioritize user data for display if available
    const customerData = order.user ? {
      name: order.user.name,
      email: order.user.email,
      phone: order.user.phone,
      address: order.user.address,
    } : order.customer;

    if (session.user.role !== "ADMIN" && order.customerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formattedOrder = {
      ...order,
      customer: customerData,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.product?.name ?? "",
        price: item.product?.price ?? 0,
        quantity: item.quantity,
      })),
    };

    return NextResponse.json(formattedOrder);
  } catch (err) {
    console.error("GET /orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}



// ✅ PUT: อัปเดตสถานะ Order

export async function PUT(req: Request, context: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = context.params;
    const { status } = await req.json();



    if (!status) {

      return NextResponse.json({ error: "Status not provided" }, { status: 400 });

    }



    const updatedOrder = await prisma.order.update({

      where: { id },

      data: { status },

    });



    return NextResponse.json(updatedOrder);

  } catch (err) {

    console.error("PUT /orders/[id] error:", err);

    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });

  }

}



// ✅ DELETE: ลบ Order

export async function DELETE(req: Request, context: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = context.params;
    await prisma.order.delete({ where: { id } });

    return NextResponse.json({ message: "Order deleted successfully" });

  } catch (err) {

    console.error("DELETE /orders/[id] error:", err);

    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });

  }

}


