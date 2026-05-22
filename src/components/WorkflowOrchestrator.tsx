/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Play, 
  Check, 
  ArrowRight, 
  AlertCircle, 
  Loader2, 
  Layers, 
  Download, 
  Clock, 
  ChevronRight,
  Database
} from 'lucide-react';
import { Workflow, WorkflowStep } from '../types';

interface WorkflowOrchestratorProps {
  onAddLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
}

export default function WorkflowOrchestrator({ onAddLog }: WorkflowOrchestratorProps) {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [activeWorkflowId, setActiveWorkflowId] = useState<string>('');
  const [targetPrompt, setTargetPrompt] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  
  const [synthesizing, setSynthesizing] = useState<boolean>(false);
  const [runningStepId, setRunningStepId] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Fetch Workflows
  const fetchWorkflows = async () => {
    try {
      const res = await fetch('/api/workflows');
      const data = await res.json();
      if (data.workflows) {
        setWorkflows(data.workflows);
        if (data.workflows.length > 0 && !activeWorkflowId) {
          setActiveWorkflowId(data.workflows[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const activeWorkflow = workflows.find(w => w.id === activeWorkflowId);

  const handleSynthesizeWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPrompt.trim() || synthesizing) return;

    setSynthesizing(true);
    setErrorStatus(null);
    onAddLog('info', 'WORKFLOW_ENGINE', `Initiated custom synthesis request on prompt: "${targetPrompt}"`);

    try {
      const res = await fetch('/api/workflow/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: targetPrompt })
      });

      if (!res.ok) throw new Error('Failed to generate automated steps.');

      const data = await res.json();
      if (data.workflow) {
        setWorkflows(prev => [data.workflow, ...prev]);
        setActiveWorkflowId(data.workflow.id);
        onAddLog('info', 'WORKFLOW_ENGINE', `Synthesized custom pipeline: "${data.workflow.title}"`);
        setTargetPrompt('');
      }
    } catch (err: any) {
      setErrorStatus(err.message || 'Workflow synthesis network timeout.');
      onAddLog('error', 'WORKFLOW_ENGINE', 'Synthesis request failed');
    } finally {
      setSynthesizing(false);
    }
  };

  const handleRunStep = async (stepId: string) => {
    if (!activeWorkflowId || runningStepId) return;

    setErrorStatus(null);
    setRunningStepId(stepId);
    onAddLog('info', 'WORKFLOW_ENGINE', `Triggered step execution for node: ${stepId}`);

    try {
      const res = await fetch('/api/workflows/run-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          workflowId: activeWorkflowId, 
          stepId,
          inputText: inputText.trim() || undefined
        })
      });

      if (!res.ok) throw new Error('API connection interrupted during node processing.');

      const data = await res.json();
      if (data.workflow) {
        // Sync full workflow state back
        setWorkflows(prev => prev.map(w => w.id === activeWorkflowId ? data.workflow : w));
        onAddLog('info', 'WORKFLOW_ENGINE', `Step executed in ${data.step.duration}ms.`);
      }
    } catch (err: any) {
      setErrorStatus(err.message || 'Execution error');
      onAddLog('error', 'WORKFLOW_ENGINE', `Node exception on step: ${stepId}`);
      
      // Reset statuses
      setWorkflows(prev => prev.map(w => {
        if (w.id === activeWorkflowId) {
          return {
            ...w,
            status: 'failed',
            steps: w.steps.map(s => s.id === stepId ? { ...s, status: 'failed' } : s)
          };
        }
        return w;
      }));
    } finally {
      setRunningStepId(null);
    }
  };

  const handleDownloadOutput = (wf: Workflow) => {
    const fullText = `==============================\nWORKFORGE WORKFLOW EXECUTIVE PORT\nTitle: ${wf.title}\nDescription: ${wf.description}\nTime: ${new Date().toISOString()}\n==============================\n\n` +
      wf.steps.map((s, idx) => `[STEP ${idx + 1}] - ${s.name}\nPrompt Template: ${s.prompt}\n\n[OUTPUTRESULT]\n${s.output || '(unexecuted)'}\n-----------------------\n`).join('\n');
    
    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${wf.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_summary_report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onAddLog('info', 'FILE_GATEWAY', `Downloaded automated executive log: ${wf.title}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Introduction Card */}
      <div className="bg-slate-900 text-white rounded-xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute right-6 top-6 opacity-10">
          <Layers className="w-24 h-24" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-800 rounded-full text-[10px] text-yellow-400 font-semibold mb-3">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            AI Pipeline Synthesizer
          </div>
          <h2 className="text-xl font-bold font-display mb-1.5">Automated Workflow Assembler</h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Specify a sequence of automation instructions. Our orchestrator uses Gemini to generate a structured 3-stage chain. Later execution routes the inputs and outputs step-by-step, feeding results from preceding tasks directly into downstream prompts for rich, self-directed data operations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Creation/Synthesis Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-semibold text-slate-800 text-sm mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-slate-500" />
              Synthesize New Blueprint
            </h3>

            <form onSubmit={handleSynthesizeWorkflow} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Pipeline Goal Description</label>
                <textarea
                  value={targetPrompt}
                  onChange={(e) => setTargetPrompt(e.target.value)}
                  placeholder="e.g. Ingest audit logs, classify system warnings, and draft code configurations for Rishi..."
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800/10 transition resize-none"
                  disabled={synthesizing}
                />
              </div>

              <button
                type="submit"
                disabled={!targetPrompt.trim() || synthesizing}
                className="w-full font-display py-2.5 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2"
              >
                {synthesizing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Planning Steps...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    <span>Synthesize Pipeline</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-semibold text-slate-800 text-xs mb-3 text-slate-400 uppercase tracking-widest">Active Blueprints</h3>
            <div className="space-y-2">
              {workflows.length === 0 && (
                <p className="text-slate-400 text-xs">No active pipelines synthesized.</p>
              )}
              {workflows.map(wf => (
                <div
                  key={wf.id}
                  onClick={() => setActiveWorkflowId(wf.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    wf.id === activeWorkflowId 
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                      : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <p className="font-semibold text-xs truncate">{wf.title}</p>
                  <p className={`text-[10px] mt-1 ${wf.id === activeWorkflowId ? 'text-slate-400' : 'text-slate-400'}`}>
                    Status: <span className="uppercase font-semibold">{wf.status}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pipeline Execution Board */}
        <div className="lg:col-span-2 space-y-6">
          {errorStatus && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
              <div>
                <p className="font-bold">Execution Error</p>
                <p>{errorStatus}</p>
              </div>
            </div>
          )}

          {activeWorkflow ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
              
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-800 font-display">{activeWorkflow.title}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold tracking-wider ${
                      activeWorkflow.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                      activeWorkflow.status === 'running' ? 'bg-amber-100 text-amber-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {activeWorkflow.status}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed max-w-xl">{activeWorkflow.description}</p>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleDownloadOutput(activeWorkflow)}
                    className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-500 hover:text-slate-800 transition flex items-center justify-center gap-1.5 text-xs"
                    title="Export logs"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Report
                  </button>
                </div>
              </div>

              {/* Step 1 Input Box */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">Initial Input Data (Step 1 Payload)</label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Provide some raw context, user inquiries, log diagnostics, or text blocks here..."
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:border-slate-800 transition text-slate-700 resize-none"
                  disabled={activeWorkflow.status === 'running'}
                />
              </div>

              {/* Chained Pipeline Nodes */}
              <div className="space-y-4">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Pipeline Nodes Chain</span>
                
                {activeWorkflow.steps.map((st, idx) => {
                  const isPreviousCompleted = idx === 0 || activeWorkflow.steps[idx - 1].status === 'completed';
                  const isStepIdle = st.status === 'idle';
                  const isRunning = runningStepId === st.id;

                  return (
                    <div 
                      key={st.id} 
                      className={`border rounded-xl transition overflow-hidden bg-white ${
                        st.status === 'completed' ? 'border-emerald-200 shadow-3xs' :
                        st.status === 'running' ? 'border-amber-200' :
                        'border-slate-200/80'
                      }`}
                    >
                      <div className="px-5 py-3.5 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{st.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              Type: <span className="uppercase text-slate-500 font-bold">{st.type}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {st.duration && (
                            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {st.duration}ms
                            </span>
                          )}

                          <button
                            onClick={() => handleRunStep(st.id)}
                            disabled={!isPreviousCompleted || isRunning || st.status === 'completed' || activeWorkflow.status === 'running'}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition md:px-4 ${
                              st.status === 'completed' 
                                ? 'bg-emerald-100 text-emerald-800 font-bold cursor-default' 
                                : isRunning 
                                ? 'bg-amber-100 text-amber-800 font-bold' 
                                : isPreviousCompleted 
                                ? 'bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white text-xs cursor-pointer' 
                                : 'bg-slate-100 border border-slate-100 text-slate-400 cursor-not-allowed text-xs'
                            }`}
                          >
                            {st.status === 'completed' ? (
                              <><Check className="w-3.5 h-3.5" /> Output Captured</>
                            ) : isRunning ? (
                              <><Loader2 className="w-3 h-3 animate-spin" /> Processing AI...</>
                            ) : (
                              <><Play className="w-3.5 h-3.5" /> Trigger Node</>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Display prompt instructions inside node */}
                      <div className="p-4 bg-white space-y-3">
                        <div className="text-xs text-slate-500 leading-relaxed font-mono bg-slate-50 px-3 py-2 rounded border border-slate-200/50">
                          <span className="font-bold text-slate-700">Directive Prompt:</span> {st.prompt}
                        </div>

                        {st.output && (
                          <div className="border border-emerald-100 bg-emerald-50/20 p-4 rounded-lg space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <Database className="w-3.5 h-3.5" />
                              <span>Resolutions Payload Captured</span>
                            </div>
                            <div className="text-xs text-slate-700 leading-relaxed overflow-x-auto whitespace-pre-wrap select-text font-sans">
                              {st.output}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 shadow-xs">
              Select or generate an automated workflow pipeline from the left list.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
