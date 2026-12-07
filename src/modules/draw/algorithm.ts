import crypto from "node:crypto";

export interface DrawPair {
  giverId: string;
  receiverId: string;
}

export type MatchingModeInput = "ANY" | "CROSS_DEPARTMENT" | "SAME_DEPARTMENT";

export interface DrawInput {
  participantIds: string[];
  exclusions?: DrawPair[];
  previousAssignments?: DrawPair[];
  /** userId -> departmentId (null/undefined = no department) */
  groups?: Record<string, string | null | undefined>;
  matchingMode?: MatchingModeInput;
  /** Default true. When false, previousAssignments are ignored. */
  avoidRepeats?: boolean;
}

export interface DrawOutput {
  assignments: DrawPair[];
  avoidedAllRepeats: boolean;
  repeatedCount: number;
  ruleViolations: number;
  strategy: "optimal" | "greedy";
}

export class DrawAlgorithmError extends Error {
  constructor(
    public readonly code: "INSUFFICIENT_PARTICIPANTS" | "DUPLICATE_PARTICIPANTS" | "NO_VALID_MATCHING",
    message: string
  ) {
    super(message);
    this.name = "DrawAlgorithmError";
  }
}

/** Above this size we fall back to the (still exact for feasibility) greedy augmenting matcher. */
const OPTIMAL_MAX_N = 400;

// Cost weights. Chosen so that the total random-noise contribution of a whole
// matching (<= 9 * 400 = 3600) can never outweigh a single rule violation (10_000),
// and a rule violation can never outweigh a repeat (1_000_000).
const COST_REPEAT = 1_000_000;
const COST_RULE_VIOLATION = 10_000;
const COST_FORBIDDEN = 1e12;
const NOISE_MAX = 10;

/**
 * Cryptographically secure Fisher-Yates shuffle using node:crypto randomInt.
 */
function cryptoShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Finds a perfect bipartite matching using randomized Kuhn's augmenting path algorithm.
 */
function findPerfectMatching(
  givers: string[],
  adjacency: Map<string, string[]>
): Map<string, string> | null {
  const matchReceiverToGiver = new Map<string, string>();
  const randomizedGivers = cryptoShuffle(givers);

  function tryAugment(giverId: string, visitedReceivers: Set<string>): boolean {
    const candidates = adjacency.get(giverId) ?? [];
    for (const receiverId of candidates) {
      if (visitedReceivers.has(receiverId)) continue;
      visitedReceivers.add(receiverId);

      const currentGiver = matchReceiverToGiver.get(receiverId);
      if (!currentGiver || tryAugment(currentGiver, visitedReceivers)) {
        matchReceiverToGiver.set(receiverId, giverId);
        return true;
      }
    }
    return false;
  }

  for (const giverId of randomizedGivers) {
    if (!tryAugment(giverId, new Set<string>())) {
      return null;
    }
  }

  const giverToReceiver = new Map<string, string>();
  for (const [receiverId, giverId] of matchReceiverToGiver.entries()) {
    giverToReceiver.set(giverId, receiverId);
  }

  return giverToReceiver.size === givers.length ? giverToReceiver : null;
}

/**
 * Hungarian algorithm (Kuhn–Munkres, O(n^3)) for minimum-cost perfect assignment.
 * Returns an array `assignment` where assignment[row] = column.
 */
