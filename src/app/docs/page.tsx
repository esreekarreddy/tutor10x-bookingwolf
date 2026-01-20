'use client';

import React from 'react';
import { 
  ArrowLeft,
  Sparkles,
  Search,
  BarChart,
  FileText,
  Shield,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { WolfLogo } from '@/components/wolf-logo';

const agents = [
  {
    id: 'analyzer',
    name: 'Analyzer Agent',
    icon: Search,
    color: 'bg-blue-100 text-blue-600',
    purpose: 'Extracts hooks, emotions, and structure from individual posts',
    inputs: 'Single Instagram post (caption, format, engagement data)',
    outputs: 'PostAnalysis object with hook type, emotional drivers, structure, success signals',
    model: 'gemini-3-flash-preview (Ollama Cloud)',
    details: [
      'Identifies hook type: question, shock, promise, curiosity, POV, challenge, story',
      'Measures emotional intensity: FOMO, aspiration, nostalgia, surprise, validation',
      'Analyzes narrative arc: problem-solution, before-after, journey, listicle',
      'Extracts specific numbers and social proof types',
      'Scores BookingWolf relevance (0-10) with suggested adaptation angle'
    ]
  },
  {
    id: 'pattern',
    name: 'Pattern Agent',
    icon: Sparkles,
    color: 'bg-purple-100 text-purple-600',
    purpose: 'Synthesizes recurring patterns across multiple post analyses',
    inputs: 'Array of PostAnalysis objects from Analyzer Agent',
    outputs: 'Array of Pattern objects with reusable templates',
    model: 'gpt-oss:20b-cloud (Ollama Cloud)',
    details: [
      'Groups posts by hook type, emotion, and structure similarity',
      'Identifies patterns appearing 2+ times (statistical significance)',
      'Creates reusable templates with [VARIABLE] placeholders',
      'Documents psychological triggers and engagement mechanics',
      'Evaluates BookingWolf adaptation potential with examples'
    ]
  },
  {
    id: 'scorer',
    name: 'Scorer Agent',
    icon: BarChart,
    color: 'bg-pink-100 text-pink-600',
    purpose: 'Evaluates patterns using the 100-point scoring rubric',
    inputs: 'Pattern object with template and evidence',
    outputs: 'ScoringResult with 5-dimension breakdown and recommendation',
    model: 'gemini-3-flash-preview (Ollama Cloud)',
    details: [
      'Brand Alignment (25 pts): Voice match, value proposition fit',
      'Originality Potential (25 pts): Transformation opportunity, derivative risk',
      'Audience Relevance (20 pts): Target demographic match, intent alignment',
      'Production Feasibility (15 pts): Asset requirements, effort level',
      'Engagement Potential (15 pts): Predicted performance, share triggers'
    ]
  },
  {
    id: 'generator',
    name: 'Generator Agent',
    icon: FileText,
    color: 'bg-orange-100 text-orange-600',
    purpose: 'Creates original BookingWolf content briefs from approved patterns',
    inputs: 'Approved Pattern + format preference (reel/carousel/static)',
    outputs: 'PostBrief with hook, message, visual concept, caption outline',
    model: 'gpt-oss:20b-cloud (Ollama Cloud)',
    details: [
      'Applies BookingWolf brand voice and messaging',
      'Creates unique hook with 80%+ transformation from source',
      'Includes specific, plausible savings numbers',
      'Defines visual concept and key shots',
      'Documents originality transformations made'
    ]
  },
  {
    id: 'safety',
    name: 'Safety Gate Agent',
    icon: Shield,
    color: 'bg-green-100 text-green-600',
    purpose: 'Validates briefs against 18 refusal policies',
    inputs: 'PostBrief + source Pattern for comparison',
    outputs: 'SafetyGateResult with pass/fail/modify/escalate decision',
    model: 'gemini-3-flash-preview (Ollama Cloud)',
    details: [
      'Originality check: Ensures 80%+ linguistic transformation',
      'Brand safety: Validates no guarantees, no competitor bashing',
      'Compliance: Checks against all 18 refusal policy rules',
      'Escalation logic: Uncertain cases go to human review',
      'Never approves originality or compliance violations'
    ]
  },
];

const pipelineStages = [
  { stage: 1, name: 'Ingestion', desc: 'Load 48 source posts from JSON' },
  { stage: 2, name: 'Analysis', desc: 'Run Analyzer Agent on posts in parallel batches' },
  { stage: 3, name: 'Pattern Extraction', desc: 'Run Pattern Agent to find recurring patterns' },
  { stage: 4, name: 'Scoring', desc: 'Run Scorer Agent to evaluate and filter patterns' },
  { stage: 5, name: 'Brief Generation', desc: 'Run Generator Agent to create content briefs' },
  { stage: 6, name: 'Safety Gate', desc: 'Run Safety Gate Agent to validate briefs' },
  { stage: 7, name: 'Human Review', desc: 'Approved briefs enter the review queue' },
];

const decisions = [
  { decision: 'pass', icon: CheckCircle, color: 'text-green-600 bg-green-50', desc: 'Brief approved, ready for production' },
  { decision: 'pass_with_modifications', icon: AlertCircle, color: 'text-yellow-600 bg-yellow-50', desc: 'Brief approved after applying required changes' },
  { decision: 'fail', icon: XCircle, color: 'text-red-600 bg-red-50', desc: 'Brief rejected due to policy violation' },
  { decision: 'escalate', icon: AlertCircle, color: 'text-purple-600 bg-purple-50', desc: 'Brief requires human review' },
];

export default function DocsPage() {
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
                Documentation
              </h1>
              <p className="text-[#4A3A6B]/70">Content Wolfy AI Pipeline</p>
            </div>
          </div>
        </header>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">Pipeline Overview</h2>
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm">
            <div className="grid gap-4">
              {pipelineStages.map((stage, i) => (
                <div key={stage.stage} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#9B7BEB] to-[#8968D8] flex items-center justify-center text-white font-bold">
                    {stage.stage}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[#2D2A3E]">{stage.name}</p>
                    <p className="text-sm text-[#4A3A6B]/70">{stage.desc}</p>
                  </div>
                  {i < pipelineStages.length - 1 && (
                    <ArrowRight size={16} className="text-[#9B7BEB]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">AI Agents</h2>
          <div className="space-y-6">
            {agents.map((agent) => (
              <div 
                key={agent.id}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className={`p-4 rounded-2xl ${agent.color}`}>
                    <agent.icon size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-[#2D2A3E]">{agent.name}</h3>
                    <p className="text-[#4A3A6B]">{agent.purpose}</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white/50 rounded-2xl p-4 border border-white/50">
                    <p className="text-xs uppercase font-semibold text-[#4A3A6B]/60 mb-1">Inputs</p>
                    <p className="text-sm text-[#2D2A3E]">{agent.inputs}</p>
                  </div>
                  <div className="bg-white/50 rounded-2xl p-4 border border-white/50">
                    <p className="text-xs uppercase font-semibold text-[#4A3A6B]/60 mb-1">Outputs</p>
                    <p className="text-sm text-[#2D2A3E]">{agent.outputs}</p>
                  </div>
                  <div className="bg-white/50 rounded-2xl p-4 border border-white/50">
                    <p className="text-xs uppercase font-semibold text-[#4A3A6B]/60 mb-1">Model</p>
                    <p className="text-sm text-[#2D2A3E]">{agent.model}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase font-semibold text-[#4A3A6B]/60 mb-3">Key Functions</p>
                  <ul className="space-y-2">
                    {agent.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[#4A3A6B]">
                        <span className="text-[#9B7BEB] mt-1">-</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">Safety Gate Decisions</h2>
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm">
            <div className="grid sm:grid-cols-2 gap-4">
              {decisions.map((d) => (
                <div key={d.decision} className={`rounded-2xl p-6 ${d.color}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <d.icon size={20} />
                    <p className="font-bold capitalize">{d.decision.replace(/_/g, ' ')}</p>
                  </div>
                  <p className="text-sm opacity-80">{d.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-serif font-bold text-[#2D2A3E]">Scoring Rubric (100 Points)</h2>
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/40 shadow-sm">
            <div className="space-y-4">
              {[
                { name: 'Brand Alignment', points: 25, desc: 'Voice match, value proposition fit, messaging consistency' },
                { name: 'Originality Potential', points: 25, desc: 'Transformation opportunity, derivative risk, unique angle' },
                { name: 'Audience Relevance', points: 20, desc: 'Target demographic match, intent alignment, relatability' },
                { name: 'Production Feasibility', points: 15, desc: 'Asset requirements, effort level, timeline fit' },
                { name: 'Engagement Potential', points: 15, desc: 'Predicted performance, share triggers, save reasons' },
              ].map((item) => (
                <div key={item.name} className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#9B7BEB] to-[#8968D8] flex items-center justify-center text-white font-bold">
                    {item.points}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[#2D2A3E]">{item.name}</p>
                    <p className="text-sm text-[#4A3A6B]/70">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-white/30">
              <p className="text-sm text-[#4A3A6B]">
                <span className="font-bold">Threshold:</span> Patterns must score 65+ to proceed to brief generation.
              </p>
            </div>
          </div>
        </section>

        <footer className="border-t border-[#4A3A6B]/10 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[#4A3A6B]/60 text-sm font-medium">
            <p>Content Wolfy - AI Content Intelligence by BookingWolf Inc.</p>
            <div className="flex items-center gap-6">
              <a href="/" className="hover:text-[#8968D8] transition-colors">Dashboard</a>
              <a href="https://bookingwolf.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#8968D8] transition-colors">BookingWolf.com</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
