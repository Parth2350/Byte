/**
 * ──────────────────────────────────────────────────────────────
 *  BYTE — Smart Team Matching Engine
 * ──────────────────────────────────────────────────────────────
 *  Forms teams of EXACTLY 3 members from a pool of waiting
 *  participants, combining:
 *     • Individual + Individual + Individual
 *     • Duo + Individual
 *
 *  Every pairing is scored 0–100 on six weighted signals:
 *     Domain · Skills · Interests · Experience · Availability · College
 *
 *  The team score is the average of all pairwise scores, and each
 *  member gets an individual compatibility % (their average match
 *  with the other two). This produces output like:
 *     Parth 95% · Rahul 91% · Yash 88%  →  Team Score 91%
 *
 *  Pure, dependency-free and unit-testable — accepts plain objects
 *  so it can run in the browser, an API route, or a Node test.
 * ──────────────────────────────────────────────────────────────
 */

export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export interface Participant {
  id: string;
  name: string;
  skills?: string[] | null;
  interests?: string[] | null;
  domain?: string | null;
  college?: string | null;
  experience?: ExperienceLevel | string | null;
  availability?: string | null;
}

export interface WaitingUnit {
  kind: "INDIVIDUAL" | "DUO";
  members: Participant[]; // 1 for INDIVIDUAL, 2 for DUO
}

export interface MemberScore {
  id: string;
  name: string;
  score: number; // 0-100, this member's avg compatibility with the rest
}

export interface SuggestedTeam {
  members: Participant[];
  composition: "III" | "DI"; // I+I+I  or  Duo+I
  score: number; // overall team compatibility 0-100
  perMember: MemberScore[];
}

// Signal weights — must sum to 1.0
const WEIGHTS = {
  domain: 0.26,
  skills: 0.24,
  interests: 0.16,
  experience: 0.12,
  availability: 0.1,
  college: 0.12,
};

const EXPERIENCE_RANK: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

// ─────────────────────────── helpers ──────────────────────────

const norm = (arr?: string[] | null) =>
  (arr ?? []).map((s) => s.trim().toLowerCase()).filter(Boolean);

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  setA.forEach((x) => setB.has(x) && inter++);
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : inter / union;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

// ──────────────────── pairwise sub-scores ─────────────────────

function domainScore(a: Participant, b: Participant): number {
  if (!a.domain || !b.domain) return 50; // unknown — neutral
  return a.domain === b.domain ? 100 : 35; // same focus is far better, but cross-domain still works
}

/** Rewards BOTH a shared skill (common language) AND broad combined coverage. */
function skillScore(a: Participant, b: Participant): number {
  const sa = norm(a.skills);
  const sb = norm(b.skills);
  if (sa.length === 0 && sb.length === 0) return 40;
  const overlap = jaccard(sa, sb); // 0-1 shared skills
  const coverage = Math.min(new Set([...sa, ...sb]).size / 6, 1); // breadth of the pair, capped at 6 skills
  return clamp(100 * (0.45 * overlap + 0.55 * coverage));
}

function interestScore(a: Participant, b: Participant): number {
  const ia = norm(a.interests);
  const ib = norm(b.interests);
  if (ia.length === 0 || ib.length === 0) return 45;
  return clamp(100 * jaccard(ia, ib) + 25); // shared interests + small base
}

/** Similar experience collaborate at a similar pace → higher compatibility. */
function experienceScore(a: Participant, b: Participant): number {
  const ra = EXPERIENCE_RANK[String(a.experience ?? "BEGINNER")] ?? 1;
  const rb = EXPERIENCE_RANK[String(b.experience ?? "BEGINNER")] ?? 1;
  const diff = Math.abs(ra - rb); // 0..3
  return clamp(100 - (diff / 3) * 100);
}

function availabilityScore(a: Participant, b: Participant): number {
  if (!a.availability || !b.availability) return 60;
  return a.availability.trim().toLowerCase() === b.availability.trim().toLowerCase()
    ? 100
    : 45;
}

function collegeScore(a: Participant, b: Participant): number {
  if (!a.college || !b.college) return 55;
  return a.college.trim().toLowerCase() === b.college.trim().toLowerCase() ? 100 : 50;
}

