'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Sparkles, 
  FileText, 
  CheckCircle, 
  Play, 
  Activity, 
  Clock, 
  Loader2,
  Shield,
  Eye,
  XCircle,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  Layers,
  TrendingUp,
  Hash,
  Calendar,
  RefreshCw,
  Database
} from 'lucide-react';
import { WolfLogo } from '@/components/wolf-logo';

const STORAGE_KEY = 'content-wolfy-pipeline-result';
const STORAGE_VERSION = 'v1';

interface Pattern {
  id: string;
  name: string;
  category: string;
  template: {
    formula: string;
    variables: string[];
    example_filled: string;
  };
  mechanics: {
    why_it_works: string;
    psychological_trigger: string;
  };
  evidence: {
    post_ids: string[];
    frequency: number;
  };
  bookingwolf_adaptation: {
    fit_score: number;
    suggested_application: string;
  };
}

interface PostAnalysis {
  post_id: string;
  hook_analysis: {
    type: string;
    strength: number;
    pattern: string;
  };
  emotional_drivers: {
    primary_emotion: string;
    intensity: number;
  };
  bookingwolf_relevance: {
    alignment_score: number;
    suggested_angle: string;
  };
  summary: string;
}

interface PostBrief {
  id: string;
  pattern_id: string;
  format: 'reel' | 'carousel' | 'static';
  objective: string;
  target_audience?: string;
  creative: {
    hook: { text: string; type: string; on_screen_text?: string };
    core_message: string;
    supporting_points?: string[];
    visual_concept?: { description: string };
    caption_outline?: { hashtag_suggestions?: string[] };
    cta?: { type: string; text: string };
  };
  originality?: {
    source_pattern: string;
    transformations_made: string[];
    unique_elements: string[];
    statement: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  review_reason?: string;
}

interface PipelineResult {
  run_id: string;
  status: 'success' | 'partial' | 'failed';
  metrics: {
    posts_ingested: number;
    posts_analyzed: number;
    patterns_found: number;
    patterns_approved: number;
    briefs_generated: number;
    briefs_passed: number;
    briefs_failed: number;
    briefs_escalated: number;
  };
  outputs: {
    analyses?: PostAnalysis[];
    patterns?: Pattern[];
    briefs_approved: PostBrief[];
    briefs_rejected: PostBrief[];
    briefs_escalated: PostBrief[];
  };
  duration_seconds: number;
  errors: string[];
  started_at?: string;
  completed_at?: string;
}

interface StoredData {
  version: string;
  result: PipelineResult;
  savedAt: string;
}

function loadFromStorage(): PipelineResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const data: StoredData = JSON.parse(stored);
    if (data.version !== STORAGE_VERSION) return null;
    return data.result;
  } catch {
    return null;
  }
}