function hungarian(cost: number[][]): number[] {
  const n = cost.length;
  const u = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(n + 1).fill(0);
  const p = new Array<number>(n + 1).fill(0);
  const way = new Array<number>(n + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array<number>(n + 1).fill(Infinity);
    const used = new Array<boolean>(n + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) {
          minv[j] = cur;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);

    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  const assignment = new Array<number>(n).fill(-1);
  for (let j = 1; j <= n; j++) {
    if (p[j] !== 0) assignment[p[j] - 1] = j - 1;
  }
  return assignment;
}

/**
 * Verifies all invariants of a secret gift draw result.
 */
export function verifyDrawResult(
  participantIds: string[],
  assignments: DrawPair[],
  exclusions: DrawPair[] = []
): { valid: boolean; reason?: string } {
  if (assignments.length !== participantIds.length) {
    return { valid: false, reason: "Eşleşme sayısı katılımcı sayısıyla uyuşmuyor." };
  }

  const participantSet = new Set(participantIds);
  const exclusionSet = new Set(exclusions.map((e) => `${e.giverId}->${e.receiverId}`));
  const seenGivers = new Set<string>();
  const seenReceivers = new Set<string>();

  for (const { giverId, receiverId } of assignments) {
    if (!participantSet.has(giverId) || !participantSet.has(receiverId)) {
      return { valid: false, reason: "Katılımcı listesinde olmayan kullanıcı eşleştirildi." };
    }
    if (giverId === receiverId) {
      return { valid: false, reason: "Kişi kendisiyle eşleşemez." };
    }
    if (seenGivers.has(giverId)) {
      return { valid: false, reason: "Bir katılımcı birden fazla kişiye hediye verecek şekilde eşleştirildi." };
    }
    if (seenReceivers.has(receiverId)) {
      return { valid: false, reason: "Bir katılımcı birden fazla kişiden hediye alacak şekilde eşleştirildi." };
    }
    if (exclusionSet.has(`${giverId}->${receiverId}`)) {
      return { valid: false, reason: "Yasaklı eşleşme kuralı ihlal edildi." };
    }
    seenGivers.add(giverId);
    seenReceivers.add(receiverId);
  }

  return { valid: true };
}

/**
 * Generates a cryptographically secure, constrained secret gift draw ("Smart Matching").
 *
 * Hard rules (never violated, otherwise NO_VALID_MATCHING is thrown):
 *  - nobody gets themselves
 *  - everyone gives to exactly one person and receives from exactly one person
 *  - explicit exclusions are respected
 *
 * Soft rules (minimized in priority order):
 *  1. repeats of previous draws (when avoidRepeats is true)
 *  2. department matching mode (CROSS_DEPARTMENT / SAME_DEPARTMENT)
 */
export function generateSecretDraw(input: DrawInput): DrawOutput {
  const uniqueIds = Array.from(new Set(input.participantIds));
  if (uniqueIds.length !== input.participantIds.length) {
    throw new DrawAlgorithmError(
      "DUPLICATE_PARTICIPANTS",
      "Katılımcı listesinde yinelenen kullanıcılar bulunuyor."
    );
  }

  if (uniqueIds.length < 2) {
    throw new DrawAlgorithmError(
      "INSUFFICIENT_PARTICIPANTS",
      "Çekiliş başlatabilmek için en az 2 katılımcı gereklidir."
    );
  }

  const exclusions = input.exclusions ?? [];
  const avoidRepeats = input.avoidRepeats !== false;
  const previousAssignments = avoidRepeats ? (input.previousAssignments ?? []) : [];
  const mode: MatchingModeInput = input.matchingMode ?? "ANY";
  const groups = input.groups ?? {};

  const hardForbidden = new Set(exclusions.map((e) => `${e.giverId}->${e.receiverId}`));
  const previousSet = new Set(previousAssignments.map((p) => `${p.giverId}->${p.receiverId}`));

  const violatesRule = (giver: string, receiver: string): boolean => {
    if (mode === "ANY") return false;
    const gg = groups[giver] ?? null;
    const rg = groups[receiver] ?? null;
    if (gg === null || rg === null) return false; // unknown department never violates
    if (mode === "CROSS_DEPARTMENT") return gg === rg;
    return gg !== rg; // SAME_DEPARTMENT
  };

  const isForbidden = (g: string, r: string) => g === r || hardForbidden.has(`${g}->${r}`);

  let assignments: DrawPair[] = [];
  let strategy: DrawOutput["strategy"] = "optimal";

  if (uniqueIds.length <= OPTIMAL_MAX_N) {
    // Shuffle order so that ties are broken unpredictably; then add crypto noise.
    const order = cryptoShuffle(uniqueIds);
    const n = order.length;
    const cost: number[][] = new Array(n);
    for (let i = 0; i < n; i++) {
      const row = new Array<number>(n);
      for (let j = 0; j < n; j++) {
        const g = order[i];
        const r = order[j];
        if (isForbidden(g, r)) {
          row[j] = COST_FORBIDDEN;
          continue;
        }
        let c = crypto.randomInt(0, NOISE_MAX);
        if (previousSet.has(`${g}->${r}`)) c += COST_REPEAT;
        if (violatesRule(g, r)) c += COST_RULE_VIOLATION;
        row[j] = c;
      }
      cost[i] = row;
    }

    const assigned = hungarian(cost);
    for (let i = 0; i < n; i++) {
      const j = assigned[i];
      if (j < 0 || cost[i][j] >= COST_FORBIDDEN) {
        throw new DrawAlgorithmError(
          "NO_VALID_MATCHING",
          "Mevcut yasaklı eşleşme kurallarıyla geçerli bir çekiliş oluşturulamıyor. Lütfen yasaklı eşleşmeleri gözden geçirin."
        );
      }
      assignments.push({ giverId: order[i], receiverId: order[j] });
    }
  } else {
    strategy = "greedy";
    // Tier 1: no repeat & rule ok. Tier 2: + rule-violating (no repeat). Tier 3: + repeats.
    const tiers: Array<(g: string, r: string) => boolean> = [
      (g, r) => !isForbidden(g, r) && !previousSet.has(`${g}->${r}`) && !violatesRule(g, r),
      (g, r) => !isForbidden(g, r) && !previousSet.has(`${g}->${r}`),
      (g, r) => !isForbidden(g, r),
    ];

    let matching: Map<string, string> | null = null;
    for (let t = 0; t < tiers.length && !matching; t++) {
      const adjacency = new Map<string, string[]>();
      for (const giver of uniqueIds) {
        const ok: string[] = [];
        const rest: string[] = [];
        for (const receiver of uniqueIds) {
          if (tiers[t](giver, receiver)) {
            // within looser tiers still prefer the stricter tier's edges first
            if (t > 0 && tiers[t - 1](giver, receiver)) ok.push(receiver);
            else rest.push(receiver);
          }
        }
        adjacency.set(giver, [...cryptoShuffle(ok), ...cryptoShuffle(rest)]);
      }
      matching = findPerfectMatching(uniqueIds, adjacency);
    }

    if (!matching) {
      throw new DrawAlgorithmError(
        "NO_VALID_MATCHING",
        "Mevcut yasaklı eşleşme kurallarıyla geçerli bir çekiliş oluşturulamıyor. Lütfen yasaklı eşleşmeleri gözden geçirin."
      );
    }
    assignments = Array.from(matching.entries()).map(([giverId, receiverId]) => ({
      giverId,
      receiverId,
    }));
  }

  const verification = verifyDrawResult(uniqueIds, assignments, exclusions);
  if (!verification.valid) {
    throw new DrawAlgorithmError(
      "NO_VALID_MATCHING",
      verification.reason ?? "Çekiliş doğrulaması başarısız oldu."
    );
  }

  const repeatedCount = assignments.filter((a) =>
    previousSet.has(`${a.giverId}->${a.receiverId}`)
  ).length;
  const ruleViolations = assignments.filter((a) => violatesRule(a.giverId, a.receiverId)).length;

  return {
    assignments,
    avoidedAllRepeats: repeatedCount === 0,
    repeatedCount,
    ruleViolations,
    strategy,
  };
}
