/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  FileText, 
  Check, 
  Trash2, 
  Award, 
  Upload, 
  AlertCircle,
  Database,
  RefreshCw,
  Plus,
  Loader2
} from 'lucide-react';
import { User, SystemLog } from '../types';

interface AdminPanelProps {
  user: User | null;
  onUpdateTier: (tier: 'free' | 'pro' | 'enterprise') => void;
  logsList: SystemLog[];
  onTriggerLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
  onClearLogs?: () => void;
}

export default function AdminPanel({ user, onUpdateTier, logsList, onTriggerLog, onClearLogs }: AdminPanelProps) {
  const [selectedTier, setSelectedTier] = useState<'free' | 'pro' | 'enterprise'>(user?.tier || 'free');
  
  // Custom Raw text document analyzer variables
  const [fileName, setFileName] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [analyzingFile, setAnalyzingFile] = useState<boolean>(false);
  const [fileAnalysisResult, setFileAnalysisResult] = useState<string>('');
  const [fileError, setFileError] = useState<string | null>(null);

  // Teams mock state
  const [teamMembers, setTeamMembers] = useState([
    { name: 'Rishi Grim', email: 'grimrishi@gmail.com', role: 'Team Owner', status: 'Active' },
    { name: 'Sarah Chen', email: 'team@workforge.ai', role: 'UX Designer', status: 'Active' }
  ]);
  const [inviteName, setInviteName] = useState<string>('');
  const [inviteEmail, setInviteEmail] = useState<string>('');

  const handleUpdateTierSubmit = (tier: 'free' | 'pro' | 'enterprise') => {
    onUpdateTier(tier);
    setSelectedTier(tier);
  };

  const handleFileAnalysisSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileContent.trim()) return;

    setAnalyzingFile(true);
    setFileError(null);
    setFileAnalysisResult('');

    onTriggerLog('info', 'FILE_ANALYSIS_SERVICE', `Submitting file "${fileName || 'manual_paste.txt'}" for parsing analysis`);

    try {
      const res = await fetch('/api/file/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: fileName || 'manual_paste.txt',
          fileContent: fileContent
        })
      });

      if (!res.ok) throw new Error('API connection timed out processing document.');

      const data = await res.json();
      if (data.summaryText) {
        setFileAnalysisResult(data.summaryText);
        onTriggerLog('info', 'FILE_ANALYSIS_SERVICE', 'Parsing summary complete.');
      }
    } catch (err: any) {
      setFileError(err.message || 'Analysis error');
      onTriggerLog('error', 'FILE_ANALYSIS_SERVICE', 'Parsing analysis failed');
    } finally {
      setAnalyzingFile(false);
    }
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;

    setTeamMembers(prev => [...prev, {
      name: inviteName,
      email: inviteEmail,
      role: 'Contributor',
      status: 'Active'
    }]);

    onTriggerLog('info', 'COLLABORATION_SERVICE', `Associated user ${inviteEmail} with organization workspace.`);
    setInviteName('');
    setInviteEmail('');
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Grid Layout: Billing Simulator & Team Orchestrator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Billing Plan Package Multi-Select Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Subscription & Billing Tier Sandbox</h3>
            <p className="text-slate-400 text-xs text-slate-500">Update system quotas in-real-time. Modifications register inside telemetry outputs immediately.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'free', title: 'Free Tier', price: '$0/mo', desc: '50K tokens limit' },
              { id: 'pro', title: 'Pro Tier', price: '$39/mo', desc: '2M tokens quota' },
              { id: 'enterprise', title: 'Enterprise', price: '$189/mo', desc: 'Unlimited BYOK quota' }
            ].map(tierOption => {
              const isActive = user?.tier === tierOption.id;

              return (
                <div
                  key={tierOption.id}
                  onClick={() => handleUpdateTierSubmit(tierOption.id as any)}
                  className={`border rounded-lg p-3 cursor-pointer text-center transition ${
                    isActive 
                      ? 'border-slate-900 bg-slate-950 text-white shadow-3xs' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:border-slate-200'
                  }`}
                >
                  <p className="font-bold text-xs">{tierOption.title}</p>
                  <p className="text-[11px] font-semibold mt-1 text-emerald-500">{tierOption.price}</p>
                  <p className="text-[9px] text-slate-400 mt-2">{tierOption.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-50 rounded-lg p-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Current active tier:</span>
            <span className="text-xs font-bold text-slate-800 uppercase font-mono bg-white px-2.5 py-1 rounded border border-slate-200">
              {user?.tier || 'free'}
            </span>
          </div>
        </div>

        {/* Team Collaboration Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Organization Workspace Seats</h3>
            <p className="text-slate-400 text-xs text-slate-500">Associate team engineers with shared prompt parameters.</p>
          </div>

          {/* New Member Invite Form */}
          <form onSubmit={handleAddMember} className="flex gap-2 text-xs">
            <input
              type="text"
              placeholder="Name"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium outline-none"
              required
            />
            <input
              type="email"
              placeholder="Email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium outline-none"
              required
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded-lg font-bold flex items-center gap-1 flex-shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Seat
            </button>
          </form>

          {/* Members Table */}
          <div className="space-y-1.5 max-h-[148px] overflow-y-auto">
            {teamMembers.map((m, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200/50 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">{m.name}</span>
                  <span className="text-slate-400 font-mono text-[10px] ml-1.5">({m.email})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-medium">{m.role}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Raw Document Analyzer file drop zone */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">Smart Document Analysis Segment</h3>
          <p className="text-slate-400 text-xs text-slate-500">
            Paste raw server code logs, audit records, or CSV tables below. Our Gemini API will review metrics and summarize anomalies instantly.
          </p>
        </div>

        <form onSubmit={handleFileAnalysisSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Simulated File Name</label>
              <input
                type="text"
                placeholder="e.g. system_audit_trace.txt"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-500 mb-1">File Body Text (Drag / Paste raw logs context)</label>
            <textarea
              placeholder="Paste raw log lines or configuration code files here to analyze..."
              rows={5}
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white font-mono"
              required
            ></textarea>
          </div>

          {fileError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start gap-2 max-w-2xl">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <span>{fileError}</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={analyzingFile || !fileContent.trim()}
              className="px-5 py-2.5 bg-slate-900 border border-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-300 text-white rounded-lg font-semibold transition flex items-center justify-center gap-1.5"
            >
              {analyzingFile ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Analyzing Logs...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" /> Analyze Document
                </>
              )}
            </button>
          </div>
        </form>

        {/* Display Analysis summarization */}
        {fileAnalysisResult && (
          <div className="border border-emerald-100 bg-emerald-50/20 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
              <Database className="w-4 h-4 text-emerald-600" />
              <span>AI Core Analysis Diagnostics Resolved</span>
            </div>
            <div className="text-xs text-slate-700 leading-relaxed font-sans select-text whitespace-pre-wrap">
              {fileAnalysisResult}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