/** Compatibility between two participants, 0–100. */
export function compatibility(a: Participant, b: Participant): number {
  const raw =
    WEIGHTS.domain * domainScore(a, b) +
    WEIGHTS.skills * skillScore(a, b) +
    WEIGHTS.interests * interestScore(a, b) +
    WEIGHTS.experience * experienceScore(a, b) +
    WEIGHTS.availability * availabilityScore(a, b) +
    WEIGHTS.college * collegeScore(a, b);
  return Math.round(clamp(raw));
}

// ─────────────────────── team scoring ─────────────────────────

/** Score any group (2–3+ members). Returns team total + per-member %. */
export function scoreGroup(members: Participant[]): {
  total: number;
  perMember: MemberScore[];
} {
  if (members.length < 2) {
    return {
      total: 0,
      perMember: members.map((m) => ({ id: m.id, name: m.name, score: 0 })),
    };
  }

  // per-member average compatibility with everyone else
  const perMember: MemberScore[] = members.map((m) => {
    const others = members.filter((o) => o.id !== m.id);
    const avg =
      others.reduce((sum, o) => sum + compatibility(m, o), 0) / others.length;
    return { id: m.id, name: m.name, score: Math.round(avg) };
  });

  // team total = average of all unique pairwise scores
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      sum += compatibility(members[i], members[j]);
      pairs++;
    }
  }
  const total = pairs === 0 ? 0 : Math.round(sum / pairs);
  return { total, perMember };
}

// ─────────────────── team formation engine ────────────────────

/**
 * Greedy compatibility-maximising matcher.
 *  1. Each DUO is completed with the single best remaining INDIVIDUAL.
 *  2. Remaining INDIVIDUALs are grouped into the best possible triples.
 * Leftover units (a lone duo, or 1–2 individuals) stay in the waiting pool.
 */
export function suggestTeams(pool: WaitingUnit[]): SuggestedTeam[] {
  const duos = pool.filter((u) => u.kind === "DUO").map((u) => [...u.members]);
  const solos = pool
    .filter((u) => u.kind === "INDIVIDUAL")
    .map((u) => u.members[0]);

  const available = new Set(solos.map((s) => s.id));
  const byId = new Map(solos.map((s) => [s.id, s]));
  const teams: SuggestedTeam[] = [];

  // ── 1. Duo + best Individual ──
  for (const duo of duos) {
    let best: { id: string; score: number } | null = null;
    for (const id of available) {
      const candidate = byId.get(id)!;
      const { total } = scoreGroup([...duo, candidate]);
      if (!best || total > best.score) best = { id, score: total };
    }
    if (best) {
      available.delete(best.id);
      const members = [...duo, byId.get(best.id)!];
      const { total, perMember } = scoreGroup(members);
      teams.push({ members, composition: "DI", score: total, perMember });
    }
    // else: duo has no individual to pair with → stays waiting
  }

  // ── 2. Individual + Individual + Individual ──
  const remaining = () => [...available].map((id) => byId.get(id)!);
  while (available.size >= 3) {
    const pool2 = remaining();
    const anchor = pool2[0];
    available.delete(anchor.id);

    // best second by direct compatibility with anchor
    let second = remaining().reduce((b, c) =>
      compatibility(anchor, c) > compatibility(anchor, b) ? c : b
    );
    available.delete(second.id);

    // best third by full-team score
    let third = remaining().reduce((b, c) =>
      scoreGroup([anchor, second, c]).total > scoreGroup([anchor, second, b]).total
        ? c
        : b
    );
    available.delete(third.id);

    const members = [anchor, second, third];
    const { total, perMember } = scoreGroup(members);
    teams.push({ members, composition: "III", score: total, perMember });
  }

  return teams.sort((a, b) => b.score - a.score);
}

/** Pick the natural team leader: highest experience, then highest avg compatibility. */
export function pickLeader(members: Participant[], perMember: MemberScore[]): string {
  let leader = members[0];
  let bestRank = -1;
  let bestScore = -1;
  for (const m of members) {
    const rank = EXPERIENCE_RANK[String(m.experience ?? "BEGINNER")] ?? 1;
    const score = perMember.find((p) => p.id === m.id)?.score ?? 0;
    if (rank > bestRank || (rank === bestRank && score > bestScore)) {
      bestRank = rank;
      bestScore = score;
      leader = m;
    }
  }
  return leader.id;
}
