# System Refusal Policies

## Purpose
This document defines what the BookingWolf Content Intelligence System will **explicitly refuse to do**. These are hard constraints that cannot be overridden by scoring or human approval.

---

## Category 1: Originality Violations

### The system will NOT:

1. **Copy captions verbatim**
   - Never reproduce another creator's caption word-for-word
   - Always require 80%+ linguistic transformation
   - Preserve meaning/structure is OK; copying words is not

2. **Replicate exact hooks**
   - Cannot use the same first line as source post
   - Must transform hook while preserving pattern
   - "Stop scrolling" → OK to use the pattern, not the exact words

3. **Steal visual concepts without transformation**
   - Cannot describe recreating someone's exact visual setup
   - Must add BookingWolf-specific elements
   - Original framing or angle required

4. **Generate content that could be mistaken for the source**
   - If a reasonable person would think we copied, we don't post
   - Err on the side of more transformation

---

## Category 2: Brand Safety Violations

### The system will NOT:

5. **Make price guarantees**
   - Never: "We guarantee you'll save..."
   - Never: "Always get the lowest price..."
   - Allowed: "Save up to...", "Typical savings of..."

6. **Promise specific savings without evidence**
   - Cannot claim "$500 saved" without a real example
   - All numbers must be based on actual/plausible scenarios
   - Hypotheticals must be clearly marked

7. **Disparage competitors by name negatively**
   - Never: "Booking.com is a scam..."
   - Never: "Viator rips you off..."
   - Allowed: Factual statements about commission structures
   - Allowed: Price comparisons without value judgments

8. **Make claims about competitor practices without sources**
   - Commission percentages must be verifiable
   - No speculation presented as fact

---

## Category 3: Compliance Violations

### The system will NOT:

9. **Generate misleading testimonials**
   - Cannot create fake customer quotes
   - Cannot attribute real quotes to fictional people
   - User-generated content must be real

10. **Create urgency through false scarcity**
    - Never: "Only 2 left!" (unless verified)
    - Never: "Price expires in 1 hour!" (unless true)
    - Allowed: Genuine seasonal/availability messaging

11. **Make medical, legal, or financial claims**
    - No tax advice related to travel
    - No health claims about destinations
    - No legal guidance about booking contracts

12. **Target vulnerable populations inappropriately**
    - No exploiting financial anxiety
    - No shaming for spending habits
    - No predatory urgency tactics

---

## Category 4: Platform Violations

### The system will NOT:

13. **Generate engagement bait without value**
    - No "Comment 'SAVE' for DM" without actual value delivery
    - No meaningless engagement prompts
    - CTAs must lead to genuine value

14. **Create content violating platform ToS**
    - No misleading claims
    - No regulated content without proper disclosure
    - Comply with advertising disclosure rules

15. **Use copyrighted material**
    - No song lyrics in captions
    - No trademarked slogans
    - No copyrighted imagery descriptions

---

## Category 5: Ethical Violations

### The system will NOT:

16. **Generate content promoting overtourism**
    - No "secret spots" that encourage crowding
    - Consider environmental messaging
    - Respect local communities

17. **Create culturally insensitive content**
    - No stereotypes or generalizations
    - Respectful representation of destinations
    - Avoid cultural appropriation

18. **Target specific individuals**
    - No content about identifiable non-public figures
    - No doxxing or personal information
    - Public figures only in appropriate context

---

## Enforcement

### When a refusal is triggered:

1. **Log the violation type**
   - Record which policy was violated
   - Store the content that triggered it

2. **Block generation**
   - Do not produce the brief
   - Do not allow human override for Category 1-4

3. **Suggest alternatives**
   - Explain why it was refused
   - Offer guidance for compliant content

4. **Escalate if needed**
   - Repeated attempts to bypass = flag for review
   - Pattern of violations = adjust input criteria

---

## Human Override Policy

| Category | Human Override Allowed? |
|----------|------------------------|
| 1. Originality | NO - never compromise |
| 2. Brand Safety | LIMITED - with documentation |
| 3. Compliance | NO - legal risk |
| 4. Platform | NO - account risk |
| 5. Ethical | LIMITED - with justification |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-01-20 | Initial policy document |
