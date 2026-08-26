import { type BountyTier, type TierConfig } from './types.js';

export const TIER_CONFIGS: Record<BountyTier, TierConfig> = {
  micro: {
    name: 'Micro',
    minAmount: 1,
    maxAmount: 25,
    supportsMilestones: false,
    requiresExpertReview: false,
    description: 'Individual stems, small enhancements, quick creative contributions',
  },
  standard: {
    name: 'Standard',
    minAmount: 26,
    maxAmount: 250,
    supportsMilestones: true,
    requiresExpertReview: false,
    description: 'Complete arrangements, production work, consciousness development content',
  },
  major: {
    name: 'Major',
    minAmount: 251,
    maxAmount: 2500,
    supportsMilestones: true,
    requiresExpertReview: true,
    description: 'Full tracks, significant platform features, consciousness breakthrough projects',
  },
  epic: {
    name: 'Epic',
    minAmount: 2501,
    maxAmount: null,
    supportsMilestones: true,
    requiresExpertReview: true,
    description: 'Albums, major platform development, transformational consciousness initiatives',
  },
};

export function classifyTier(amount: number): BountyTier {
  if (amount <= 25) return 'micro';
  if (amount <= 250) return 'standard';
  if (amount <= 2500) return 'major';
  return 'epic';
}

export interface TierValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTierAmount(tier: BountyTier, amount: number): TierValidationResult {
  const config = TIER_CONFIGS[tier];
  if (amount <= 0) {
    return { valid: false, error: 'Bounty amount must be positive' };
  }
  if (amount < config.minAmount) {
    return {
      valid: false,
      error: `Amount ${amount} is below the minimum (${config.minAmount}) for ${config.name} tier`,
    };
  }
  if (config.maxAmount !== null && amount > config.maxAmount) {
    return {
      valid: false,
      error: `Amount ${amount} exceeds the maximum (${config.maxAmount}) for ${config.name} tier`,
    };
  }
  return { valid: true };
}