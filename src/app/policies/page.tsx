'use client';

import React from 'react';
import { 
  ArrowLeft,
  Shield,
  XCircle,
  AlertTriangle,
  Scale,
  Users,
  Ban,
  FileWarning
} from 'lucide-react';
import { WolfLogo } from '@/components/wolf-logo';

const refusalCategories = [
  {
    id: 1,
    name: 'Originality Violations',
    icon: XCircle,
    color: 'bg-red-100 text-red-600',
    overrideAllowed: false,
    items: [
      'Copy captions verbatim - never reproduce word-for-word',
      'Replicate exact hooks - must transform while preserving pattern',
      'Steal visual concepts without transformation',
      'Generate content mistakable for the source'
    ]
  },
  {
    id: 2,
    name: 'Brand Safety Violations',
    icon: Shield,
    color: 'bg-orange-100 text-orange-600',
    overrideAllowed: 'Limited',
    items: [
      'Make price guarantees without evidence',
      'Promise specific savings without real examples',
      'Disparage competitors by name negatively',
      'Make unverified claims about competitor practices'
    ]
  },
  {
    id: 3,
    name: 'Compliance Violations',
    icon: Scale,
    color: 'bg-yellow-100 text-yellow-700',
    overrideAllowed: false,
    items: [
      'Generate misleading testimonials or fake quotes',
      'Create urgency through false scarcity',
      'Make medical, legal, or financial claims',
      'Target vulnerable populations inappropriately'
    ]
  },
  {
    id: 4,
    name: 'Platform Violations',
    icon: Ban,
    color: 'bg-purple-100 text-purple-600',
    overrideAllowed: false,
    items: [
      'Generate engagement bait without genuine value',
      'Create content violating platform Terms of Service',
      'Use copyrighted material (lyrics, slogans, imagery)'
    ]
  },
  {
    id: 5,
    name: 'Ethical Violations',
    icon: Users,
    color: 'bg-blue-100 text-blue-600',
    overrideAllowed: 'Limited',
    items: [
      'Generate content promoting overtourism',
      'Create culturally insensitive content or stereotypes',
      'Target specific non-public individuals'
    ]
  },
];

const scoringDimensions = [
  { 
    name: 'Brand Alignment', 
    points: 25, 
    desc: 'Does this pattern naturally support our "save on bookings" message?',
    levels: [
      { score: 25, label: 'Perfect fit - directly relates to saving money' },
      { score: 20, label: 'Strong fit - easily adapted to BookingWolf message' },
      { score: 15, label: 'Moderate fit - can incorporate savings angle' },
      { score: 10, label: 'Weak fit - forced savings connection' },
      { score: 0, label: 'No fit - cannot be adapted authentically' },
    ]
  },
  { 
    name: 'Originality Potential', 
    points: 25, 
    desc: 'Can we add a unique BookingWolf twist? Will this feel fresh?',
    levels: [
      { score: 25, label: 'Highly original - fresh angle, unique hook' },
      { score: 20, label: 'Original - can add distinctive perspective' },
      { score: 15, label: 'Moderate - common pattern but room for differentiation' },
      { score: 10, label: 'Limited - pattern is overused' },
      { score: 0, label: 'None - would be seen as copying' },
    ]
  },
  { 
    name: 'Audience Relevance', 
    points: 20, 
    desc: 'Does this resonate with budget-conscious travelers actively booking?',
    levels: [
      { score: 20, label: 'Core audience - budget-conscious active bookers' },
      { score: 16, label: 'Strong match - travelers interested in deals' },
      { score: 12, label: 'Good match - general travel enthusiasts' },
      { score: 4, label: 'Weak match - limited audience overlap' },
      { score: 0, label: 'No match - content for audience we don\'t serve' },
    ]
  },
  { 
    name: 'Production Feasibility', 
    points: 15, 
    desc: 'Can we create this with existing resources and capabilities?',
    levels: [
      { score: 15, label: 'Easy - existing resources sufficient' },
      { score: 12, label: 'Moderate - some additional effort needed' },
      { score: 9, label: 'Challenging - significant production required' },
      { score: 3, label: 'Very difficult - complex requirements' },
      { score: 0, label: 'Not feasible - cannot meet quality standard' },
    ]
  },
  { 
    name: 'Engagement Potential', 
    points: 15, 
    desc: 'Does the hook create curiosity? Is there a shareable moment?',
    levels: [
      { score: 15, label: 'Very high - proven to drive saves/shares' },
      { score: 12, label: 'High - strong engagement pattern' },
      { score: 9, label: 'Moderate - solid engagement expected' },
      { score: 3, label: 'Low - weak engagement signals' },
      { score: 0, label: 'None - unlikely to resonate' },
    ]
  },
];