function saveToStorage(result: PipelineResult): void {
  if (typeof window === 'undefined') return;
  const data: StoredData = {
    version: STORAGE_VERSION,
    result,
    savedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getLastRunTime(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const data: StoredData = JSON.parse(stored);
    return new Date(data.savedAt).toLocaleString();
  } catch {
    return null;
  }
}

type TabType = 'dashboard' | 'patterns' | 'analyses' | 'review';

export default function Dashboard() {
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [pipelineStatus, setPipelineStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [lastRunTime, setLastRunTime] = useState<string | null>(null);
  const [pipelineResult, setPipelineResult] = useState<PipelineResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isHydrated, setIsHydrated] = useState(false);
  const [analysesPage, setAnalysesPage] = useState(0);
  const ANALYSES_PER_PAGE = 10;

  useEffect(() => {
    const stored = loadFromStorage();
    if (stored) {
      setPipelineResult(stored);
      setPipelineStatus('success');
    }
    setLastRunTime(getLastRunTime());
    setIsHydrated(true);
  }, []);

  const stats = [
    { 
      label: 'Posts Analyzed', 
      value: pipelineResult?.metrics?.posts_analyzed ?? '-', 
      icon: BarChart, 
      bg: 'bg-blue-100', 
      iconColor: 'text-blue-600' 
    },
    { 
      label: 'Patterns Found', 
      value: pipelineResult?.metrics?.patterns_found ?? '-', 
      icon: Sparkles, 
      bg: 'bg-purple-100', 
      iconColor: 'text-purple-600' 
    },
    { 
      label: 'Briefs Generated', 
      value: pipelineResult?.metrics?.briefs_generated ?? '-', 
      icon: FileText, 
      bg: 'bg-pink-100', 
      iconColor: 'text-pink-600' 
    },
    { 
      label: 'Approved', 
      value: pipelineResult?.metrics?.briefs_passed ?? '-', 
      icon: CheckCircle, 
      bg: 'bg-green-100', 
      iconColor: 'text-green-600' 
    },
  ];

  const handleRunPipeline = async () => {
    setIsPipelineRunning(true);
    setPipelineStatus('running');

    try {
      const response = await fetch('/api/pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dry_run: false }),
      });

      if (!response.ok) throw new Error('Pipeline failed');

      const data = await response.json();
      setPipelineResult(data);
      saveToStorage(data);
      setPipelineStatus(data.status === 'failed' ? 'error' : 'success');
      setLastRunTime(new Date().toLocaleString());
    } catch (error) {
      console.error('Pipeline error:', error);
      setPipelineStatus('error');
    } finally {
      setIsPipelineRunning(false);
    }
  };

  const handleUpdateBriefStatus = (briefId: string, newStatus: 'approved' | 'rejected', source: 'escalated' | 'rejected') => {
    if (!pipelineResult) return;

    const sourceKey = source === 'escalated' ? 'briefs_escalated' : 'briefs_rejected';
    const brief = pipelineResult.outputs[sourceKey].find(b => b.id === briefId);
    if (!brief) return;

    const updatedBrief = { ...brief, status: newStatus };
    const updatedResult = {
      ...pipelineResult,
      outputs: {
        ...pipelineResult.outputs,
        [sourceKey]: pipelineResult.outputs[sourceKey].filter(b => b.id !== briefId),
        briefs_approved: newStatus === 'approved' 
          ? [...pipelineResult.outputs.briefs_approved, updatedBrief]
          : pipelineResult.outputs.briefs_approved,
        briefs_rejected: newStatus === 'rejected' && source === 'escalated'
          ? [...pipelineResult.outputs.briefs_rejected, updatedBrief]
          : pipelineResult.outputs.briefs_rejected,
      },
      metrics: {
        ...pipelineResult.metrics,
        briefs_passed: newStatus === 'approved' ? pipelineResult.metrics.briefs_passed + 1 : pipelineResult.metrics.briefs_passed,
        briefs_escalated: source === 'escalated' ? pipelineResult.metrics.briefs_escalated - 1 : pipelineResult.metrics.briefs_escalated,
        briefs_failed: source === 'escalated' && newStatus === 'rejected' ? pipelineResult.metrics.briefs_failed + 1 : pipelineResult.metrics.briefs_failed,
      },
    };

    setPipelineResult(updatedResult);
    saveToStorage(updatedResult);
  };

  const clearStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPipelineResult(null);
    setPipelineStatus('idle');
    setLastRunTime(null);
  };

  const tabs = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: Activity },
    { id: 'patterns' as TabType, label: 'Patterns', icon: Sparkles, count: pipelineResult?.outputs?.patterns?.length },
    { id: 'analyses' as TabType, label: 'Analyses', icon: BarChart, count: pipelineResult?.outputs?.analyses?.length },
    { id: 'review' as TabType, label: 'Review Queue', icon: Eye, count: (pipelineResult?.outputs?.briefs_escalated?.length ?? 0) + (pipelineResult?.outputs?.briefs_rejected?.length ?? 0) },
  ];

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-slate-100 flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-slate-100 text-slate-800 font-sans selection:bg-[#9B7BEB]/30">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9B7BEB] to-[#7C5DC4] flex items-center justify-center shadow-lg shadow-purple-500/20 transition-transform hover:scale-105 duration-300">
                <WolfLogo size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Content Wolfy
                </h1>
                <p className="text-xs text-slate-500">AI Content Intelligence System</p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              {lastRunTime && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                  <Database size={12} />
                  Saved
                </span>
              )}
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-medium border border-emerald-100">
                <Shield size={12} />
                18 Refusal Rules
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 text-violet-600 text-xs font-medium border border-violet-100">
                <Eye size={12} />
                HITL Enabled
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                  : 'bg-white/60 text-slate-600 hover:bg-white hover:shadow-md'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-white/20' : 'bg-purple-100 text-purple-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <div 
                  key={index}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="rounded-2xl p-5 bg-white border border-slate-200/50 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 opacity-0 animate-fadeInUp"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.iconColor}`}>
                      <stat.icon size={20} />
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm opacity-0 animate-fadeInUp" style={{ animationDelay: '300ms' }}>
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-900">
                    <Activity className="text-purple-600" />
                    Pipeline Control
                  </h2>

                  <div className="flex flex-wrap gap-4 items-center">
                    <button
                      onClick={handleRunPipeline}
                      disabled={isPipelineRunning}
                      className={`relative group flex items-center gap-3 px-8 py-4 rounded-2xl text-lg font-bold transition-all duration-300 text-white shadow-xl overflow-hidden ${
                        isPipelineRunning 
                          ? 'bg-gray-400 cursor-not-allowed opacity-70' 
                          : 'bg-gradient-to-r from-[#9B7BEB] to-[#8968D8] hover:from-[#a88bef] hover:to-[#9a79e2] hover:translate-y-[-2px] hover:shadow-purple-300/50'
                      }`}
                    >
                      {isPipelineRunning ? (
                        <Loader2 className="animate-spin w-5 h-5" />
                      ) : (
                        <Play className="fill-current w-5 h-5" />
                      )}
                      {isPipelineRunning ? 'Running...' : 'Run Pipeline'}
                    </button>

                    {lastRunTime && (
                      <button
                        onClick={clearStorage}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all text-sm font-medium"
                      >
                        <RefreshCw size={16} />
                        Clear Data
                      </button>
                    )}

                    <div className="hidden sm:block h-12 w-px bg-slate-200 mx-2" />

                    <div className="flex flex-wrap gap-2">
                      <a href="/docs" className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 hover:bg-white hover:shadow-sm transition-all text-sm font-medium">
                        <FileText size={16} />
                        Docs
                      </a>
                      <a href="/policies" className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 hover:bg-white hover:shadow-sm transition-all text-sm font-medium">
                        <Shield size={16} />
                        Policies
                      </a>
                    </div>
                  </div>

                  {lastRunTime && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                      <Calendar size={14} />
                      Last run: {lastRunTime}
                    </div>
                  )}
                </div>

                {pipelineStatus === 'running' && (
                  <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm animate-fadeInUp">
                    <div className="flex items-center gap-3 text-purple-600 mb-4">
                      <Loader2 size={24} className="animate-spin" />
                      <span className="font-bold text-lg">Analyzing content patterns...</span>
                    </div>
                    <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#9B7BEB] to-[#8968D8] w-2/3 animate-pulse" />
                    </div>
                    <p className="mt-4 text-sm text-slate-500">Running 5 AI agents in parallel across 48 posts...</p>
                  </div>
                )}

                {pipelineStatus === 'error' && (
                  <div className="flex items-center gap-3 text-red-600 p-6 bg-red-50 rounded-2xl border border-red-100 animate-shake">
                    <XCircle size={24} />
                    <span className="font-bold">Pipeline failed. Check console for details.</span>
                  </div>
                )}

                {pipelineResult?.outputs?.briefs_approved && pipelineResult.outputs.briefs_approved.length > 0 && (
                  <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm opacity-0 animate-fadeInUp" style={{ animationDelay: '500ms' }}>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-900">
                      <CheckCircle className="text-green-600" />
                      Approved Content Briefs ({pipelineResult.outputs.briefs_approved.length})
                    </h2>
                    <div className="grid gap-4">
                      {pipelineResult.outputs.briefs_approved.slice(0, 5).map((brief, idx) => (
                        <BriefCard key={brief.id} brief={brief} index={idx} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-6 shadow-sm opacity-0 animate-fadeInUp sticky top-24" style={{ animationDelay: '600ms' }}>
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Layers size={20} className="text-purple-600" />
                    Agent Pipeline
                  </h3>
                  
                  <div className="space-y-4">
                    {[
{ name: 'Analyzer', desc: 'Extract patterns', model: 'gemini-3-flash', color: 'bg-blue-100 text-blue-600' },
    { name: 'Pattern', desc: 'Synthesize templates', model: 'gpt-oss:20b', color: 'bg-purple-100 text-purple-600' },
    { name: 'Scorer', desc: 'Evaluate fit (100pt)', model: 'gemini-3-flash', color: 'bg-pink-100 text-pink-600' },
    { name: 'Generator', desc: 'Create briefs', model: 'gpt-oss:20b', color: 'bg-orange-100 text-orange-600' },
    { name: 'Safety Gate', desc: '18 refusal rules', model: 'gemini-3-flash', color: 'bg-green-100 text-green-600' },
                    ].map((agent, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-white/50 border border-white/50 hover:bg-white hover:shadow-md transition-all">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${agent.color}`}>
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-slate-900 font-bold text-sm">{agent.name}</p>
                          <p className="text-slate-500 text-xs">{agent.desc}</p>
                        </div>
                        <span className="text-[10px] font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">{agent.model}</span>
                      </div>
                    ))}
                  </div>

                  <a 
                    href="/docs"
                    className="w-full mt-8 py-4 rounded-xl border border-slate-200 text-sm text-slate-600 font-bold hover:bg-white hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    View Documentation
                    <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'patterns' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Sparkles className="text-purple-600" />
                Extracted Patterns ({pipelineResult?.outputs?.patterns?.length ?? 0})
              </h2>
            </div>

            {!pipelineResult?.outputs?.patterns?.length ? (
              <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-12 text-center">
                <Sparkles size={48} className="text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">No patterns extracted yet.</p>
                <p className="text-sm text-slate-400 mt-2">Run the pipeline to extract reusable content patterns.</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {pipelineResult.outputs.patterns.map((pattern, idx) => (
                  <div key={pattern.id} className="bg-white rounded-2xl p-6 shadow-sm border border-purple-100 hover:shadow-xl transition-all opacity-0 animate-fadeInUp" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mb-2">
                          {pattern.category}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{pattern.name}</h3>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-purple-600">
                          <TrendingUp size={16} />
                          <span className="font-bold">{pattern.bookingwolf_adaptation?.fit_score ?? '-'}/10</span>
                        </div>
                        <span className="text-xs text-slate-500">BW Fit Score</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-4 font-mono text-sm">
                      <p className="text-slate-700">{pattern.template?.formula}</p>
                    </div>

                    {pattern.template?.variables && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {pattern.template.variables.map((v, i) => (
                          <span key={i} className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-600">
                            [{v}]
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-slate-500 text-xs uppercase font-semibold mb-1">Why It Works</p>
                        <p className="text-slate-700">{pattern.mechanics?.why_it_works}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-xs uppercase font-semibold mb-1">Psychological Trigger</p>
                        <p className="text-slate-700">{pattern.mechanics?.psychological_trigger}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Found in {pattern.evidence?.frequency ?? 0} posts</span>
                      <span>{pattern.bookingwolf_adaptation?.suggested_application}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analyses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <BarChart className="text-blue-600" />
                Post Analyses ({pipelineResult?.outputs?.analyses?.length ?? 0})
              </h2>
            </div>

            {!pipelineResult?.outputs?.analyses?.length ? (
              <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-12 text-center">
                <BarChart size={48} className="text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">No analyses available yet.</p>
                <p className="text-sm text-slate-400 mt-2">Run the pipeline to analyze the 48 source posts.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Post ID</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Hook Type</th>
                        <th className="text-center px-4 py-3 font-semibold text-slate-600">Hook Strength</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Primary Emotion</th>
                        <th className="text-center px-4 py-3 font-semibold text-slate-600">Alignment</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Suggested Angle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pipelineResult.outputs.analyses
                        .slice(analysesPage * ANALYSES_PER_PAGE, (analysesPage + 1) * ANALYSES_PER_PAGE)
                        .map((analysis, idx) => (
                        <tr key={analysis.post_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">{analysis.post_id}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                              {analysis.hook_analysis?.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-blue-500 rounded-full" 
                                  style={{ width: `${(analysis.hook_analysis?.strength ?? 0) * 10}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-600">{analysis.hook_analysis?.strength}/10</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-pink-100 text-pink-700 rounded text-xs font-medium">
                              {analysis.emotional_drivers?.primary_emotion}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              (analysis.bookingwolf_relevance?.alignment_score ?? 0) >= 7 
                                ? 'bg-green-100 text-green-700' 
                                : (analysis.bookingwolf_relevance?.alignment_score ?? 0) >= 5 
                                  ? 'bg-yellow-100 text-yellow-700' 
                                  : 'bg-red-100 text-red-700'
                            }`}>
                              {analysis.bookingwolf_relevance?.alignment_score}/10
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600 text-xs max-w-xs truncate">
                            {analysis.bookingwolf_relevance?.suggested_angle}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {(pipelineResult.outputs.analyses?.length ?? 0) > ANALYSES_PER_PAGE && (
                  <div className="px-4 py-3 bg-slate-50 flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      Showing {analysesPage * ANALYSES_PER_PAGE + 1}-{Math.min((analysesPage + 1) * ANALYSES_PER_PAGE, pipelineResult.outputs.analyses.length)} of {pipelineResult.outputs.analyses.length}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setAnalysesPage(p => Math.max(0, p - 1))}
                        disabled={analysesPage === 0}
                        className="px-3 py-1 text-sm bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setAnalysesPage(p => p + 1)}
                        disabled={(analysesPage + 1) * ANALYSES_PER_PAGE >= pipelineResult.outputs.analyses.length}
                        className="px-3 py-1 text-sm bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'review' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Eye className="text-yellow-600" />
                Human Review Queue
              </h2>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                  {pipelineResult?.outputs?.briefs_escalated?.length ?? 0} Escalated
                </span>
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  {pipelineResult?.outputs?.briefs_rejected?.length ?? 0} Rejected
                </span>
              </div>
            </div>

            {(pipelineResult?.outputs?.briefs_escalated?.length ?? 0) === 0 && 
             (pipelineResult?.outputs?.briefs_rejected?.length ?? 0) === 0 ? (
              <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-12 text-center">
                <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">No items pending review!</p>
                <p className="text-sm text-slate-400 mt-2">All briefs have been processed by the Safety Gate.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {pipelineResult?.outputs?.briefs_escalated?.map((brief, idx) => (
                  <ReviewCard 
                    key={brief.id} 
                    brief={brief} 
                    type="escalated" 
                    onAction={handleUpdateBriefStatus}
                    index={idx}
                  />
                ))}
                {pipelineResult?.outputs?.briefs_rejected?.map((brief, idx) => (
                  <ReviewCard 
                    key={brief.id} 
                    brief={brief} 
                    type="rejected" 
                    onAction={handleUpdateBriefStatus}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <footer className="border-t border-slate-200 pt-8 pb-4 mt-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-xs sm:text-sm font-medium">
            <p>Content Wolfy - AI Content Intelligence by BookingWolf Inc.</p>
            <div className="flex items-center gap-6">
              <a href="/policies" className="hover:text-purple-600 transition-colors">Policies</a>
              <a href="https://bookingwolf.com" target="_blank" rel="noopener noreferrer" className="hover:text-purple-600 transition-colors">BookingWolf.com</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function BriefCard({ brief, index }: { brief: PostBrief; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div 
      style={{ animationDelay: `${index * 150}ms` }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-green-100 hover:shadow-xl hover:border-green-200 transition-all opacity-0 animate-fadeInUp"
    >
      <div className="flex justify-between items-start gap-4 mb-3">
        <div className="flex gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            {brief.format}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            {brief.status}
          </span>
        </div>
        <button 
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-slate-500 hover:text-purple-600"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      </div>
      
      <h3 className="text-lg font-bold text-slate-900 mb-2">
        &quot;{brief.creative.hook.text}&quot;
      </h3>
      
      <p className="text-sm text-slate-600 mb-2">
        <span className="font-semibold">Goal:</span> {brief.objective}
      </p>

      {brief.creative.core_message && (
        <p className="text-sm text-slate-500 mb-3">
          <span className="font-semibold">Core Message:</span> {brief.creative.core_message}
        </p>
      )}

      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
          {brief.creative.visual_concept?.description && (
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Visual Concept</p>
              <p className="text-sm text-slate-700">{brief.creative.visual_concept.description}</p>
            </div>
          )}

          {brief.creative.cta && (
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Call to Action</p>
              <p className="text-sm text-slate-700">{brief.creative.cta.text} ({brief.creative.cta.type})</p>
            </div>
          )}

          {brief.originality && (
            <div>
              <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Originality Statement</p>
              <p className="text-sm text-slate-700">{brief.originality.statement}</p>
            </div>
          )}

          {brief.creative.caption_outline?.hashtag_suggestions && (
            <div className="flex flex-wrap gap-1">
              {brief.creative.caption_outline.hashtag_suggestions.slice(0, 5).map((tag, i) => (
                <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 rounded text-xs text-slate-600">
                  <Hash size={10} />
                  {tag.replace('#', '')}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-slate-400 mt-3">ID: {brief.id}</p>
    </div>
  );
}

function ReviewCard({ 
  brief, 
  type, 
  onAction,
  index 
}: { 
  brief: PostBrief; 
  type: 'escalated' | 'rejected';
  onAction: (id: string, status: 'approved' | 'rejected', source: 'escalated' | 'rejected') => void;
  index: number;
}) {
  return (
    <div 
      style={{ animationDelay: `${index * 100}ms` }}
      className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all opacity-0 animate-fadeInUp ${
        type === 'escalated' ? 'border-yellow-200' : 'border-red-200'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          {type === 'escalated' ? (
            <AlertTriangle className="text-yellow-500" size={20} />
          ) : (
            <XCircle className="text-red-500" size={20} />
          )}
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
            type === 'escalated' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
          }`}>
            {type === 'escalated' ? 'Needs Review' : 'Rejected by Safety Gate'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            {brief.format}
          </span>
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-2">
        &quot;{brief.creative.hook.text}&quot;
      </h3>

      <p className="text-sm text-slate-600 mb-4">
        <span className="font-semibold">Objective:</span> {brief.objective}
      </p>

      {brief.review_reason && (
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 mb-4">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">Reason:</span> {brief.review_reason}
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => onAction(brief.id, 'approved', type)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
        >
          <ThumbsUp size={16} />
          Approve
        </button>
        {type === 'escalated' && (
          <button
            onClick={() => onAction(brief.id, 'rejected', type)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
          >
            <ThumbsDown size={16} />
            Reject
          </button>
        )}
      </div>

      <p className="text-xs text-slate-400 mt-4">ID: {brief.id}</p>
    </div>
  );
}
