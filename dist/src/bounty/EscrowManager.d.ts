import { type EscrowEntry, type ORCCreditsAdapter, type ResonanceTokenAdapter } from './types.js';
/**
 * Smart contract escrow system holding all bounty payments securely.
 * Supports milestone payments and a community insurance fund.
 */
export declare class EscrowManager {
    private orc;
    private resonance;
    private entries;
    private insuranceFund;
    constructor(orc: ORCCreditsAdapter, resonance: ResonanceTokenAdapter);
    deposit(bountyId: string, posterId: string, amount: number): Promise<EscrowEntry>;
    releaseMilestone(bountyId: string, milestoneId: string, contributorId: string, amount: number): Promise<boolean>;
    releaseFull(bountyId: string, contributorId: string): Promise<boolean>;
    refund(bountyId: string, posterId: string): Promise<boolean>;
    claimInsurance(claimantId: string, amount: number): Promise<boolean>;
    getEntry(bountyId: string): EscrowEntry | undefined;
    getInsuranceFundBalance(): number;
    private requireEntry;
}
