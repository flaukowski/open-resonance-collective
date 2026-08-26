import { type RoleProgressionAdapter } from './types.js';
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
export type ExternalRevenueSource = 'sync_licensing' | 'streaming' | 'nft_sales' | 'live_performances';
/**
 * Economic Integration
 * - Revenue distribution following 50/20/20/10 model from ADR-0008
 * - Integration with community role progression (ADR-0004)
 * - Connection to consciousness development metrics
 * - External revenue stream integration
 */
export declare class EconomicIntegration {
    private roles;
    constructor(roles: RoleProgressionAdapter);
    distributeRevenue(totalAmount: number): RevenueDistribution;
    distributeJointRevenue(totalAmount: number, humanPercentage: number, aiPercentage: number): JointRevenueDistribution;
    grantCompletionRewards(contributorId: string, bountyAmount: number, resonanceScore: number): Promise<void>;
    distributeExternalRevenue(_source: ExternalRevenueSource, amount: number): RevenueDistribution;
}
