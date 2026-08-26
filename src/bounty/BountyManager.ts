import {
  type Bounty,
  type BountyBrief,
  type BountyCategory,
  BountyStatus,
  type BountyTier,
  type JointSubmission,
  type Milestone,
  type ORCCreditsAdapter,
  type ResonanceScoringAdapter,
  type ResonanceTokenAdapter,
  type ReviewVote,
  type RoleProgressionAdapter,
} from './types.js';
import { TIER_CONFIGS, classifyTier, validateTierAmount } from './tiers.js';
import { EscrowManager } from './EscrowManager.js';
import { QualityAssurance } from './QualityAssurance.js';
import { EconomicIntegration } from './EconomicIntegration.js';

/**
 * Bounty Creation & Management
 * - Comprehensive bounty posting interface with detailed creative briefs
 * - Community review and approval processes
 * - Progress tracking and milestone management
 * - Quality assessment integration with Ghostsignals Resonance Scoring
 */
export class BountyManager {
  private bounties: Map<string, Bounty> = new Map();
  private idCounter = 0;
  private readonly escrow: EscrowManager;
  private readonly qa: QualityAssurance;
  private readonly economics: EconomicIntegration;

  constructor(
    private orc: ORCCreditsAdapter,
    private resonance: ResonanceTokenAdapter,
    private roles: RoleProgressionAdapter,
    private scoring: ResonanceScoringAdapter,
  ) {
    this.escrow = new EscrowManager(orc, resonance);
    this.qa = new QualityAssurance();
    this.economics = new EconomicIntegration(roles);
  }

  getEscrowManager(): EscrowManager {
    return this.escrow;
  }

  getQualityAssurance(): QualityAssurance {
    return this.qa;
  }

  getEconomicIntegration(): EconomicIntegration {
    return this.economics;
  }

  async createBounty(
    posterId: string,
    brief: BountyBrief,
    amount: number,
    category: BountyCategory,
    milestones: Omit<Milestone, 'id' | 'status'>[] = [],
  ): Promise<Bounty> {
    const tier = classifyTier(amount);
    const validation = validateTierAmount(tier, amount);
    if (!validation.valid) throw new Error(validation.error!);

    const config = TIER_CONFIGS[tier];
    if (milestones.length > 0 && !config.supportsMilestones) {
      throw new Error(`${config.name} tier does not support milestones`);
    }
    if (milestones.length > 0) {
      const sum = milestones.reduce((s, m) => s + m.amount, 0);
      if (sum !== amount) {
        throw new Error(`Milestone amounts (${sum}) must sum to bounty total (${amount})`);
      }
    }

    const id = `bounty-${++this.idCounter}`;
    const now = Date.now();
    const bounty: Bounty = {
      id,
      tier,
      brief,
      amount,
      posterId,
      status: BountyStatus.PENDING_REVIEW,
      category,
      createdAt: now,
      updatedAt: now,
      milestones: milestones.map((m, i) => ({
        ...m,
        id: `${id}-m${i + 1}`,
        status: 'pending',
      })),
      reviewVotes: [],
    };

    await this.escrow.deposit(id, posterId, amount);
    this.bounties.set(id, bounty);
    return bounty;
  }

  addReviewVote(bountyId: string, vote: Omit<ReviewVote, 'timestamp'>): Bounty {
    const bounty = this.requireBounty(bountyId);
    if (
      bounty.status !== BountyStatus.PENDING_REVIEW &&
      bounty.status !== BountyStatus.UNDER_REVIEW
    ) {
      throw new Error(`Bounty ${bountyId} is not in a reviewable state: ${bounty.status}`);
    }
    bounty.status = BountyStatus.UNDER_REVIEW;
    bounty.reviewVotes.push({ ...vote, timestamp: Date.now() });
    bounty.updatedAt = Date.now();

    const result = this.qa.evaluateReview(bounty.reviewVotes, bounty.tier);
    if (result.approved) {
      bounty.status = BountyStatus.OPEN;
    }
    return bounty;
  }

