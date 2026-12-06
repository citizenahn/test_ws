import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const format = request.nextUrl.searchParams.get("format") === "csv" ? "csv" : "xlsx";

  const responses = await prisma.assessmentResponse.findMany({
    include: { scale: { select: { code: true, title: true } } },
    orderBy: { createdAt: "asc" },
  });

  const rows = responses.map((r) => ({
    ID: r.participantCode,
    TimePoint: r.timePoint,
    ScaleCode: r.scale.code,
    ScaleTitle: r.scale.title,
    Age: r.age ?? "",
    TotalScore: r.totalScore,
    Level: r.levelLabel,
    HighRisk: r.isHighRisk ? "Y" : "N",
    AnswersJSON: r.answersJson,
    CreatedAt: r.createdAt.toISOString(),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");

  if (format === "csv") {
    const csvBody = XLSX.utils.sheet_to_csv(worksheet);
    // Excel 한글 깨짐 방지를 위한 UTF-8 BOM 추가
    const bomCsv = "\uFEFF" + csvBody;
    return new NextResponse(bomCsv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="assessment_responses.csv"',
      },
    });
  }

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="assessment_responses.xlsx"',
    },
  });
}
