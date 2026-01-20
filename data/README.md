# Data Directory

This folder contains all data assets for the Content Wolfy pipeline.

## Structure

```
data/
├── sample-posts/          # Instagram posts for analysis
│   └── posts.json         # 48 high-performing travel posts
├── brand/                 # BookingWolf brand guidelines
│   └── guidelines.md      # Voice, tone, messaging rules
├── policies/              # Content policies
│   ├── scoring-rubric.md  # 100-point evaluation rubric
│   └── refusals.md        # What the system won't generate
└── bookingwolf-knowledge/ # Company knowledge base (for RAG)
    ├── about.md           # Company overview
    ├── how-it-works.md    # Service explanation
    ├── faq.md             # Frequently asked questions
    ├── pricing.md         # Pricing model
    ├── terms.md           # Terms of service
    ├── privacy.md         # Privacy policy
    ├── refunds.md         # Refund policies
    ├── gift-cards.md      # Gift card info
    ├── chrome-extension.md # Browser extension
    └── cookies.md         # Cookie policy
```

## Usage

### Sample Posts (`sample-posts/posts.json`)
Source material for the Content Intelligence pipeline. Contains 48 Instagram travel posts with:
- Caption text and hooks
- Engagement metrics (likes, comments, saves)
- Format (reel, carousel, static)
- Niche categories

### Brand Guidelines (`brand/guidelines.md`)
Rules for content generation ensuring BookingWolf voice consistency.

### Policies
- **scoring-rubric.md**: 5-dimension scoring system (Brand Alignment, Originality, Audience Relevance, Production Feasibility, Engagement Potential)
- **refusals.md**: Hard constraints on what the AI will never generate

### BookingWolf Knowledge Base
Company documentation for potential RAG (Retrieval-Augmented Generation) features. Currently not used by the pipeline but available for future Q&A capabilities.
