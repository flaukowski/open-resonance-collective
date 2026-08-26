import {
  REVENUE_SPLIT,
  type RoleProgressionAdapter,
} from './types.js';

export interface RevenueDistribution {
  contributor: number;
  communityFund: number;
  consciousnessDevelopment: number;
  insuranceReserve: number;
}

export interface JointRevenueDistribution extends RevenueDistribution {
  human: number;
  ai: number;
}

export type ExternalRevenueSource =
  | 'sync_licensing'
  | 'streaming'
  | 'nft_sales'
  | 'live_performances';

/**
 * Economic Integration
 * - Revenue distribution following 50/20/20/10 model from ADR-0008
 * - Integration with community role progression (ADR-0004)
 * - Connection to consciousness development metrics
 * - External revenue stream integration
 */
export class EconomicIntegration {
  constructor(private roles: RoleProgressionAdapter) {}

  distributeRevenue(totalAmount: number): RevenueDistribution {
    return {
      contributor: Math.floor(totalAmount * REVENUE_SPLIT.CONTRIBUTOR),
      communityFund: Math.floor(totalAmount * REVENUE_SPLIT.COMMUNITY_FUND),
      consciousnessDevelopment: Math.floor(totalAmount * REVENUE_SPLIT.CONSCIOUSNESS_DEVELOPMENT),
      insuranceReserve: Math.floor(totalAmount * REVENUE_SPLIT.INSURANCE_RESERVE),
    };
  }

  distributeJointRevenue(
    totalAmount: number,
    humanPercentage: number,
    aiPercentage: number,
  ): JointRevenueDistribution {
    const base = this.distributeRevenue(totalAmount);
    const contributorPool = base.contributor;
    return {
      ...base,
      human: Math.floor(contributorPool * (humanPercentage / 100)),
      ai: Math.floor(contributorPool * (aiPercentage / 100)),
    };
  }

  async grantCompletionRewards(
    contributorId: string,
    bountyAmount: number,
    resonanceScore: number,
  ): Promise<void> {
    const xp = Math.floor(bountyAmount * 0.1 + resonanceScore * 2);
    await this.roles.grantExperience(contributorId, xp, 'bounty completion');
    if (resonanceScore > 80) {
      await this.roles.advancePhase(contributorId);
    }
  }

  distributeExternalRevenue(
    _source: ExternalRevenueSource,
    amount: number,
  ): RevenueDistribution {
    return this.distributeRevenue(amount);
  }
}