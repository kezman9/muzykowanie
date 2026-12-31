export type Grade = 'perfect' | 'almost' | 'early' | 'late' | 'miss';

export interface FeedbackConfig {
  labels: Record<Grade, string>;
  /** Największe odchylenie w ms dla kolejnych ocen. */
  thresholds: { perfect: number; almost: number; window: number };
}

export const DEFAULT_FEEDBACK: FeedbackConfig = {
  labels: {
    perfect: 'W sam raz',
    almost: 'Prawie!',
    early: 'Za szybko',
    late: 'Za wolno',
    miss: 'Następnym razem',
  },
  thresholds: { perfect: 120, almost: 220, window: 380 },
};

const clamp = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

/** Uzupełnia braki i pilnuje, żeby progi rosły. */
export function normalizeFeedback(input?: {
  labels?: Partial<FeedbackConfig['labels']>;
  thresholds?: Partial<FeedbackConfig['thresholds']>;
}): FeedbackConfig {
  const d = DEFAULT_FEEDBACK;
  const labels = { ...d.labels };
  for (const grade of Object.keys(labels) as Grade[]) {
    const text = input?.labels?.[grade]?.trim();
    if (text) labels[grade] = text.slice(0, 24);
  }
  const perfect = clamp(input?.thresholds?.perfect, 30, 400, d.thresholds.perfect);
  const almost = clamp(input?.thresholds?.almost, perfect + 10, 600, Math.max(d.thresholds.almost, perfect + 10));
  const window = clamp(input?.thresholds?.window, almost + 10, 900, Math.max(d.thresholds.window, almost + 10));
  return { labels, thresholds: { perfect, almost, window } };
}

export function gradeFor(deviation: number, { thresholds }: FeedbackConfig): Grade {
  const abs = Math.abs(deviation);
  if (abs <= thresholds.perfect) return 'perfect';
  if (abs <= thresholds.almost) return 'almost';
  return deviation < 0 ? 'early' : 'late';
}
