import { type Bounty, BountyTier, type DisputeCase, type QualityCheckResult, type ReviewVote } from './types.js';
/**
 * Quality Assurance & Dispute Resolution
 * - Automated quality checks (technical, plagiarism, requirements)
 * - Community peer review scaled to bounty complexity
 * - Expert assessment panels for major bounties
 * - Mediation and arbitration for disputes
 */
export declare class QualityAssurance {
    private disputes;
    private disputeCounter;
    runAutomatedChecks(bounty: Bounty, submission: unknown): Promise<QualityCheckResult>;
    private technicalAnalysis;
    private plagiarismDetection;
    private requirementsCompliance;
    getRequiredReviewers(tier: BountyTier): {
        minVotes: number;
        requireExpert: boolean;
    };
    evaluateReview(votes: ReviewVote[], tier: BountyTier): {
        approved: boolean;
        reason: string;
    };
    openDispute(bountyId: string, raisedBy: string, reason: string): DisputeCase;
    escalateDispute(disputeId: string): DisputeCase;
    resolveDispute(disputeId: string, resolution: string): DisputeCase;
    getDispute(disputeId: string): DisputeCase | undefined;
}
