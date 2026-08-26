import { type BountyTier, type TierConfig } from './types.js';
export declare const TIER_CONFIGS: Record<BountyTier, TierConfig>;
export declare function classifyTier(amount: number): BountyTier;
export interface TierValidationResult {
    valid: boolean;
    error?: string;
}
export declare function validateTierAmount(tier: BountyTier, amount: number): TierValidationResult;
