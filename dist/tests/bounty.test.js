import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { BountyCategory, BountyManager, BountyStatus, BountyTier, ContributorKind, DiscoveryMatching, EconomicIntegration, classifyTier, validateTierAmount, } from '../src/bounty/index.js';
function createMocks() {
    const balances = new Map();
    const orc = {
        async transfer(from, to, amount) {
            const fromBal = balances.get(from) ?? 0;
            if (fromBal < amount)
                return false;
            balances.set(from, fromBal - amount);
            balances.set(to, (balances.get(to) ?? 0) + amount);
            return true;
        },
        async balanceOf(account) {
            return balances.get(account) ?? 0;
        },
    };
    const resonance = {
        async mintReward() { return true; },
        async stake() { return true; },
    };
    const roles = {
        async grantExperience() { return true; },
        async checkRole() { return 'contributor'; },
        async advancePhase() { return true; },
    };
    const scoring = {
        async scoreSubmission() { return 75; },
    };
    return { balances, orc, resonance, roles, scoring };
}
function sampleBrief() {
    return {
        title: 'Consciousness Expansion Track',
        description: 'A track exploring phase-3 consciousness development themes.',
        requirements: ['lossless', 'minimum', 'creative'],
        deliverables: ['mastered WAV file', 'stems', 'metadata document'],
        tags: ['ambient', 'consciousness', 'electronic'],
        deadline: Date.now() + 30 * 24 * 60 * 60 * 1000,
    };
}
describe('Tier Classification', () => {
    it('classifies micro bounties (up to 25)', () => {
        assert.strictEqual(classifyTier(10), BountyTier.MICRO);
        assert.strictEqual(classifyTier(25), BountyTier.MICRO);
    });
    it('classifies standard bounties (26-250)', () => {
        assert.strictEqual(classifyTier(26), BountyTier.STANDARD);
        assert.strictEqual(classifyTier(250), BountyTier.STANDARD);
    });
    it('classifies major bounties (251-2500)', () => {
        assert.strictEqual(classifyTier(251), BountyTier.MAJOR);
        assert.strictEqual(classifyTier(2500), BountyTier.MAJOR);
    });
    it('classifies epic bounties (2501+)', () => {
        assert.strictEqual(classifyTier(2501), BountyTier.EPIC);
        assert.strictEqual(classifyTier(10000), BountyTier.EPIC);
    });
});
describe('Tier Validation', () => {
    it('rejects zero or negative amounts', () => {
        assert.strictEqual(validateTierAmount(BountyTier.MICRO, 0).valid, false);
    });
    it('rejects amount outside tier range', () => {
        assert.strictEqual(validateTierAmount(BountyTier.MICRO, 100).valid, false);
    });
    it('accepts valid amounts', () => {
        assert.strictEqual(validateTierAmount(BountyTier.MICRO, 15).valid, true);
        assert.strictEqual(validateTierAmount(BountyTier.STANDARD, 100).valid, true);
        assert.strictEqual(validateTierAmount(BountyTier.MAJOR, 500).valid, true);
        assert.strictEqual(validateTierAmount(BountyTier.EPIC, 5000).valid, true);
    });
});
describe('BountyManager - Creation', () => {
    let manager;
    let mocks;
    beforeEach(() => {
        mocks = createMocks();
        mocks.balances.set('poster-1', 10000);
        manager = new BountyManager(mocks.orc, mocks.resonance, mocks.roles, mocks.scoring);
    });
    it('creates a micro bounty', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        assert.strictEqual(bounty.tier, BountyTier.MICRO);
        assert.strictEqual(bounty.status, BountyStatus.PENDING_REVIEW);
        assert.strictEqual(bounty.amount, 15);
        assert.strictEqual(bounty.milestones.length, 0);
    });
    it('creates a standard bounty with milestones', async () => {
        const milestones = [
            { title: 'Draft', description: 'Initial draft', amount: 50 },
            { title: 'Final', description: 'Final version', amount: 100 },
        ];
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 150, BountyCategory.ARRANGEMENT, milestones);
        assert.strictEqual(bounty.tier, BountyTier.STANDARD);
        assert.strictEqual(bounty.milestones.length, 2);
        assert.strictEqual(bounty.milestones[0].id, 'bounty-1-m1');
        assert.strictEqual(bounty.milestones[1].id, 'bounty-1-m2');
    });
    it('rejects milestones on micro tier', async () => {
        const milestones = [{ title: 'M', description: 'd', amount: 5 }];
        await assert.rejects(manager.createBounty('poster-1', sampleBrief(), 10, BountyCategory.STEM, milestones), /Micro tier does not support milestones/);
    });
    it('rejects milestone sum mismatch', async () => {
        const milestones = [
            { title: 'A', description: 'a', amount: 50 },
            { title: 'B', description: 'b', amount: 50 },
        ];
        await assert.rejects(manager.createBounty('poster-1', sampleBrief(), 150, BountyCategory.ARRANGEMENT, milestones), /must sum to bounty total/);
    });
    it('rejects insufficient funds for escrow', async () => {
        mocks.balances.set('poster-1', 10);
        await assert.rejects(manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.STEM), /Insufficient ORC balance/);
    });
    it('deposits to escrow on creation', async () => {
        await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.STEM);
        const escrowBal = await mocks.orc.balanceOf('escrow:bounty-1');
        assert.strictEqual(escrowBal, 100);
        const posterBal = await mocks.orc.balanceOf('poster-1');
        assert.strictEqual(posterBal, 9900);
    });
});
describe('BountyManager - Review & Assignment', () => {
    let manager;
    let mocks;
    beforeEach(() => {
        mocks = createMocks();
        mocks.balances.set('poster-1', 10000);
        manager = new BountyManager(mocks.orc, mocks.resonance, mocks.roles, mocks.scoring);
    });
    it('approves bounty after sufficient community review (micro)', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'reviewer-1', approved: true, notes: 'good', isExpert: false,
        });
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.OPEN);
    });
    it('does not approve standard bounty without enough votes', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.ARRANGEMENT);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'r1', approved: true, notes: '', isExpert: false,
        });
        const updated = manager.getBounty(bounty.id);
        assert.notStrictEqual(updated.status, BountyStatus.OPEN);
    });
    it('approves standard bounty with 3 votes', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.ARRANGEMENT);
        for (let i = 0; i < 3; i++) {
            manager.addReviewVote(bounty.id, {
                reviewerId: `r${i}`, approved: true, notes: '', isExpert: false,
            });
        }
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.OPEN);
    });
    it('requires expert review for major bounties', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 500, BountyCategory.FULL_TRACK);
        for (let i = 0; i < 5; i++) {
            manager.addReviewVote(bounty.id, {
                reviewerId: `r${i}`, approved: true, notes: '', isExpert: false,
            });
        }
        let updated = manager.getBounty(bounty.id);
        assert.notStrictEqual(updated.status, BountyStatus.OPEN);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'expert-1', approved: true, notes: 'approved', isExpert: true,
        });
        updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.OPEN);
    });
    it('assigns bounty to contributor', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'r1', approved: true, notes: '', isExpert: false,
        });
        manager.assignBounty(bounty.id, 'contributor-1');
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.IN_PROGRESS);
        assert.strictEqual(updated.assigneeId, 'contributor-1');
    });
    it('assigns joint human-AI submission', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.ARRANGEMENT);
        for (let i = 0; i < 3; i++) {
            manager.addReviewVote(bounty.id, {
                reviewerId: `r${i}`, approved: true, notes: '', isExpert: false,
            });
        }
        manager.assignJointBounty(bounty.id, {
            humanContributorId: 'human-1',
            aiContributorId: 'ai-1',
            revenueSplit: { contributorIds: ['human-1', 'ai-1'], percentages: [60, 40] },
            computationalResources: 20,
        });
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.jointSubmission?.humanContributorId, 'human-1');
        assert.strictEqual(updated.status, BountyStatus.IN_PROGRESS);
    });
    it('rejects revenue split not summing to 100', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.ARRANGEMENT);
        for (let i = 0; i < 3; i++) {
            manager.addReviewVote(bounty.id, {
                reviewerId: `r${i}`, approved: true, notes: '', isExpert: false,
            });
        }
        assert.throws(() => manager.assignJointBounty(bounty.id, {
            humanContributorId: 'human-1',
            aiContributorId: 'ai-1',
            revenueSplit: { contributorIds: ['human-1', 'ai-1'], percentages: [50, 40] },
        }), /must sum to 100/);
    });
});
describe('BountyManager - Submission & Payment', () => {
    let manager;
    let mocks;
    beforeEach(() => {
        mocks = createMocks();
        mocks.balances.set('poster-1', 10000);
        manager = new BountyManager(mocks.orc, mocks.resonance, mocks.roles, mocks.scoring);
    });
    it('submits work and runs quality checks', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'r1', approved: true, notes: '', isExpert: false,
        });
        manager.assignBounty(bounty.id, 'contributor-1');
        await manager.submitWork(bounty.id, { audio: 'wav-data', metadata: { duration: 240 } });
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.UNDER_REVIEW);
        assert.ok(updated.qualityCheckResult);
        assert.strictEqual(updated.resonanceScore, 75);
    });
    it('approves and pays full bounty', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 25, BountyCategory.STEM);
        manager.addReviewVote(bounty.id, {
            reviewerId: 'r1', approved: true, notes: '', isExpert: false,
        });
        manager.assignBounty(bounty.id, 'contributor-1');
        await manager.submitWork(bounty.id, { audio: 'data', lossless: true, minimum: '3min' });
        await manager.approveAndPay(bounty.id);
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.COMPLETED);
        const contributorBal = await mocks.orc.balanceOf('contributor-1');
        assert.ok(contributorBal > 0);
    });
    it('pays milestones incrementally', async () => {
        const milestones = [
            { title: 'Draft', description: 'd', amount: 50 },
            { title: 'Final', description: 'f', amount: 100 },
        ];
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 150, BountyCategory.ARRANGEMENT, milestones);
        for (let i = 0; i < 3; i++) {
            manager.addReviewVote(bounty.id, {
                reviewerId: `r${i}`, approved: true, notes: '', isExpert: false,
            });
        }
        manager.assignBounty(bounty.id, 'contributor-1');
        manager.submitMilestoneWork(bounty.id, 'bounty-1-m1');
        await manager.approveMilestone(bounty.id, 'bounty-1-m1');
        let updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.milestones[0].status, 'paid');
        assert.strictEqual(updated.milestones[1].status, 'pending');
        assert.notStrictEqual(updated.status, BountyStatus.COMPLETED);
        manager.submitMilestoneWork(bounty.id, 'bounty-1-m2');
        await manager.approveMilestone(bounty.id, 'bounty-1-m2');
        updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.milestones[1].status, 'paid');
        assert.strictEqual(updated.status, BountyStatus.COMPLETED);
    });
});
describe('BountyManager - Cancellation & Disputes', () => {
    let manager;
    let mocks;
    beforeEach(() => {
        mocks = createMocks();
        mocks.balances.set('poster-1', 10000);
        manager = new BountyManager(mocks.orc, mocks.resonance, mocks.roles, mocks.scoring);
    });
    it('cancels bounty and refunds escrow', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 100, BountyCategory.STEM);
        const posterBalBefore = await mocks.orc.balanceOf('poster-1');
        await manager.cancelBounty(bounty.id);
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.CANCELLED);
        const posterBalAfter = await mocks.orc.balanceOf('poster-1');
        assert.strictEqual(posterBalAfter, posterBalBefore + 100);
    });
    it('flags a dispute on a bounty', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        manager.flagDispute(bounty.id, 'contributor-1', 'quality disagreement');
        const updated = manager.getBounty(bounty.id);
        assert.strictEqual(updated.status, BountyStatus.DISPUTED);
        assert.ok(updated.disputeId);
        const dispute = manager.getQualityAssurance().getDispute(updated.disputeId);
        assert.ok(dispute);
    });
    it('escalates and resolves disputes', async () => {
        const bounty = await manager.createBounty('poster-1', sampleBrief(), 15, BountyCategory.STEM);
        manager.flagDispute(bounty.id, 'contributor-1', 'disagreement');
        const qa = manager.getQualityAssurance();
        const disputeId = manager.getBounty(bounty.id).disputeId;
        qa.escalateDispute(disputeId);
        assert.strictEqual(qa.getDispute(disputeId).status, 'mediation');
        qa.escalateDispute(disputeId);
        assert.strictEqual(qa.getDispute(disputeId).status, 'arbitration');
        qa.resolveDispute(disputeId, 'resolved in favor of contributor');
        assert.strictEqual(qa.getDispute(disputeId).status, 'resolved');
        assert.ok(qa.getDispute(disputeId).resolvedAt);
    });
});
describe('Discovery & Matching', () => {
    it('recommends bounties matching contributor skills', () => {
        const dm = new DiscoveryMatching();
        const contributor = {
            id: 'c1',
            kind: ContributorKind.HUMAN,
            skills: ['ambient', 'mixing'],
            successRate: 0.8,
            completedBounties: 5,
            resonanceScore: 70,
        };
        const now = Date.now();
        const bounties = [
            {
                id: 'b1', tier: BountyTier.STANDARD,
                brief: { ...sampleBrief(), tags: ['ambient', 'electronic'] },
                amount: 100, posterId: 'p1', status: BountyStatus.OPEN,
                category: BountyCategory.FULL_TRACK,
                createdAt: now, updatedAt: now, milestones: [], reviewVotes: [],
            },
            {
                id: 'b2', tier: BountyTier.MICRO,
                brief: { ...sampleBrief(), tags: ['rock', 'guitar'] },
                amount: 10, posterId: 'p1', status: BountyStatus.OPEN,
                category: BountyCategory.STEM,
                createdAt: now, updatedAt: now, milestones: [], reviewVotes: [],
            },
        ];
        const recs = dm.recommendBounties(contributor, bounties);
        assert.ok(recs.length > 0);
        assert.strictEqual(recs[0].bounty.id, 'b1');
        assert.ok(recs[0].score > recs[1].score);
    });
    it('suggests human-AI collaboration', () => {
        const dm = new DiscoveryMatching();
        const contributors = [
            { id: 'h1', kind: ContributorKind.HUMAN, skills: ['ambient', 'mixing'], successRate: 0.8, completedBounties: 5, resonanceScore: 70 },
            { id: 'a1', kind: ContributorKind.AI, skills: ['ambient', 'generative'], successRate: 0.9, completedBounties: 20, resonanceScore: 85 },
            { id: 'h2', kind: ContributorKind.HUMAN, skills: ['rock'], successRate: 0.5, completedBounties: 2, resonanceScore: 40 },
        ];
        const suggestions = dm.suggestCollaboration(contributors);
        assert.ok(suggestions.length > 0);
        const hasHumanAi = suggestions.some((s) => (s.partners[0].kind === ContributorKind.HUMAN && s.partners[1].kind === ContributorKind.AI) ||
            (s.partners[0].kind === ContributorKind.AI && s.partners[1].kind === ContributorKind.HUMAN));
        assert.ok(hasHumanAi);
    });
});
describe('Economic Integration', () => {
    it('distributes revenue following 50/20/20/10 model', () => {
        const mocks = createMocks();
        const econ = new EconomicIntegration(mocks.roles);
        const dist = econ.distributeRevenue(1000);
        assert.strictEqual(dist.contributor, 500);
        assert.strictEqual(dist.communityFund, 200);
        assert.strictEqual(dist.consciousnessDevelopment, 200);
        assert.strictEqual(dist.insuranceReserve, 100);
    });
    it('distributes joint revenue between human and AI', () => {
        const mocks = createMocks();
        const econ = new EconomicIntegration(mocks.roles);
        const dist = econ.distributeJointRevenue(1000, 60, 40);
        assert.strictEqual(dist.human, 300);
        assert.strictEqual(dist.ai, 200);
        assert.strictEqual(dist.communityFund, 200);
        assert.strictEqual(dist.consciousnessDevelopment, 200);
        assert.strictEqual(dist.insuranceReserve, 100);
    });
    it('distributes external revenue (sync licensing)', () => {
        const mocks = createMocks();
        const econ = new EconomicIntegration(mocks.roles);
        const dist = econ.distributeExternalRevenue('sync_licensing', 500);
        assert.strictEqual(dist.contributor, 250);
        assert.strictEqual(dist.communityFund, 100);
        assert.strictEqual(dist.consciousnessDevelopment, 100);
        assert.strictEqual(dist.insuranceReserve, 50);
    });
    it('grants completion rewards and advances phase for high resonance', async () => {
        const mocks = createMocks();
        let xpGranted = 0;
        let phaseAdvanced = false;
        const roles = {
            async grantExperience(_id, amount) { xpGranted = amount; return true; },
            async checkRole() { return 'contributor'; },
            async advancePhase() { phaseAdvanced = true; return true; },
        };
        const econ = new EconomicIntegration(roles);
        await econ.grantCompletionRewards('c1', 500, 85);
        assert.ok(xpGranted > 0);
        assert.strictEqual(phaseAdvanced, true);
    });
});
//# sourceMappingURL=bounty.test.js.map