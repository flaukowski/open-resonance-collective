import { type Bounty, type BountyBrief, type BountyCategory, BountyStatus, type BountyTier, type JointSubmission, type Milestone, type ORCCreditsAdapter, type ResonanceScoringAdapter, type ResonanceTokenAdapter, type ReviewVote, type RoleProgressionAdapter } from './types.js';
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
export declare class BountyManager {
    private orc;
    private resonance;
    private roles;
    private scoring;
    private bounties;
    private idCounter;
    private readonly escrow;
    private readonly qa;
    private readonly economics;
    constructor(orc: ORCCreditsAdapter, resonance: ResonanceTokenAdapter, roles: RoleProgressionAdapter, scoring: ResonanceScoringAdapter);
    getEscrowManager(): EscrowManager;
    getQualityAssurance(): QualityAssurance;
    getEconomicIntegration(): EconomicIntegration;
    createBounty(posterId: string, brief: BountyBrief, amount: number, category: BountyCategory, milestones?: Omit<Milestone, 'id' | 'status'>[]): Promise<Bounty>;
    addReviewVote(bountyId: string, vote: Omit<ReviewVote, 'timestamp'>): Bounty;
    assignBounty(bountyId: string, assigneeId: string): Bounty;
    assignJointBounty(bountyId: string, joint: JointSubmission): Bounty;
    submitWork(bountyId: string, submission: unknown): Promise<Bounty>;
    approveAndPay(bountyId: string): Promise<Bounty>;
    submitMilestoneWork(bountyId: string, milestoneId: string): Bounty;
    approveMilestone(bountyId: string, milestoneId: string): Promise<Bounty>;
    cancelBounty(bountyId: string): Promise<Bounty>;
    flagDispute(bountyId: string, raisedBy: string, reason: string): Bounty;
    getBounty(bountyId: string): Bounty | undefined;
    listBounties(filter?: {
        status?: BountyStatus;
        tier?: BountyTier;
        category?: BountyCategory;
    }): Bounty[];
    private requireBounty;
}
