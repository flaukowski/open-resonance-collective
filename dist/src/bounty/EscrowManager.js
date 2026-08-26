import { REVENUE_SPLIT, } from './types.js';
/**
 * Smart contract escrow system holding all bounty payments securely.
 * Supports milestone payments and a community insurance fund.
 */
export class EscrowManager {
    orc;
    resonance;
    entries = new Map();
    insuranceFund = 0;
    constructor(orc, resonance) {
        this.orc = orc;
        this.resonance = resonance;
    }
    async deposit(bountyId, posterId, amount) {
        if (amount <= 0)
            throw new Error('Deposit amount must be positive');
        const balance = await this.orc.balanceOf(posterId);
        if (balance < amount) {
            throw new Error(`Insufficient ORC balance: has ${balance}, needs ${amount}`);
        }
        const transferred = await this.orc.transfer(posterId, `escrow:${bountyId}`, amount);
        if (!transferred)
            throw new Error('Escrow deposit transfer failed');
        const insurance = Math.ceil(amount * REVENUE_SPLIT.INSURANCE_RESERVE);
        const entry = {
            bountyId,
            totalAmount: amount,
            heldAmount: amount - insurance,
            releasedAmount: 0,
            milestonesPaid: [],
            insuranceAllocation: insurance,
        };
        this.entries.set(bountyId, entry);
        this.insuranceFund += insurance;
        return entry;
    }
    async releaseMilestone(bountyId, milestoneId, contributorId, amount) {
        const entry = this.requireEntry(bountyId);
        if (entry.milestonesPaid.includes(milestoneId)) {
            throw new Error(`Milestone ${milestoneId} already paid`);
        }
        if (amount > entry.heldAmount) {
            throw new Error(`Insufficient escrow: held ${entry.heldAmount}, requested ${amount}`);
        }
        const ok = await this.orc.transfer(`escrow:${bountyId}`, contributorId, amount);
        if (!ok)
            return false;
        entry.heldAmount -= amount;
        entry.releasedAmount += amount;
        entry.milestonesPaid.push(milestoneId);
        await this.resonance.mintReward(contributorId, Math.floor(amount / 10), `bounty milestone:${milestoneId}`);
        return true;
    }
    async releaseFull(bountyId, contributorId) {
        const entry = this.requireEntry(bountyId);
        if (entry.heldAmount <= 0)
            throw new Error('No held funds to release');
        const amount = entry.heldAmount;
        const ok = await this.orc.transfer(`escrow:${bountyId}`, contributorId, amount);
        if (!ok)
            return false;
        entry.heldAmount = 0;
        entry.releasedAmount += amount;
        await this.resonance.mintReward(contributorId, Math.floor(amount / 10), `bounty completion:${bountyId}`);
        return true;
    }
    async refund(bountyId, posterId) {
        const entry = this.requireEntry(bountyId);
        if (entry.releasedAmount > 0) {
            throw new Error('Cannot refund: partial payments already released');
        }
        const refundAmount = entry.totalAmount;
        const ok = await this.orc.transfer(`escrow:${bountyId}`, posterId, refundAmount);
        if (!ok)
            return false;
        entry.heldAmount = 0;
        this.insuranceFund -= entry.insuranceAllocation;
        return true;
    }
    async claimInsurance(claimantId, amount) {
        if (amount > this.insuranceFund)
            throw new Error('Insufficient insurance fund');
        const ok = await this.orc.transfer('insurance-fund', claimantId, amount);
        if (!ok)
            return false;
        this.insuranceFund -= amount;
        return true;
    }
    getEntry(bountyId) {
        return this.entries.get(bountyId);
    }
    getInsuranceFundBalance() {
        return this.insuranceFund;
    }
    requireEntry(bountyId) {
        const entry = this.entries.get(bountyId);
        if (!entry)
            throw new Error(`No escrow entry for bounty ${bountyId}`);
        return entry;
    }
}
//# sourceMappingURL=EscrowManager.js.map