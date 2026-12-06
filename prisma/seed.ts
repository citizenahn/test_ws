import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function ensureSeeded() {
  const adminExists = await prisma.user.findUnique({
    where: { username: "admin" },
  });

  if (!adminExists) {
    const adminHash = await bcrypt.hash("admin1234!", 10);
    const staffHash = await bcrypt.hash("staff1234!", 10);
    const demoUserHash = await bcrypt.hash("user1234!", 10);
    const demoRecoveryHash = await bcrypt.hash("RECOVER-2026", 10);

    await prisma.user.createMany({
      data: [
        {
          username: "admin",
          passwordHash: adminHash,
          role: "ADMIN",
          consentedAt: new Date(),
        },
        {
          username: "staff01",
          passwordHash: staffHash,
          role: "STAFF",
          consentedAt: new Date(),
        },
        {
          username: "anon_student_01",
          passwordHash: demoUserHash,
          recoveryCodeHash: demoRecoveryHash,
          role: "USER",
          age: 22,
          demographicsJson: JSON.stringify({ grade: "3학년", gender: "미응답" }),
          consentedAt: new Date(),
        },
      ],
    });
  }

  const existingScale = await prisma.scale.findUnique({
    where: { code: "scale-v1" },
  });

  if (!existingScale) {
    const questions = [
      {
        id: "q1",
        text: "[테스트 문항 1] 최근 일주일간 학업이나 일상으로 인해 스트레스를 느꼈다.",
        reverse: false,
      },
      {
        id: "q2",
        text: "[테스트 문항 2] 전반적으로 마음이 차분하고 안정적이었다. (역문항)",
        reverse: true,
      },
      {
        id: "q3",
        text: "[테스트 문항 3] 해야 할 일을 감당하기 어렵고 버겁게 느껴졌다.",
        reverse: false,
      },
      {
        id: "q4",
        text: "[테스트 문항 4] 최근 일주일간 수면이나 식습관에 어려움을 겪었다.",
        reverse: false,
      },
      {
        id: "q5",
        text: "[테스트 문항 5] 스스로를 해치거나 극단적인 생각을 한 적이 있다.",
        reverse: false,
        isRiskItem: true,
      },
    ];

    const scoringRule = {
      minValue: 0,
      maxValue: 3,
      method: "sum",
      highRiskThreshold: 1, // PRD v0.2 테스트용 임계값 1 반영
      highRiskItemThreshold: 1,
      cutoffs: [
        {
          min: 0,
          max: 0,
          label: "안정",
          description: "현재 뚜렷한 스트레스 징후가 보고되지 않았습니다.",
        },
        {
          min: 1,
          max: 5,
          label: "경도",
          description: "가벼운 수준의 스트레스 반응이 관찰됩니다. 충분한 휴식과 자기 돌봄이 도움이 됩니다.",
        },
        {
          min: 6,
          max: 15,
          label: "고위험",
          description: "높은 수준의 스트레스 또는 위험 신호가 확인되었습니다. 전문 상담 기관의 도움을 받아보시길 권합니다.",
        },
      ],
    };

    const createdScale = await prisma.scale.create({
      data: {
        code: "scale-v1",
        title: "대학생 스트레스 자기점검 테스트 척도 (미정 — 샘플 v1)",
        sourceCitation: "미정(확인 필요) — 개발 및 흐름 검증용 임시 5문항 척도",
        description:
          "지난 일주일 동안의 느낌을 가장 잘 나타내는 보기를 선택해 주세요. (0: 전혀 아니다 ~ 3: 매우 자주 그렇다)",
        questionsJson: JSON.stringify(questions),
        scoringRuleJson: JSON.stringify(scoringRule),
        isActive: true,
      },
    });

    await prisma.feedbackRule.createMany({
      data: [
        {
          scaleId: createdScale.id,
          levelLabel: "안정",
          title: "안정적인 상태를 유지하고 있습니다",
          content:
            "현재 스트레스 수준이 낮게 나타났습니다. 평소 수면·운동·휴식 루틴을 꾸준히 유지하며 주기적으로 마음을 점검해 보세요.",
        },
        {
          scaleId: createdScale.id,
          levelLabel: "경도",
          title: "일상 속 스트레스 관리가 필요한 시점입니다",
          content:
            "가벼운 피로감이나 긴장이 누적되고 있을 수 있습니다. 짧은 산책, 호흡 이완, 신뢰할 수 있는 주변 사람과의 대화를 권합니다.",
        },
        {
          scaleId: createdScale.id,
          levelLabel: "고위험",
          title: "전문적인 도움과 연결을 권장합니다",
          content:
            "혼자 감당하기 어려운 스트레스나 위기 신호가 감지되었습니다. 24시간 무료 상담(자살예방 상담전화 109, 정신건강 상담전화 1577-0199)을 통해 전문가와 이야기해 보세요.",
        },
      ],
    });
  }
}

if (require.main === module) {
  ensureSeeded()
    .then(() => {
      console.log("Seed completed.");
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
