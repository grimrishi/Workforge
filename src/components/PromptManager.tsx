/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  Heart, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  User, 
  Activity, 
  ChevronRight,
  PlusCircle,
  FileText
} from 'lucide-react';
import { PromptTemplate } from '../types';

interface PromptManagerProps {
  onAddLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
}

export default function PromptManager({ onAddLog }: PromptManagerProps) {
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Custom Prompt Form
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newPrompt, setNewPrompt] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Productivity');
  const [newTags, setNewTags] = useState<string>('');

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchPrompts = async () => {
    try {
      const res = await fetch('/api/prompts');
      const data = await res.json();
      if (data.prompts) {
        setPrompts(data.prompts);
        if (data.prompts.length > 0 && !selectedPromptId) {
          setSelectedPromptId(data.prompts[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  const selectedPrompt = prompts.find(p => p.id === selectedPromptId);

  const handleToggleFavorite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/prompts/${id}/favorite`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setPrompts(prev => prev.map(p => p.id === id ? data.prompt : p));
        onAddLog('info', 'PROMPT_LIBRARY', `Toggled favorite status for prompt: ${id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrompt.trim()) return;

    try {
      const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          prompt: newPrompt,
          category: newCategory,
          tags: newTags.split(',').map(t => t.trim()).filter(t => t.length > 0)
        })
      });

      if (res.ok) {
        const data = await res.json();
        setPrompts(prev => [data.prompt, ...prev]);
        setSelectedPromptId(data.prompt.id);
        setShowAddForm(false);
        setNewTitle('');
        setNewPrompt('');
        setNewTags('');
        onAddLog('info', 'PROMPT_LIBRARY', `Saved new custom prompt template: "${data.prompt.title}"`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePrompt = async (id: string) => {
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPrompts(prev => prev.filter(p => p.id !== id));
        const remaining = prompts.filter(p => p.id !== id);
        setSelectedPromptId(remaining.length > 0 ? remaining[0].id : '');
        onAddLog('info', 'PROMPT_LIBRARY', `Deleted custom prompt: ${id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyPrompt = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleClonePrompt = (parent: PromptTemplate) => {
    setNewTitle(`Clone of ${parent.title}`);
    setNewPrompt(parent.prompt);
    setNewCategory(parent.category);
    setNewTags(parent.tags.join(', '));
    setShowAddForm(true);
    onAddLog('info', 'PROMPT_LIBRARY', `Cloned prompt blueprint: "${parent.title}"`);
  };

  const categories = ['All', 'Productivity', 'Engineering', 'Marketing'];

  // Filtering Logic
  const filteredPrompts = prompts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Prompts list selection sidebar */}
      <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        
        <div className="flex justify-between items-center">
          <span className="font-semibold text-slate-800 text-sm">System & Custom Prompts</span>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-1.5 hover:bg-slate-50 border border-slate-200 hover:text-slate-900 rounded-lg text-slate-500 font-semibold text-xs transition"
          >
            Create Prompt
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates & tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-slate-800 transition"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                selectedCategory === cat 
                  ? 'bg-slate-900 text-white shadow-3xs' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="h-px bg-slate-100"></div>

        {/* Prompt List cards */}
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {filteredPrompts.length === 0 && (
            <p className="text-slate-400 text-xs text-center py-4">No matching templates found.</p>
          )}

          {filteredPrompts.map(p => (
            <div
              key={p.id}
              onClick={() => {
                setSelectedPromptId(p.id);
                setShowAddForm(false);
              }}
              className={`group p-3.5 rounded-lg border cursor-pointer transition flex justify-between items-start ${
                p.id === selectedPromptId && !showAddForm
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs' 
                  : 'border-slate-100 bg-slate-50/40 hover:bg-slate-50/80 text-slate-700 hover:border-slate-200'
              }`}
            >
              <div className="truncate pr-2">
                <p className="font-semibold text-xs truncate">{p.title}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                    p.id === selectedPromptId && !showAddForm ? 'bg-slate-800 text-slate-300' : 'bg-slate-200/60 text-slate-600'
                  }`}>
                    {p.category}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => handleToggleFavorite(p.id, e)}
                  className={`p-1 rounded hover:bg-slate-200/50 transition truncate ${
                    p.id === selectedPromptId && !showAddForm ? 'hover:bg-slate-800 text-white' : 'text-slate-400'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${p.isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Main Focus Detail sheet */}
      <div className="lg:col-span-2 space-y-6">
        
        {showAddForm ? (
          
          /* Form for and Custom Prompts creation */
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <h2 className="font-bold text-slate-800 text-sm">Compose Original AI Prompt Template</h2>
              <p className="text-slate-400 text-xs">Save parameterized system directives. Templates are immediately selectable inside your chat dialogue rails.</p>
            </div>

            <form onSubmit={handleAddPrompt} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-500 mb-1.5">Template Title</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Dynamic Code Auditor"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-800 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-500 mb-1.5">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:border-slate-800 transition"
                  >
                    <option value="Productivity">Productivity</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-500 mb-1.5">Prompt Blueprint Code (Use parameter placeholders like [INPUT])</label>
                <textarea
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="Review the core performance metrics listed below. Extract potential errors: [METRIC_LOG] ..."
                  rows={6}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-800 transition resize-none font-sans"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-slate-500 mb-1.5">Keywords Tags (Comma separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="Auditing, Node Error, Security"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-slate-800 transition"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold shadow-xs"
                >
                  Save Prompt Pattern
                </button>
              </div>
            </form>
          </div>

        ) : selectedPrompt ? (

          /* Read detail and interact */
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-800 font-display">{selectedPrompt.title}</h2>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-full text-slate-500 font-bold uppercase tracking-wider">{selectedPrompt.category}</span>
                </div>
                <p className="text-slate-400 text-xs mt-1">Authorized Author: {selectedPrompt.author}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleClonePrompt(selectedPrompt)}
                  className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-500 hover:text-slate-800 transition flex items-center justify-center gap-1 text-xs font-semibold"
                  title="Clone blueprint"
                >
                  Clone Prompt
                </button>
                {selectedPrompt.isCustom && (
                  <button
                    onClick={() => handleDeletePrompt(selectedPrompt.id)}
                    className="p-2 border border-red-200 hover:bg-red-50 rounded-lg text-red-500 hover:text-red-700 transition"
                    title="Delete custom blueprint"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Main prompt body card */}
            <div className="bg-slate-50/50 border border-slate-200/80 rounded-xl p-5 space-y-3.5 relative">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">System Instructions Markup</span>
              
              <div className="text-sm text-slate-800 leading-relaxed font-mono select-text bg-white p-4 rounded-lg border border-slate-200/50 min-h-[140px] whitespace-pre-wrap">
                {selectedPrompt.prompt}
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="flex gap-1.5 flex-wrap">
                  {selectedPrompt.tags.map(t => (
                    <span key={t} className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded font-mono">#{t}</span>
                  ))}
                </div>

                <button
                  onClick={() => handleCopyPrompt(selectedPrompt.prompt, selectedPrompt.id)}
                  className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  {copiedId === selectedPrompt.id ? (
                    <><Check className="w-3.5 h-3.5 text-emerald-400" /> Copied</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" /> Copy Prompt</>
                  )}
                </button>
              </div>
            </div>

          </div>

        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 shadow-xs">
            Select or compose a prompt pattern from the sidebar to begin audits.
          </div>
        )}

      </div>

    </div>
  );
}
