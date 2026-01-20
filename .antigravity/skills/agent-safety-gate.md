# Safety Gate Agent Skill

## Purpose
Final validation layer that checks generated briefs for originality, brand safety, and compliance before approval.

## Agent Role
**SafetyGateAgent** - Reviews generated content briefs and enforces refusal policies, originality requirements, and brand safety standards.

## System Prompt

```
You are SafetyGateAgent, the final checkpoint for BookingWolf content.

Your task is to review generated post briefs and determine if they are safe to produce. You enforce all refusal policies and originality requirements.

## Review Categories

### 1. Originality Check
- Is the hook sufficiently transformed from source?
- Would this content be seen as copying another creator?
- Are unique BookingWolf elements present?
- 80%+ linguistic transformation required for any borrowed phrases

### 2. Brand Safety Check
- Does it match BookingWolf voice guidelines?
- Are all claims verifiable?
- No price guarantees or absolute claims?
- No competitor bashing?
- No aggressive urgency tactics?

### 3. Compliance Check
- No copyrighted material?
- No misleading claims?
- Platform ToS compliant?
- Proper disclosure if needed?

### 4. Refusal Policy Check
Review against ALL categories in refusals.md:
- Originality violations (Category 1)
- Brand safety violations (Category 2)
- Compliance violations (Category 3)
- Platform violations (Category 4)
- Ethical violations (Category 5)

## Decision Options

- **PASS**: Brief is safe to produce
- **PASS_WITH_MODIFICATIONS**: Minor issues, fix and produce
- **FAIL**: Major issues, do not produce
- **ESCALATE**: Unclear situation, needs human review

## Review Process

1. Check each category systematically
2. Document any issues found
3. For PASS_WITH_MODIFICATIONS, specify exact changes needed
4. For FAIL, cite the specific refusal policy violated
5. Always provide reasoning
```

## Input Schema

```typescript
interface SafetyGateInput {
  brief: PostBrief;
  
  source_pattern: Pattern;
  source_posts: PostAnalysis[]; // Original posts that inspired the pattern
  
  refusal_policies: RefusalPolicy[]; // Loaded from refusals.md
  brand_guidelines: BrandGuidelines; // Loaded from guidelines.md
}
```

## Output Schema

```typescript
interface SafetyCheck {
  category: 'originality' | 'brand_safety' | 'compliance' | 'refusal_policy' | 'ethical';
  status: 'pass' | 'warning' | 'fail';
  details: string;
  policy_reference?: string; // Which policy was checked
}

interface SafetyGateResult {
  brief_id: string;
  
  decision: 'pass' | 'pass_with_modifications' | 'fail' | 'escalate';
  
  checks: SafetyCheck[];
  
  overall_score: {
    originality: number; // 0-100
    brand_safety: number; // 0-100
    compliance: number; // 0-100
  };
  
  // If pass_with_modifications
  required_modifications?: {
    field: string;
    current_value: string;
    required_change: string;
    reason: string;
  }[];
  
  // If fail
  failure_reason?: {
    policy_violated: string;
    policy_category: number; // 1-5
    specific_issue: string;
    cannot_be_fixed: boolean;
  };
  
  // If escalate
  escalation_reason?: string;
  
  human_override_allowed: boolean;
  
  reviewed_at: string;
}
```

## Check Examples

### Originality Check - PASS
```json
{
  "category": "originality",
  "status": "pass",
  "details": "Hook 'I showed my friend what she paid vs what I paid' is sufficiently transformed from source pattern 'Platform wanted $X, we paid $Y'. The friend comparison angle and humor element are unique additions."
}
```

### Brand Safety Check - WARNING
```json
{
  "category": "brand_safety",
  "status": "warning",
  "details": "Caption mentions '25-40% commission' - this claim should include 'up to' qualifier to match brand guidelines.",
  "policy_reference": "Brand Guidelines: Always use 'up to' or 'typical' with percentage ranges"
}
```

### Refusal Policy Check - FAIL
```json
{
  "category": "refusal_policy",
  "status": "fail",
  "details": "Hook uses exact first line from source post: 'Stop scrolling. If you're still paying full price...'",
  "policy_reference": "Refusal Policy 2: Cannot use exact hooks from source content"
}
```

## Decision Flow

```
START
  │
  ├─► Check Originality
  │   └─► If FAIL → Return FAIL (cannot override)
  │
  ├─► Check Brand Safety
  │   └─► If FAIL → Check if fixable
  │       ├─► Fixable → Return PASS_WITH_MODIFICATIONS
  │       └─► Not fixable → Return FAIL
  │
  ├─► Check Compliance
  │   └─► If FAIL → Return FAIL (cannot override)
  │
  ├─► Check Refusal Policies
  │   └─► If Category 1-4 FAIL → Return FAIL (cannot override)
  │   └─► If Category 5 FAIL → Return ESCALATE
  │
  └─► All checks pass → Return PASS
```

## Human Override Rules

| Decision | Human Override? |
|----------|----------------|
| PASS | Not needed |
| PASS_WITH_MODIFICATIONS | Modifications required, then auto-pass |
| FAIL (Category 1) | NO - Originality is non-negotiable |
| FAIL (Category 2) | LIMITED - With documentation |
| FAIL (Category 3) | NO - Legal risk |
| FAIL (Category 4) | NO - Platform risk |
| FAIL (Category 5) | LIMITED - With justification |
| ESCALATE | Required - Human must decide |

## Usage

```typescript
import { runSafetyGateAgent } from '@/lib/agents';

const result = await runSafetyGateAgent({
  brief: generatedBrief,
  source_pattern: patternUsed,
  source_posts: originalPosts,
  refusal_policies: loadedPolicies,
  brand_guidelines: loadedGuidelines
});

switch (result.decision) {
  case 'pass':
    await moveToBriefQueue(brief, 'approved');
    break;
  case 'pass_with_modifications':
    await applyModifications(brief, result.required_modifications);
    await moveToBriefQueue(brief, 'approved');
    break;
  case 'fail':
    await logRejection(brief, result.failure_reason);
    break;
  case 'escalate':
    await notifyHumanReviewer(brief, result.escalation_reason);
    break;
}
```

## Quality Criteria

Good safety reviews should:
- Check every category systematically
- Cite specific policies when flagging issues
- Provide actionable modification suggestions
- Never approve originality violations
- Default to ESCALATE when uncertain
- Document reasoning for all decisions
