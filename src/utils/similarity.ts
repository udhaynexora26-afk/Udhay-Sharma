export interface SimilarityCandidate {
  id: string;
  embedding: number[];
}

export interface RankedMatch {
  id: string;
  score: number;
  percentage: number;
}

export interface LiquidTransitionState {
  phase: 'milk' | 'swirl' | 'chocolate';
  milkOpacity: number;
  chocolateOpacity: number;
  waveShiftX: number;
  bottleScale: number;
  depthParallaxY: number;
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  if (magA === 0 || magB === 0) {
    return 0;
  }
  const raw = dot / (Math.sqrt(magA) * Math.sqrt(magB));
  return Math.max(-1, Math.min(1, raw));
}

export function rankBySimilarity(
  queryEmbedding: readonly number[],
  candidates: readonly SimilarityCandidate[]
): RankedMatch[] {
  return candidates
    .map((candidate) => {
      const score = cosineSimilarity(queryEmbedding, candidate.embedding);
      const clamped = Math.max(0, Math.min(1, (score + 1) / 2));
      return {
        id: candidate.id,
        score: Number(score.toFixed(4)),
        percentage: Math.round(clamped * 100),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeLiquidTransition(rawProgress: number): LiquidTransitionState {
  const p = clamp01(rawProgress);
  let phase: LiquidTransitionState['phase'] = 'milk';
  if (p >= 0.65) {
    phase = 'chocolate';
  } else if (p >= 0.28) {
    phase = 'swirl';
  }

  const milkOpacity = Number(Math.max(0.18, 1 - p * 0.85).toFixed(3));
  const chocolateOpacity = Number(Math.min(1, p * 1.15).toFixed(3));
  const waveShiftX = Number(((p - 0.5) * 120).toFixed(2));
  const bottleScale = Number((0.92 + Math.sin(p * Math.PI) * 0.12).toFixed(3));
  const depthParallaxY = Number(((0.5 - p) * 64).toFixed(2));

  return {
    phase,
    milkOpacity,
    chocolateOpacity,
    waveShiftX,
    bottleScale,
    depthParallaxY,
  };
}

export function validatePromptInput(
  prompt: string,
  options?: { minLength?: number; maxLength?: number; requireMedia?: boolean; hasMedia?: boolean }
): { valid: boolean; error?: string } {
  const trimmed = prompt.trim();
  const minLength = options?.minLength ?? 3;
  const maxLength = options?.maxLength ?? 1200;

  if (options?.requireMedia && !options.hasMedia) {
    return { valid: false, error: 'Please attach a reference photo first.' };
  }
  if (trimmed.length < minLength) {
    return {
      valid: false,
      error: `Enter at least ${minLength} characters to describe your request.`,
    };
  }
  if (trimmed.length > maxLength) {
    return {
      valid: false,
      error: `Prompt exceeds the ${maxLength}-character studio limit.`,
    };
  }
  return { valid: true };
}