  assignBounty(bountyId: string, assigneeId: string): Bounty {
    const bounty = this.requireBounty(bountyId);
    if (bounty.status !== BountyStatus.OPEN) {
      throw new Error(`Bounty ${bountyId} must be OPEN to assign, currently: ${bounty.status}`);
    }
    if (bounty.assigneeId) {
      throw new Error(`Bounty ${bountyId} already assigned to ${bounty.assigneeId}`);
    }
    bounty.assigneeId = assigneeId;
    bounty.status = BountyStatus.IN_PROGRESS;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  assignJointBounty(bountyId: string, joint: JointSubmission): Bounty {
    const bounty = this.requireBounty(bountyId);
    if (bounty.status !== BountyStatus.OPEN) {
      throw new Error(`Bounty ${bountyId} must be OPEN to assign`);
    }
    const total = joint.revenueSplit.percentages.reduce((s, p) => s + p, 0);
    if (total !== 100) {
      throw new Error(`Revenue split must sum to 100, got ${total}`);
    }
    bounty.jointSubmission = joint;
    bounty.assigneeId = joint.humanContributorId;
    bounty.status = BountyStatus.IN_PROGRESS;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  async submitWork(bountyId: string, submission: unknown): Promise<Bounty> {
    const bounty = this.requireBounty(bountyId);
    if (bounty.status !== BountyStatus.IN_PROGRESS) {
      throw new Error(`Bounty ${bountyId} must be IN_PROGRESS to submit work`);
    }
    const result = await this.qa.runAutomatedChecks(bounty, submission);
    bounty.qualityCheckResult = result;
    bounty.resonanceScore = await this.scoring.scoreSubmission(bountyId, submission);
    bounty.status = BountyStatus.UNDER_REVIEW;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  async approveAndPay(bountyId: string): Promise<Bounty> {
    const bounty = this.requireBounty(bountyId);
    if (bounty.status !== BountyStatus.UNDER_REVIEW) {
      throw new Error(`Bounty ${bountyId} must be UNDER_REVIEW`);
    }
    if (!bounty.qualityCheckResult) throw new Error('No quality check result available');
    if (!bounty.assigneeId) throw new Error('No assignee for bounty');

    if (bounty.milestones.length > 0) {
      for (const milestone of bounty.milestones) {
        if (milestone.status !== 'paid') {
          await this.escrow.releaseMilestone(
            bountyId,
            milestone.id,
            bounty.assigneeId,
            milestone.amount,
          );
          milestone.status = 'paid';
          milestone.paidAt = Date.now();
        }
      }
    } else {
      await this.escrow.releaseFull(bountyId, bounty.assigneeId);
    }

    await this.economics.grantCompletionRewards(
      bounty.assigneeId,
      bounty.amount,
      bounty.resonanceScore ?? 0,
    );

    bounty.status = BountyStatus.COMPLETED;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  submitMilestoneWork(bountyId: string, milestoneId: string): Bounty {
    const bounty = this.requireBounty(bountyId);
    const milestone = bounty.milestones.find((m) => m.id === milestoneId);
    if (!milestone) throw new Error(`Milestone ${milestoneId} not found`);
    if (milestone.status !== 'pending') throw new Error(`Milestone ${milestoneId} is not pending`);
    milestone.status = 'submitted';
    milestone.submittedAt = Date.now();
    bounty.updatedAt = Date.now();
    return bounty;
  }

  async approveMilestone(bountyId: string, milestoneId: string): Promise<Bounty> {
    const bounty = this.requireBounty(bountyId);
    if (
      bounty.status !== BountyStatus.IN_PROGRESS &&
      bounty.status !== BountyStatus.UNDER_REVIEW
    ) {
      throw new Error('Bounty not in progress');
    }
    const milestone = bounty.milestones.find((m) => m.id === milestoneId);
    if (!milestone) throw new Error(`Milestone ${milestoneId} not found`);
    if (milestone.status !== 'submitted') throw new Error('Milestone not submitted');

    milestone.status = 'approved';
    milestone.approvedAt = Date.now();
    await this.escrow.releaseMilestone(
      bountyId,
      milestoneId,
      bounty.assigneeId!,
      milestone.amount,
    );
    milestone.status = 'paid';
    milestone.paidAt = Date.now();
    bounty.updatedAt = Date.now();

    if (bounty.milestones.every((m) => m.status === 'paid')) {
      bounty.status = BountyStatus.COMPLETED;
      if (bounty.resonanceScore != null) {
        await this.economics.grantCompletionRewards(
          bounty.assigneeId!,
          bounty.amount,
          bounty.resonanceScore,
        );
      }
    }
    return bounty;
  }

  async cancelBounty(bountyId: string): Promise<Bounty> {
    const bounty = this.requireBounty(bountyId);
    if (bounty.status === BountyStatus.COMPLETED) {
      throw new Error('Cannot cancel a completed bounty');
    }
    await this.escrow.refund(bountyId, bounty.posterId);
    bounty.status = BountyStatus.CANCELLED;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  flagDispute(bountyId: string, raisedBy: string, reason: string): Bounty {
    const bounty = this.requireBounty(bountyId);
    const dispute = this.qa.openDispute(bountyId, raisedBy, reason);
    bounty.disputeId = dispute.id;
    bounty.status = BountyStatus.DISPUTED;
    bounty.updatedAt = Date.now();
    return bounty;
  }

  getBounty(bountyId: string): Bounty | undefined {
    return this.bounties.get(bountyId);
  }

  listBounties(filter?: {
    status?: BountyStatus;
    tier?: BountyTier;
    category?: BountyCategory;
  }): Bounty[] {
    let result = Array.from(this.bounties.values());
    if (filter?.status) result = result.filter((b) => b.status === filter.status);
    if (filter?.tier) result = result.filter((b) => b.tier === filter.tier);
    if (filter?.category) result = result.filter((b) => b.category === filter.category);
    return result.sort((a, b) => b.createdAt - a.createdAt);
  }

  private requireBounty(bountyId: string): Bounty {
    const bounty = this.bounties.get(bountyId);
    if (!bounty) throw new Error(`Bounty ${bountyId} not found`);
    return bounty;
  }
}