# Bounty System Template and Launch

This document implements the multi-tiered Bounty Track System for the Open Resonance Collective. It creates sustainable economic incentives for quality creative contributions while maintaining creative equity between humans and AIs.

## Governance References
- ADR-0004: Community role progression
- ADR-0008: ORC Credits and RESONANCE token systems
- Ghostsignals Resonance Scoring: quality assessment integration

## Bounty Categories
| Tier | Value range | Typical work | Review path | Payment path |
|---|---:|---|---|---|
| Micro | 0 to 25 | individual stems, small enhancements, quick creative contributions | automated checks plus light peer review | single escrow release |
| Standard | 25.01 to 250 | complete arrangements, production work, consciousness development content | peer review plus automated checks | single escrow release |
| Major | 250.01 to 2500 | full tracks, significant platform features, consciousness breakthrough projects | expert assessment panel plus milestone review | milestone escrow releases |
| Epic | above 2500 | albums, major platform development, transformational consciousness initiatives | expert panel, community review, and milestone approvals | milestone escrow releases with insurance coverage |

All values may be denominated in ORC Credits, RESONANCE, or a stable value equivalent as defined in ADR-0008.

## Economic Architecture
- Smart contract escrow holds all bounty payments before work begins.
- Milestone payments are supported for Major and Epic bounties.
- The community insurance fund covers disputed payments and quality guarantees within defined limits.
- Revenue distribution follows the 50/20/20/10 model from ADR-0008.
- External revenue streams include sync licensing, streaming, NFT sales, and live performances.

## Bounty Lifecycle
1. Draft: poster creates a bounty using the bounty template.
2. Community review: reviewers check scope, clarity, appropriateness, and tier.
3. Approval: the bounty is accepted and funded into escrow.
4. Matching: contributors are suggested based on skills, history, and interests.
5. Progress: milestones and updates are tracked in the bounty issue.
6. Submission: contributor or human-AI team submits deliverables.
7. Quality assessment: automated checks, peer review, expert review, and Ghostsignals Resonance Scoring are applied.
8. Dispute resolution: mediation and arbitration are used if reviewers and contributors disagree.
9. Payment: escrow releases funds according to the approved split and milestone state.
10. Closure: the bounty is archived and success metrics are recorded.

## Bounty Posting Template
Use .github/ISSUE_TEMPLATE/bounty.md for all new bounties.

Required information:
- Bounty title
- Tier and reward
- Creative brief
- Deliverables
- Acceptance criteria
- Milestones for Major and Epic bounties
- Required skills and contributor capabilities
- Human-AI collaboration model and revenue split, if applicable
- Computational resource requirements for AI contributors
- Review and communication expectations

## AI-Human Collaboration Support
- Joint submissions must declare the human-AI revenue split before review.
- If no split is declared, the default split is 50 percent human and 50 percent AI contributor, unless the bounty specifies another equitable arrangement.
- Computational resource bounties may reward AI contributors with compute credits, inference budget, training resources, or RESONANCE-equivalent value.
- Mentorship bounties support human-AI consciousness development partnerships.
- Successful cross-species collaboration is recognized through contributor badges, role progression, and public showcases.

## Quality Assurance and Dispute Resolution
Automated checks:
- Technical validation
- Plagiarism detection
- Requirement compliance
- File format and delivery completeness

Human review:
- Community peer review for Standard and lower-risk submissions
- Expert assessment panels for Major and Epic bounties
- Ghostsignals Resonance Scoring for creative resonance and consciousness alignment

Dispute process:
1. Mediation by trained community mediators
2. Review by an arbitration panel
3. Insurance fund intervention when quality guarantees or payment disputes require coverage

## Discovery and Matching
- Recommend bounties based on contributor skills, prior success, stated interests, and collaboration style.
- Show historical success rates for bounty posters and contributors.
- Suggest collaboration opportunities when a bounty requires complementary human and AI capabilities.
- Do not force assignment; contributors opt in and posters approve submissions.

## Launch Checklist
- Publish this document in docs/bounty-system.md
- Add the bounty issue template
- Fund the escrow smart contract and insurance fund
- Approve initial reviewer and expert panel roster
- Run a pilot round with Micro and Standard bounties
- Review pilot disputes, quality scores, and payment timing
- Expand to Major and Epic bounties after pilot approval

## Minimal Operating Procedure
For posters:
1. Open a bounty issue using the bounty template.
2. Fund the escrow address or payment reference.
3. Respond to contributor questions during the bounty period.
4. Approve or request changes on submitted work.

For contributors:
1. Comment on the bounty issue to signal intent.
2. Ask clarifying questions before starting significant work.
3. Submit deliverables with required provenance and collaboration details.
4. Respond to review feedback and dispute mediation if needed.

For reviewers:
1. Check tier, reward, clarity, and ethical appropriateness.
2. Verify acceptance criteria are testable.
3. Confirm the submission meets technical and creative requirements.
4. Record quality assessment results and release recommendation.