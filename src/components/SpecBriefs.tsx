/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Database, 
  Server, 
  Workflow, 
  Award, 
  TrendingUp, 
  Terminal, 
  Copy, 
  Check, 
  ShieldAlert 
} from 'lucide-react';
import { 
  awsArchitectureSpec, 
  databaseSchemaSpec, 
  cicdWorkflowSpec, 
  saasMonetizationStrategy 
} from '../data/architectureDocs';

interface SpecBriefsProps {
  onAddLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
}

export default function SpecBriefs({ onAddLog }: SpecBriefsProps) {
  const [activeSpecTab, setActiveSpecTab] = useState<'cloud' | 'db' | 'cicd' | 'saas'>('cloud');
  const [copied, setCopied] = useState<boolean>(false);

  const getActiveText = () => {
    switch(activeSpecTab) {
      case 'cloud': return awsArchitectureSpec;
      case 'db': return databaseSchemaSpec;
      case 'cicd': return cicdWorkflowSpec;
      case 'saas': return saasMonetizationStrategy;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveText());
    setCopied(true);
    onAddLog('info', 'SPEC_CONTROLLER', `Copied blueprint specifications tab: ${activeSpecTab}`);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      
      {/* Informative Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-white relative overflow-hidden shadow-xs">
        <h2 className="text-sm font-bold font-display uppercase tracking-widest text-[#cbd5e1] mb-1">Senior Architect Blueprints Portal</h2>
        <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
          Access structural database designs, AWS route mapping schemas, GitHub production actions yaml, and SaaS cost calculators. Click standard blocks to duplicate.
        </p>
      </div>

      {/* Tabs Selector Rails */}
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 flex flex-col gap-1 flex-shrink-0">
          {[
            { id: 'cloud', title: 'AWS Cloud Blueprint', icon: Server, desc: 'Application balancer mappings' },
            { id: 'db', title: 'PostgreSQL Table Schema', icon: Database, desc: 'Indexes & constraints' },
            { id: 'cicd', title: 'GitHub Actions CI/CD', icon: Terminal, desc: 'Automation yaml config' },
            { id: 'saas', title: 'SaaS Monetization Blueprint', icon: TrendingUp, desc: 'Tokens pricing models' }
          ].map(tab => {
            const IconComp = tab.icon;
            const isSelected = activeSpecTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSpecTab(tab.id as any);
                  setCopied(false);
                }}
                className={`flex items-start gap-3 p-3.5 rounded-lg text-left transition ${
                  isSelected 
                    ? 'bg-slate-900 text-white shadow-3xs' 
                    : 'bg-white hover:bg-slate-50 border border-slate-100 text-slate-600'
                }`}
              >
                <IconComp className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                <div>
                  <p className="font-semibold text-xs">{tab.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{tab.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Document Content Screen */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm capitalize">
              {activeSpecTab === 'cloud' && 'Amazon Web Services Topology'}
              {activeSpecTab === 'db' && 'Entity Relationship Schema'}
              {activeSpecTab === 'cicd' && 'GitHub Actions workflow.yaml'}
              {activeSpecTab === 'saas' && 'SaaS Monetization & Gross Margin Calculations'}
            </h3>

            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5 text-xs font-semibold"
            >
              {copied ? (
                <><Check className="w-3.5 h-3.5 text-emerald-600 animate-pulse" /> Copied!</>
              ) : (
                <><Copy className="w-3.5 h-3.5" /> Copy Code</>
              )}
            </button>
          </div>

          <div className="overflow-x-auto select-text max-h-[calc(100vh-320px)] overflow-y-auto">
            <div className="prose prose-sm font-sans block max-w-none text-slate-800 leading-relaxed">
              {/* Parse and render specifications styled and indented */}
              {activeSpecTab === 'cloud' && (
                <pre className="font-mono text-xs bg-slate-950 text-slate-300 p-5 rounded-xl border border-slate-900 leading-relaxed">
                  {awsArchitectureSpec}
                </pre>
              )}
              {activeSpecTab === 'db' && (
                <pre className="font-mono text-xs bg-slate-950 text-slate-300 p-5 rounded-xl border border-slate-900 leading-relaxed">
                  {databaseSchemaSpec}
                </pre>
              )}
              {activeSpecTab === 'cicd' && (
                <pre className="font-mono text-xs bg-slate-950 text-slate-300 p-5 rounded-xl border border-slate-900 leading-relaxed">
                  {cicdWorkflowSpec}
                </pre>
              )}
              {activeSpecTab === 'saas' && (
                <div className="font-sans whitespace-pre-wrap text-sm leading-relaxed text-slate-700 bg-slate-50/50 p-6 rounded-xl border border-slate-100 p_markdown font-medium">
                  {saasMonetizationStrategy}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
