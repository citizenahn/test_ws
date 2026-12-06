import { describe, expect, it } from "vitest";
import { QuestionItem, ScoringRule, scoreAssessment } from "./scoring";

const sampleQuestions: QuestionItem[] = [
  { id: "q1", text: "최근 일주일간 스트레스를 느꼈다." },
  { id: "q2", text: "마음이 편안하고 안정적이었다.", reverse: true },
  { id: "q3", text: "일상생활이 버겁게 느껴졌다." },
  { id: "q4", text: "자해나 극단적 생각을 한 적이 있다.", isRiskItem: true },
];

const sampleRule: ScoringRule = {
  minValue: 0,
  maxValue: 3,
  method: "sum",
  highRiskThreshold: 1, // 테스트용 임계값 1 반영
  highRiskItemThreshold: 1,
  cutoffs: [
    { min: 0, max: 0, label: "안정", description: "특이 징후 없음" },
    { min: 1, max: 5, label: "경도", description: "가벼운 스트레스" },
    { min: 6, max: 12, label: "고위험", description: "전문 상담 권장" },
  ],
};

describe("scoreAssessment", () => {
  it("역문항을 정확히 변환하고 합계 및 컷오프를 판정한다", () => {
    // q1=2, q2=3(역채점: 3+0-3=0), q3=1, q4=0 => 합계 3 (경도, 고위험 임계값 1 이상)
    const result = scoreAssessment(sampleQuestions, sampleRule, {
      q1: 2,
      q2: 3,
      q3: 1,
      q4: 0,
    });
    expect(result.processedAnswers.q2).toBe(0);
    expect(result.totalScore).toBe(3);
    expect(result.levelLabel).toBe("경도");
    expect(result.isHighRisk).toBe(true);
  });

  it("모든 점수가 0(역문항은 3)일 때 안정 및 비고위험으로 판정한다", () => {
    const result = scoreAssessment(sampleQuestions, sampleRule, {
      q1: 0,
      q2: 3,
      q3: 0,
      q4: 0,
    });
    expect(result.totalScore).toBe(0);
    expect(result.levelLabel).toBe("안정");
    expect(result.isHighRisk).toBe(false);
  });

  it("허용 범위 밖의 응답은 예외를 발생시킨다", () => {
    expect(() =>
      scoreAssessment(sampleQuestions, sampleRule, {
        q1: 4,
        q2: 1,
        q3: 1,
        q4: 0,
      })
    ).toThrow(/허용 범위/);
  });

  it("누락된 문항이 있으면 예외를 발생시킨다", () => {
    expect(() =>
      scoreAssessment(sampleQuestions, sampleRule, {
        q1: 1,
        q2: 1,
        q3: 1,
      })
    ).toThrow(/누락/);
  });
});
