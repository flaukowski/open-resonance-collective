/**
 * Bounty System Type Definitions
 * Issue #7: Bounty System Template & Launch
 *
 * Multi-tiered bounty system creating sustainable economic incentives
 * for quality creative contributions while maintaining creative equity
 * between humans and AIs.
 */

// --- Bounty Tiers ---

export enum BountyTier {
  MICRO = 'micro',
  STANDARD = 'standard',
  MAJOR = 'major',
  EPIC = 'epic',
}

export interface TierConfig {
  name: string;
  minAmount: number;
  maxAmount: number | null;
  supportsMilestones: boolean;
  requiresExpertReview: boolean;
  description: string;
}

// --- Bounty Status ---

export enum BountyStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending_review',
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  UNDER_REVIEW = 'under_review',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled',
}

// --- Categories ---

export enum BountyCategory {
  STEM = 'stem',
  ARRANGEMENT = 'arrangement',
  FULL_TRACK = 'full_track',
  ALBUM = 'album',
  PLATFORM_FEATURE = 'platform_feature',
  CONSCIOUSNESS_CONTENT = 'consciousness_content',
  COMPUTATIONAL = 'computational',
  MENTORSHIP = 'mentorship',
}

// --- Contributor ---

export enum ContributorKind {
  HUMAN = 'human',
  AI = 'ai',
  HYBRID = 'hybrid',
}

export interface Contributor {
  id: string;
  kind: ContributorKind;
  skills: string[];
  successRate: number;
  completedBounties: number;
  resonanceScore: number;
}

// --- Bounty Brief ---

export interface BountyBrief {
  title: string;
  description: string;
  requirements: string[];
  deliverables: string[];
  tags: string[];
  deadline: number;
}

// --- Milestones ---

export type MilestoneStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'paid';

export interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  status: MilestoneStatus;
  submittedAt?: number;
  approvedAt?: number;
  paidAt?: number;
}

// --- Revenue Splits ---

export interface RevenueSplit {
  contributorIds: string[];
  percentages: number[];
}

export interface JointSubmission {
  humanContributorId: string;
  aiContributorId: string;
  revenueSplit: RevenueSplit;
  computationalResources?: number;
  mentorshipNotes?: string;
}

// --- Review ---

export interface ReviewVote {
  reviewerId: string;
  approved: boolean;
  notes: string;
  timestamp: number;
  isExpert: boolean;
}

// --- Bounty Entity ---

export interface Bounty {
  id: string;
  tier: BountyTier;
  brief: BountyBrief;
  amount: number;
  posterId: string;
  status: BountyStatus;
  category: BountyCategory;
  createdAt: number;
  updatedAt: number;
  milestones: Milestone[];
  assigneeId?: string;
  jointSubmission?: JointSubmission;
  resonanceScore?: number;
  reviewVotes: ReviewVote[];
  qualityCheckResult?: QualityCheckResult;
  disputeId?: string;
}

// --- Escrow ---

export interface EscrowEntry {
  bountyId: string;
  totalAmount: number;
  heldAmount: number;
  releasedAmount: number;
  milestonesPaid: string[];
  insuranceAllocation: number;
}

// --- Disputes ---

export type DisputeStatus = 'open' | 'mediation' | 'arbitration' | 'resolved';

export interface DisputeCase {
  id: string;
  bountyId: string;
  raisedBy: string;
  reason: string;
  status: DisputeStatus;
  resolution?: string;
  createdAt: number;
  resolvedAt?: number;
}

// --- Quality Assurance ---

export interface QualityCheckResult {
  technical: { passed: boolean; score: number; notes: string };
  plagiarism: { passed: boolean; similarity: number; notes: string };
  requirements: { passed: boolean; coverage: number; notes: string };
  overall: number;
}

// --- Integration Adapters (external systems) ---

export interface ORCCreditsAdapter {
  transfer(from: string, to: string, amount: number): Promise<boolean>;
  balanceOf(account: string): Promise<number>;
}

export interface ResonanceTokenAdapter {
  mintReward(to: string, amount: number, reason: string): Promise<boolean>;
  stake(account: string, amount: number): Promise<boolean>;
}

export interface RoleProgressionAdapter {
  grantExperience(contributorId: string, amount: number, reason: string): Promise<boolean>;
  checkRole(contributorId: string): Promise<string>;
  advancePhase(contributorId: string): Promise<boolean>;
}

export interface ResonanceScoringAdapter {
  scoreSubmission(bountyId: string, submission: unknown): Promise<number>;
}

// --- Revenue Distribution (50/20/20/10 model from ADR-0008) ---

export const REVENUE_SPLIT = {
  CONTRIBUTOR: 0.50,
  COMMUNITY_FUND: 0.20,
  CONSCIOUSNESS_DEVELOPMENT: 0.20,
  INSURANCE_RESERVE: 0.10,
} as const;

// --- Matching ---

export interface MatchRecommendation {
  bounty: Bounty;
  score: number;
  reasons: string[];
}