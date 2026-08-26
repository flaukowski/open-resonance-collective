import { BountyTier, } from './types.js';
import { TIER_CONFIGS } from './tiers.js';
/**
 * Quality Assurance & Dispute Resolution
 * - Automated quality checks (technical, plagiarism, requirements)
 * - Community peer review scaled to bounty complexity
 * - Expert assessment panels for major bounties
 * - Mediation and arbitration for disputes
 */
export class QualityAssurance {
    disputes = new Map();
    disputeCounter = 0;
    async runAutomatedChecks(bounty, submission) {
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
    technicalAnalysis(submission) {
        if (submission && typeof submission === 'object') {
            const keys = Object.keys(submission);
            return Math.min(100, 50 + keys.length * 10);
        }
        return 40;
    }
    plagiarismDetection(submission) {
        const str = JSON.stringify(submission);
        if (str.length > 10000) {
            const chunk = str.substring(0, 100);
            if (str.includes(chunk.repeat(5))) {
                return { similarity: 0.5 };
            }
        }
        return { similarity: 0.05 };
    }
    requirementsCompliance(bounty, submission) {
        if (bounty.brief.requirements.length === 0)
            return { coverage: 1.0 };
        const str = JSON.stringify(submission).toLowerCase();
        let met = 0;
        for (const req of bounty.brief.requirements) {
            const keyword = req.toLowerCase().split(' ')[0];
            if (str.includes(keyword))
                met++;
        }
        return { coverage: met / bounty.brief.requirements.length };
    }
    getRequiredReviewers(tier) {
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
    evaluateReview(votes, tier) {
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
    openDispute(bountyId, raisedBy, reason) {
        const id = `dispute-${++this.disputeCounter}`;
        const status = 'open';
        const dispute = {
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
    escalateDispute(disputeId) {
        const dispute = this.disputes.get(disputeId);
        if (!dispute)
            throw new Error(`Dispute ${disputeId} not found`);
        if (dispute.status === 'open')
            dispute.status = 'mediation';
        else if (dispute.status === 'mediation')
            dispute.status = 'arbitration';
        return dispute;
    }
    resolveDispute(disputeId, resolution) {
        const dispute = this.disputes.get(disputeId);
        if (!dispute)
            throw new Error(`Dispute ${disputeId} not found`);
        dispute.status = 'resolved';
        dispute.resolution = resolution;
        dispute.resolvedAt = Date.now();
        return dispute;
    }
    getDispute(disputeId) {
        return this.disputes.get(disputeId);
    }
}
//# sourceMappingURL=QualityAssurance.js.map