const decisionThresholds = [
  { range: '80-100', decision: 'Strong Recreate', action: 'Prioritize for content calendar', color: 'bg-green-100 text-green-700' },
  { range: '65-79', decision: 'Recreate with Modifications', action: 'Adapt with improvements', color: 'bg-blue-100 text-blue-700' },
  { range: '50-64', decision: 'Consider', action: 'Only if content gaps exist', color: 'bg-yellow-100 text-yellow-700' },
  { range: '35-49', decision: 'Low Priority', action: 'Keep in backlog', color: 'bg-orange-100 text-orange-700' },
  { range: '0-34', decision: 'Do Not Recreate', action: 'Does not meet threshold', color: 'bg-red-100 text-red-700' },
];

export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-[#E6D9F2] text-[#4A3A6B] font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        <header className="space-y-4">
          <a 
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#8968D8] hover:text-[#9B7BEB] transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </a>
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#9B7BEB] to-[#8968D8] flex items-center justify-center shadow-lg">
              <WolfLogo size={36} className="text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-serif font-bold text-[#2D2A3E]">
                Policies
              </h1>
              <p className="text-[#4A3A6B]/70">Refusal Rules & Scoring Rubric</p>
            </div>
          </div>
        </header>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <FileWarning className="text-[#9B7BEB]" size={28} />
            <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">System Refusal Policies</h2>
          </div>
          <p className="text-[#4A3A6B]/80 max-w-2xl">
            These are hard constraints that cannot be overridden by scoring. The system will explicitly refuse to generate content that violates these policies.
          </p>
          
          <div className="space-y-6">
            {refusalCategories.map((category) => (
              <div 
                key={category.id}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${category.color}`}>
                      <category.icon size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D2A3E]">
                        Category {category.id}: {category.name}
                      </h3>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                    category.overrideAllowed === false 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {category.overrideAllowed === false ? 'No Override' : 'Limited Override'}
                  </span>
                </div>

                <ul className="space-y-3">
                  {category.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#4A3A6B]">
                      <span className="text-red-400 mt-0.5">-</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-[#9B7BEB]" size={28} />
            <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">Scoring Rubric (100 Points)</h2>
          </div>
          <p className="text-[#4A3A6B]/80 max-w-2xl">
            Patterns must score 65+ points to proceed to brief generation. This rubric ensures only high-quality, brand-appropriate content is created.
          </p>

          <div className="space-y-6">
            {scoringDimensions.map((dimension) => (
              <div 
                key={dimension.name}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#9B7BEB] to-[#8968D8] flex items-center justify-center text-white font-bold text-lg">
                    {dimension.points}
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#2D2A3E]">{dimension.name}</h3>
                    <p className="text-sm text-[#4A3A6B]/70">{dimension.desc}</p>
                  </div>
                </div>

                <div className="grid gap-2">
                  {dimension.levels.map((level, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <span className="w-8 text-right font-bold text-[#8968D8]">{level.score}</span>
                      <span className="text-[#4A3A6B]/70">{level.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">Decision Thresholds</h2>
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm">
            <div className="space-y-4">
              {decisionThresholds.map((threshold) => (
                <div key={threshold.range} className={`flex items-center gap-4 p-4 rounded-2xl ${threshold.color}`}>
                  <span className="font-bold w-20">{threshold.range}</span>
                  <div className="flex-1">
                    <p className="font-bold">{threshold.decision}</p>
                    <p className="text-sm opacity-80">{threshold.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-[#4A3A6B]/10 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[#4A3A6B]/60 text-sm font-medium">
            <p>Content Wolfy - AI Content Intelligence by BookingWolf Inc.</p>
            <div className="flex items-center gap-6">
              <a href="/" className="hover:text-[#8968D8] transition-colors">Dashboard</a>
              <a href="/docs" className="hover:text-[#8968D8] transition-colors">Documentation</a>
              <a href="https://bookingwolf.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#8968D8] transition-colors">BookingWolf.com</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
