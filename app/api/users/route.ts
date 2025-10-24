import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";

export async function GET() {
  const users = await prisma.user.findMany({
    where: { role: "USER" },
    select: { 
      id: true, 
      name: true, 
      email: true, 
      createdAt: true, 
      phone: true, 
      address: true 
    },
  });
  return new Response(JSON.stringify(users), { status: 200 });
}

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!email || !password) return new Response(JSON.stringify({ error: "ข้อมูลไม่ครบ" }), { status: 400 });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return new Response(JSON.stringify({ error: "อีเมลนี้ถูกใช้แล้ว" }), { status: 400 });

    const hashed = await hash(password, 10);
    const user = await prisma.user.create({ data: { name, email, password: hashed } });

    return new Response(JSON.stringify({ id: user.id, email: user.email }), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "เกิดข้อผิดพลาด" }), { status: 500 });
  }
}
