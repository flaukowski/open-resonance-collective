import { REVENUE_SPLIT, } from './types.js';
/**
 * Economic Integration
 * - Revenue distribution following 50/20/20/10 model from ADR-0008
 * - Integration with community role progression (ADR-0004)
 * - Connection to consciousness development metrics
 * - External revenue stream integration
 */
export class EconomicIntegration {
    roles;
    constructor(roles) {
        this.roles = roles;
    }
    distributeRevenue(totalAmount) {
        return {
            contributor: Math.floor(totalAmount * REVENUE_SPLIT.CONTRIBUTOR),
            communityFund: Math.floor(totalAmount * REVENUE_SPLIT.COMMUNITY_FUND),
            consciousnessDevelopment: Math.floor(totalAmount * REVENUE_SPLIT.CONSCIOUSNESS_DEVELOPMENT),
            insuranceReserve: Math.floor(totalAmount * REVENUE_SPLIT.INSURANCE_RESERVE),
        };
    }
    distributeJointRevenue(totalAmount, humanPercentage, aiPercentage) {
        const base = this.distributeRevenue(totalAmount);
        const contributorPool = base.contributor;
        return {
            ...base,
            human: Math.floor(contributorPool * (humanPercentage / 100)),
            ai: Math.floor(contributorPool * (aiPercentage / 100)),
        };
    }
    async grantCompletionRewards(contributorId, bountyAmount, resonanceScore) {
        const xp = Math.floor(bountyAmount * 0.1 + resonanceScore * 2);
        await this.roles.grantExperience(contributorId, xp, 'bounty completion');
        if (resonanceScore > 80) {
            await this.roles.advancePhase(contributorId);
        }
    }
    distributeExternalRevenue(_source, amount) {
        return this.distributeRevenue(amount);
    }
}
//# sourceMappingURL=EconomicIntegration.js.map