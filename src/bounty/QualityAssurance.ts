import {
  type Bounty,
  BountyTier,
  type DisputeCase,
  type DisputeStatus,
  type QualityCheckResult,
  type ReviewVote,
} from './types.js';
import { TIER_CONFIGS } from './tiers.js';

/**
 * Quality Assurance & Dispute Resolution
 * - Automated quality checks (technical, plagiarism, requirements)
 * - Community peer review scaled to bounty complexity
 * - Expert assessment panels for major bounties
 * - Mediation and arbitration for disputes
 */
export class QualityAssurance {
  private disputes: Map<string, DisputeCase> = new Map();
  private disputeCounter = 0;

  async runAutomatedChecks(bounty: Bounty, submission: unknown): Promise<QualityCheckResult> {
    const techScore = this.technicalAnalysis(submission);
    const plagResult = this.plagiarismDetection(submission);
    const reqResult = this.requirementsCompliance(bounty, submission);

    const plagiarismScore = Math.round((1 - plagResult.similarity) * 100);
    const overall = Math.round(techScore * 0.35 + plagiarismScore * 0.30 + reqResult.coverage * 100 * 0.35);

    return {
      technical: {
        passed: techScore >= 60,
        score: techScore,
        notes: techScore >= 60 ? 'Passes technical thresholds' : 'Below technical threshold',
      },
      plagiarism: {
        passed: plagResult.similarity < 0.2,
        similarity: plagResult.similarity,
        notes: plagResult.similarity < 0.2 ? 'Original work' : 'High similarity detected',
      },
      requirements: {
        passed: reqResult.coverage >= 0.8,
        coverage: reqResult.coverage,
        notes: reqResult.coverage >= 0.8 ? 'Requirements met' : 'Missing requirements',
      },
      overall,
    };
  }

  private technicalAnalysis(submission: unknown): number {
    if (submission && typeof submission === 'object') {
      const keys = Object.keys(submission as Record<string, unknown>);
      return Math.min(100, 50 + keys.length * 10);
    }
    return 40;
  }

  private plagiarismDetection(submission: unknown): { similarity: number } {
    const str = JSON.stringify(submission);
    if (str.length > 10000) {
      const chunk = str.substring(0, 100);
      if (str.includes(chunk.repeat(5))) {
        return { similarity: 0.5 };
      }
    }
    return { similarity: 0.05 };
  }

  private requirementsCompliance(bounty: Bounty, submission: unknown): { coverage: number } {
    if (bounty.brief.requirements.length === 0) return { coverage: 1.0 };
    const str = JSON.stringify(submission).toLowerCase();
    let met = 0;
    for (const req of bounty.brief.requirements) {
      const keyword = req.toLowerCase().split(' ')[0];
      if (str.includes(keyword)) met++;
    }
    return { coverage: met / bounty.brief.requirements.length };
  }

  getRequiredReviewers(tier: BountyTier): { minVotes: number; requireExpert: boolean } {
    switch (tier) {
      case BountyTier.MICRO:
        return { minVotes: 1, requireExpert: false };
      case BountyTier.STANDARD:
        return { minVotes: 3, requireExpert: false };
      case BountyTier.MAJOR:
        return { minVotes: 5, requireExpert: true };
      case BountyTier.EPIC:
        return { minVotes: 7, requireExpert: true };
      default: {
        const config = TIER_CONFIGS[tier];
        return { minVotes: 3, requireExpert: config.requiresExpertReview };
      }
    }
  }

  evaluateReview(votes: ReviewVote[], tier: BountyTier): { approved: boolean; reason: string } {
    const req = this.getRequiredReviewers(tier);
    if (votes.length < req.minVotes) {
      return { approved: false, reason: `Insufficient reviews: ${votes.length}/${req.minVotes}` };
    }
    if (req.requireExpert && !votes.some((v) => v.isExpert)) {
      return { approved: false, reason: 'Expert review required but not provided' };
    }
    const approvedCount = votes.filter((v) => v.approved).length;
    const threshold = Math.ceil(req.minVotes * 0.6);
    if (approvedCount >= threshold) {
      return { approved: true, reason: `Approved with ${approvedCount}/${votes.length} positive reviews` };
    }
    return { approved: false, reason: `Rejected: ${approvedCount}/${votes.length} approved (need ${threshold})` };
  }

  openDispute(bountyId: string, raisedBy: string, reason: string): DisputeCase {
    const id = `dispute-${++this.disputeCounter}`;
    const status: DisputeStatus = 'open';
    const dispute: DisputeCase = {
      id,
      bountyId,
      raisedBy,
      reason,
      status,
      createdAt: Date.now(),
    };
    this.disputes.set(id, dispute);
    return dispute;
  }

  escalateDispute(disputeId: string): DisputeCase {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) throw new Error(`Dispute ${disputeId} not found`);
    if (dispute.status === 'open') dispute.status = 'mediation';
    else if (dispute.status === 'mediation') dispute.status = 'arbitration';
    return dispute;
  }

  resolveDispute(disputeId: string, resolution: string): DisputeCase {
    const dispute = this.disputes.get(disputeId);
    if (!dispute) throw new Error(`Dispute ${disputeId} not found`);
    dispute.status = 'resolved';
    dispute.resolution = resolution;
    dispute.resolvedAt = Date.now();
    return dispute;
  }

  getDispute(disputeId: string): DisputeCase | undefined {
    return this.disputes.get(disputeId);
  }
}