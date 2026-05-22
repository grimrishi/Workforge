/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Sparkles, 
  Layers, 
  Shield, 
  Activity, 
  Zap, 
  Check, 
  ArrowRight, 
  Users, 
  Terminal, 
  ArrowUpRight 
} from 'lucide-react';

interface LandingPageProps {
  onEnterPortal: () => void;
  onSelectTier: (tier: 'free' | 'pro' | 'enterprise') => void;
}

export default function LandingPage({ onEnterPortal, onSelectTier }: LandingPageProps) {
  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen font-sans selection:bg-slate-800 selection:text-white">
      {/* Dynamic Background Mesh */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-radial from-slate-900 via-slate-950 to-transparent blur-3xl"></div>
        <div className="absolute top-[20%] -right-[20%] w-[70%] h-[70%] rounded-full bg-radial from-slate-900 via-transparent to-transparent blur-3xl"></div>
      </div>

      {/* Landing Header Navigation */}
      <header className="relative z-10 border-b border-slate-900/60 backdrop-blur-2xl bg-slate-950/70">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white text-slate-900 flex items-center justify-center font-bold text-xl font-display">
              W
            </div>
            <span className="text-xl font-semibold tracking-tight font-display text-white">
              WorkForge <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-normal">SaaS</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#pipelines" className="hover:text-white transition">AI Assembly</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
            <a href="#faqs" className="hover:text-white transition">Specs</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={onEnterPortal}
              className="px-4 py-2 border border-slate-800 rounded-lg text-sm text-slate-300 hover:text-white hover:border-slate-700 transition"
            >
              Sign In
            </button>
            <button 
              onClick={onEnterPortal}
              className="px-5 py-2.5 bg-white text-slate-950 hover:bg-slate-100 rounded-lg text-sm font-medium transition shadow-xl font-display flex items-center gap-1.5"
            >
              Enter Portal <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-slate-300 text-xs font-semibold mb-8 hover:border-slate-700 transition">
          <Sparkles className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500/10" />
          <span>Next Generation LLM Orchestration Platform</span>
          <ArrowUpRight className="w-3 h-3 text-slate-500" />
        </div>

        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.1] font-display text-slate-100 max-w-4xl mx-auto mb-8">
          Automate complex work with <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-300 to-slate-500">Chained AI Workflows</span>
        </h1>

        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
          Synthesize multi-step AI agents, deploy secure prompts, parses complex system logs, and inspect enterprise analytics. Built with Google Gemini 3.5.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button 
            onClick={onEnterPortal}
            className="w-full sm:w-auto px-8 py-4 bg-white text-slate-950 hover:bg-slate-100 rounded-xl font-semibold text-base transition duration-150 shadow-2xl font-display flex items-center justify-center gap-2 group"
          >
            Launch Active Workspace 
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
          <a
            href="#pricing"
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl text-slate-300 font-semibold transition text-base block text-center"
          >
            View Pricing Plans
          </a>
        </div>

        {/* Visual Terminal/Dashboard Preview */}
        <div className="mt-16 border border-slate-900 bg-slate-950 rounded-xl overflow-hidden p-3 shadow-3xl max-w-4xl mx-auto">
          <div className="h-8 flex items-center justify-between px-3 mb-3 border-b border-slate-900">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-800"></span>
              <span className="w-3 h-3 rounded-full bg-slate-800"></span>
              <span className="w-3 h-3 rounded-full bg-slate-800"></span>
            </div>
            <span className="text-slate-500 font-mono text-xs">workforge --platform-live</span>
            <div className="w-4"></div>
          </div>
          <div className="bg-slate-950/80 p-5 rounded-lg text-left font-mono text-sm leading-relaxed text-slate-300 overflow-x-auto min-h-[160px]">
            <p className="text-slate-500">// Fetching live configurations ...</p>
            <p className="text-green-400">✔ AWS Cloud Run cluster healthy on port 3000</p>
            <p className="text-green-400">✔ API Gateway auth initialized with role-based JWT maps</p>
            <p className="text-white mt-1">$ workforge workflow deploy --recipe sentiment-analyzer</p>
            <p className="text-slate-400">▶ Step 1: Sentiment Classifier Engine ... [COMPLETED in 482ms]</p>
            <p className="text-slate-400">▶ Step 2: Digest generator ... [COMPLETED in 610ms]</p>
            <p className="text-emerald-400">✔ Output compiled as structured executive briefing table successfully.</p>
          </div>
        </div>
      </section>

      {/* Features bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-900/40 relative z-10">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="text-3xl font-semibold tracking-tight font-display mb-4">
            Engineered for high performance
          </h2>
          <p className="text-slate-400">
            Automate standard procedures using chained LLM capabilities securely and monitoring execution live.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-xl p-8 hover:border-slate-800/80 transition duration-200">
            <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 font-display text-white">Chained AI Workflows</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Connect outputs from one instruction to another dynamically. Perfect for diagnostic summaries, product documentation, and report generation.
            </p>
          </div>
          {/* Card 2 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-xl p-8 hover:border-slate-800/80 transition duration-200">
            <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <Terminal className="w-6 h-6 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold mb-2 font-display text-white">Enterprise Prompt Libraries</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Equip your engineering and business divisions with safe system prompt categories. Favorite, search, clone, and manage custom libraries.
            </p>
          </div>
          {/* Card 3 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-xl p-8 hover:border-slate-800/80 transition duration-200">
            <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-6">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 font-display text-white">Telemetry & Auditor logs</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Simulate actual server metrics tracking: CPU, RAM, connection request counts, cost models, latency profiles, and compliance audits instantly.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-900/40 relative z-10">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="text-3xl font-semibold tracking-tight font-display mb-4">
            Simple, consumption-based pricing
          </h2>
          <p className="text-slate-400">
            Upgrade subscription tiers inside the active app panel to automatically scale quotas and metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="bg-slate-950 border border-slate-900/80 rounded-2xl p-8 flex flex-col justify-between relative">
            <div>
              <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase">Free Tier</span>
              <div className="my-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold font-display text-white">$0</span>
                <span className="text-slate-500 text-sm">/ month</span>
              </div>
              <p className="text-slate-400 text-xs mb-6">Excellent testing portal to evaluate general tasks.</p>
              <div className="h-px bg-slate-900 mb-6"></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>50,000 Monthly Tokens</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>Standard Chat Workspace</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-500 text-sm line-through">
                  <span>Custom AI Chained Pipelines</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-500 text-sm line-through">
                  <span>PDF Document Parsers</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => {
                onSelectTier('free');
                onEnterPortal();
              }}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition"
            >
              Get Started Free
            </button>
          </div>

          {/* Pro Tier (Featured) */}
          <div className="bg-slate-900/60 border-2 border-white rounded-2xl p-8 flex flex-col justify-between relative shadow-2xl">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-slate-950 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
              POPULAR CHOICES
            </div>
            <div>
              <span className="text-white text-xs font-semibold tracking-wider uppercase">Pro Tier</span>
              <div className="my-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold font-display text-white">$39</span>
                <span className="text-slate-500 text-sm">/ month</span>
              </div>
              <p className="text-slate-300 text-xs mb-6">Perfect for startups and individual automated builders.</p>
              <div className="h-px bg-slate-800 mb-6"></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-2.5 text-slate-200 text-sm">
                  <Check className="w-4 h-4 text-slate-100 flex-shrink-0" />
                  <span className="font-medium text-white">2,000,000 Monthly Tokens</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-200 text-sm">
                  <Check className="w-4 h-4 text-slate-100 flex-shrink-0" />
                  <span>Interactive Chained Orchestration</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-200 text-sm">
                  <Check className="w-4 h-4 text-slate-100 flex-shrink-0" />
                  <span>Document and Paste Upload Parser</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-200 text-sm">
                  <Check className="w-4 h-4 text-slate-100 flex-shrink-0" />
                  <span>Prompt Libraries Favorites & Clones</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => {
                onSelectTier('pro');
                onEnterPortal();
              }}
              className="w-full py-3 bg-white text-slate-950 hover:bg-slate-100 rounded-lg text-sm font-semibold transition shadow-md"
            >
              Upgrade to Pro Account
            </button>
          </div>

          {/* Enterprise */}
          <div className="bg-slate-950 border border-slate-900/80 rounded-2xl p-8 flex flex-col justify-between relative">
            <div>
              <span className="text-slate-400 text-xs font-semibold tracking-wider uppercase">Enterprise</span>
              <div className="my-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold font-display text-white">$189</span>
                <span className="text-slate-500 text-sm">/ month</span>
              </div>
              <p className="text-slate-400 text-xs mb-6">Best fits scalable corporations needing high SLAs and audit trails.</p>
              <div className="h-px bg-slate-900 mb-6"></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span className="font-semibold text-white">Unmetered / Direct API (BYOK)</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>Custom System Prompts & Shared team orgs</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>Full Admin auditing logs & AWS Spec deployment</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-300 text-sm">
                  <Check className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>99.99% Cloud Service-Level Agreement SLA</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => {
                onSelectTier('enterprise');
                onEnterPortal();
              }}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition"
            >
              Sign Up Enterprise
            </button>
          </div>
        </div>
      </section>

      {/* Landing Footer */}
      <footer className="border-t border-slate-950 bg-slate-950/40 relative z-10 py-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-slate-300 text-sm font-semibold tracking-tight">WorkForge Enterprise Workspace</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-slate-400">Security Parameters</a>
            <a href="#pricing" className="hover:text-slate-400">AWS Infrastructure Specs</a>
            <span>© 2026 WorkForge AI Inc. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
