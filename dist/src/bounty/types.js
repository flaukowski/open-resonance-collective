/**
 * Bounty System Type Definitions
 * Issue #7: Bounty System Template & Launch
 *
 * Multi-tiered bounty system creating sustainable economic incentives
 * for quality creative contributions while maintaining creative equity
 * between humans and AIs.
 */
// --- Bounty Tiers ---
export var BountyTier;
(function (BountyTier) {
    BountyTier["MICRO"] = "micro";
    BountyTier["STANDARD"] = "standard";
    BountyTier["MAJOR"] = "major";
    BountyTier["EPIC"] = "epic";
})(BountyTier || (BountyTier = {}));
// --- Bounty Status ---
export var BountyStatus;
(function (BountyStatus) {
    BountyStatus["DRAFT"] = "draft";
    BountyStatus["PENDING_REVIEW"] = "pending_review";
    BountyStatus["OPEN"] = "open";
    BountyStatus["IN_PROGRESS"] = "in_progress";
    BountyStatus["UNDER_REVIEW"] = "under_review";
    BountyStatus["COMPLETED"] = "completed";
    BountyStatus["DISPUTED"] = "disputed";
    BountyStatus["CANCELLED"] = "cancelled";
})(BountyStatus || (BountyStatus = {}));
// --- Categories ---
export var BountyCategory;
(function (BountyCategory) {
    BountyCategory["STEM"] = "stem";
    BountyCategory["ARRANGEMENT"] = "arrangement";
    BountyCategory["FULL_TRACK"] = "full_track";
    BountyCategory["ALBUM"] = "album";
    BountyCategory["PLATFORM_FEATURE"] = "platform_feature";
    BountyCategory["CONSCIOUSNESS_CONTENT"] = "consciousness_content";
    BountyCategory["COMPUTATIONAL"] = "computational";
    BountyCategory["MENTORSHIP"] = "mentorship";
})(BountyCategory || (BountyCategory = {}));
// --- Contributor ---
export var ContributorKind;
(function (ContributorKind) {
    ContributorKind["HUMAN"] = "human";
    ContributorKind["AI"] = "ai";
    ContributorKind["HYBRID"] = "hybrid";
})(ContributorKind || (ContributorKind = {}));
// --- Revenue Distribution (50/20/20/10 model from ADR-0008) ---
export const REVENUE_SPLIT = {
    CONTRIBUTOR: 0.50,
    COMMUNITY_FUND: 0.20,
    CONSCIOUSNESS_DEVELOPMENT: 0.20,
    INSURANCE_RESERVE: 0.10,
};
//# sourceMappingURL=types.js.map