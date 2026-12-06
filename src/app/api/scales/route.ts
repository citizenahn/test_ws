import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "../../../../prisma/seed";

export async function GET() {
  await ensureSeeded();
  const scales = await prisma.scale.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ scales });
}
