export interface QuestionItem {
  id: string;
  text: string;
  reverse?: boolean;
  isRiskItem?: boolean;
}

export interface CutoffRange {
  min: number;
  max: number;
  label: string;
  description: string;
}

export interface ScoringRule {
  minValue: number;
  maxValue: number;
  method: "sum" | "mean";
  highRiskThreshold: number; // totalScore >= highRiskThreshold 또는 riskItem >= 1
  highRiskItemThreshold?: number;
  cutoffs: CutoffRange[];
}

export interface ScoringResult {
  rawAnswers: Record<string, number>;
  processedAnswers: Record<string, number>;
  totalScore: number;
  levelLabel: string;
  levelDescription: string;
  isHighRisk: boolean;
}

/**
 * 심리척도 응답을 검증하고 역채점·합산/평균·컷오프·고위험군 여부를 계산한다.
 */
export function scoreAssessment(
  questions: QuestionItem[],
  rule: ScoringRule,
  answers: Record<string, number>
): ScoringResult {
  const processedAnswers: Record<string, number> = {};
  let sum = 0;
  let riskTriggered = false;

  for (const q of questions) {
    const val = answers[q.id];
    if (typeof val !== "number" || Number.isNaN(val)) {
      throw new Error(`문항 "${q.id}"에 대한 응답이 누락되었습니다.`);
    }
    if (val < rule.minValue || val > rule.maxValue || !Number.isInteger(val)) {
      throw new Error(
        `문항 "${q.id}"의 응답(${val})이 허용 범위(${rule.minValue}~${rule.maxValue})를 벗어났습니다.`
      );
    }

    const processed = q.reverse ? rule.maxValue + rule.minValue - val : val;
    processedAnswers[q.id] = processed;
    sum += processed;

    if (q.isRiskItem && val >= (rule.highRiskItemThreshold ?? 1)) {
      riskTriggered = true;
    }
  }

  const totalScore =
    rule.method === "mean"
      ? Number((sum / questions.length).toFixed(2))
      : sum;

  const matchedCutoff = rule.cutoffs.find(
    (c) => totalScore >= c.min && totalScore <= c.max
  );

  const levelLabel = matchedCutoff?.label ?? "범위 외";
  const levelDescription =
    matchedCutoff?.description ?? "점수 구간에 해당하는 설명이 없습니다.";

  const isHighRisk =
    riskTriggered || totalScore >= rule.highRiskThreshold;

  return {
    rawAnswers: { ...answers },
    processedAnswers,
    totalScore,
    levelLabel,
    levelDescription,
    isHighRisk,
  };
}
