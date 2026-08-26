import { ContributorKind, } from './types.js';
/**
 * AI-powered recommendation system matching contributors to suitable bounties.
 * - Skill-based filtering and contributor capability assessment
 * - Historical success rate tracking
 * - Collaboration opportunity suggestions based on strengths
 */
export class DiscoveryMatching {
    recommendBounties(contributor, bounties, limit = 10) {
        return bounties
            .filter((b) => b.status === 'open' || b.status === 'in_progress')
            .map((b) => this.scoreMatch(contributor, b))
            .filter((m) => m.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }
    scoreMatch(contributor, bounty) {
        const reasons = [];
        let score = 0;
        // Skill match
        const skillMatches = bounty.brief.tags.filter((tag) => contributor.skills.some((s) => s.toLowerCase().includes(tag.toLowerCase()) ||
            tag.toLowerCase().includes(s.toLowerCase())));
        if (skillMatches.length > 0) {
            score += 0.3 * Math.min(skillMatches.length / Math.max(bounty.brief.tags.length, 1), 1);
            reasons.push(`${skillMatches.length} matching skill(s)`);
        }
        // Success rate
        score += 0.25 * contributor.successRate;
        if (contributor.successRate > 0.7)
            reasons.push('Strong track record');
        // Resonance alignment
        const resonanceAlignment = Math.min(contributor.resonanceScore / 100, 1);
        score += 0.2 * resonanceAlignment;
        if (resonanceAlignment > 0.5)
            reasons.push('Resonance-aligned');
        // Category experience
        if (contributor.completedBounties > 0) {
            score += 0.15 * Math.min(contributor.completedBounties / 10, 1);
            reasons.push(`${contributor.completedBounties} completed bounties`);
        }
        // AI-specific bounties
        if (bounty.category === 'computational' && contributor.kind === ContributorKind.AI) {
            score += 0.1;
            reasons.push('AI-optimized bounty');
        }
        if (bounty.category === 'mentorship' && contributor.kind === ContributorKind.HUMAN) {
            score += 0.1;
            reasons.push('Mentorship opportunity');
        }
        return { bounty, score: Math.min(score, 1), reasons };
    }
    suggestCollaboration(contributors) {
        const suggestions = [];
        for (let i = 0; i < contributors.length; i++) {
            for (let j = i + 1; j < contributors.length; j++) {
                const a = contributors[i];
                const b = contributors[j];
                const isHumanAiPair = (a.kind === ContributorKind.HUMAN && b.kind === ContributorKind.AI) ||
                    (a.kind === ContributorKind.AI && b.kind === ContributorKind.HUMAN);
                if (!isHumanAiPair)
                    continue;
                const skillOverlap = a.skills.filter((s) => b.skills.includes(s));
                if (skillOverlap.length > 0 || (a.successRate > 0.5 && b.successRate > 0.5)) {
                    suggestions.push({
                        partners: [a, b],
                        reason: `Human-AI partnership with ${skillOverlap.length} shared skill(s)`,
                    });
                }
            }
        }
        return suggestions;
    }
}
//# sourceMappingURL=DiscoveryMatching.js.map