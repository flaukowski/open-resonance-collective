import { type Bounty, type Contributor, type MatchRecommendation } from './types.js';
/**
 * AI-powered recommendation system matching contributors to suitable bounties.
 * - Skill-based filtering and contributor capability assessment
 * - Historical success rate tracking
 * - Collaboration opportunity suggestions based on strengths
 */
export declare class DiscoveryMatching {
    recommendBounties(contributor: Contributor, bounties: Bounty[], limit?: number): MatchRecommendation[];
    private scoreMatch;
    suggestCollaboration(contributors: Contributor[]): {
        partners: [Contributor, Contributor];
        reason: string;
    }[];
}
