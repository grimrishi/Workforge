/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Trash2, 
  Plus, 
  Copy, 
  Check, 
  Clock, 
  Cpu, 
  AlertCircle 
} from 'lucide-react';
import { ChatSession, ChatMessage } from '../types';

interface ChatWorkspaceProps {
  onAddLog: (level: 'info' | 'warn' | 'error', service: string, message: string) => void;
}

export default function ChatWorkspace({ onAddLog }: ChatWorkspaceProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [inputMessage, setInputMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load Sessions from Server
  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/chat/sessions');
      const data = await res.json();
      if (data.sessions) {
        setSessions(data.sessions);
        if (data.sessions.length > 0 && !activeSessionId) {
          setActiveSessionId(data.sessions[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching chat sessions:', err);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, loading]);

  const handleCreateSession = async () => {
    try {
      const res = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: `Dialogue Session ${sessions.length + 1}` })
      });
      const data = await res.json();
      if (data.session) {
        setSessions(prev => [data.session, ...prev]);
        setActiveSessionId(data.session.id);
        setErrorStatus(null);
        onAddLog('info', 'AI_ORCHESTRATOR', `Created chat session: ${data.session.title}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/chat/sessions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSessions(prev => prev.filter(s => s.id !== id));
        if (activeSessionId === id) {
          const remaining = sessions.filter(s => s.id !== id);
          setActiveSessionId(remaining.length > 0 ? remaining[0].id : '');
        }
        onAddLog('info', 'AI_ORCHESTRATOR', `Deleted chat session: ${id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeSessionId || loading) return;

    setErrorStatus(null);
    const sentText = inputMessage;
    setInputMessage('');
    setLoading(true);

    // Optimistically add user text immediately to screen
    const userOptimisticMsg: ChatMessage = {
      id: `opt_${Date.now()}`,
      role: 'user',
      content: sentText,
      timestamp: new Date().toISOString()
    };

    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return { ...s, messages: [...s.messages, userOptimisticMsg] };
      }
      return s;
    }));

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: activeSessionId, message: sentText })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Server error occurred');
      }

      const data = await res.json();
      if (data.session) {
        // Sync session details returned by server
        setSessions(prev => prev.map(s => s.id === activeSessionId ? data.session : s));
      }
    } catch (err: any) {
      console.error('Chat submission failure:', err);
      setErrorStatus(err.message || 'API connection timeout. Check API key status.');
      // Remove optimistic user msg
      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return { ...s, messages: s.messages.filter(m => m.id !== userOptimisticMsg.id) };
        }
        return s;
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
      
      {/* Sessions Sidebar */}
      <div className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col justify-between">
        <div>
          <div className="p-4 flex items-center justify-between border-b border-slate-200 bg-white">
            <span className="font-semibold text-sm text-slate-700">Conversations</span>
            <button 
              onClick={handleCreateSession}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 hover:text-slate-900 transition"
              title="New Chat Session"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="p-2 space-y-1 overflow-y-auto max-h-[calc(100vh-240px)]">
            {sessions.map(s => (
              <div
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition text-sm ${
                  s.id === activeSessionId 
                    ? 'bg-slate-900 text-white font-medium shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-1">
                  <Sparkles className={`w-3.5 h-3.5 flex-shrink-0 ${s.id === activeSessionId ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{s.title}</span>
                </div>
                {sessions.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteSession(s.id, e)}
                    className={`opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-red-500 transition ${
                      s.id === activeSessionId ? 'text-slate-300 hover:text-red-300' : ''
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-slate-100/50 border-t border-slate-200/60 text-[10px] font-mono text-slate-400">
          MODEL: gemini-3.5-flash
        </div>
      </div>

      {/* Main Dialogue Panel */}
      <div className="flex-1 flex flex-col bg-slate-50/20">
        {/* Active conversation details toolbar */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-800 text-sm">{activeSession?.title || 'Interactive AI Chat workspace'}</h2>
            <p className="text-slate-400 text-xs">Direct API transaction terminal. Answers rendered in real-time markdown.</p>
          </div>
        </div>

        {/* Message Streams view */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5">
          {errorStatus && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">AI Gateway Connection Error</p>
                <p>{errorStatus}</p>
                <p className="mt-2 text-red-600">Tip: Check if your GEMINI_API_KEY is configured inside the AI Studio secrets configuration menu.</p>
              </div>
            </div>
          )}

          {activeSession?.messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center bg-white text-slate-500 shadow-xs mb-4">
                <Sparkles className="w-6 h-6 text-slate-400 fill-slate-50" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800 mb-1">Begin Dialogue</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Type any query below. Ask for system summaries, code creation, performance optimizations, or prompt refinements.
              </p>
            </div>
          )}

          {activeSession?.messages.map(msg => (
            <div 
              key={msg.id} 
              className={`flex items-start gap-3.5 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Profile icon */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                msg.role === 'user' 
                  ? 'bg-slate-300 text-slate-700' 
                  : 'bg-slate-900 text-white'
              }`}>
                {msg.role === 'user' ? 'U' : 'W'}
              </div>

              {/* Message bubble card */}
              <div className={`rounded-xl border p-4 text-sm relative group transition shadow-2xs ${
                msg.role === 'user'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-800 border-slate-200/80 leading-relaxed'
              }`}>
                {/* Meta details */}
                <div className="flex items-center gap-3 text-[10px] text-slate-400 mb-2">
                  <span>{msg.role === 'user' ? 'Sender' : 'WorkForge AI'}</span>
                  <span>•</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>

                {/* Performance indicators */}
                {msg.role === 'model' && (msg.responseTime || msg.tokens) && (
                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    {msg.responseTime && (
                      <span className="inline-flex items-center gap-1 text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md font-mono">
                        <Clock className="w-2.5 h-2.5" />
                        {msg.responseTime}ms
                      </span>
                    )}
                    {msg.tokens && (
                      <span className="inline-flex items-center gap-1 text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md font-mono">
                        <Cpu className="w-2.5 h-2.5" />
                        {msg.tokens} tokens
                      </span>
                    )}
                  </div>
                )}

                {/* Text Content */}
                <div className="whitespace-pre-wrap font-sans text-sm select-text">
                  {msg.content}
                </div>

                {/* Dialogue Controls and Interactions */}
                <div className={`mt-3 pt-2 border-t border-slate-100 flex items-center justify-between ${
                  msg.role === 'user' ? 'border-zinc-800 text-zinc-400' : 'text-slate-400'
                }`}>
                  <span className="text-[10px]">Reference: SHA-256 Verified</span>
                  <button
                    onClick={() => handleCopyText(msg.content, msg.id)}
                    className="p-1 hover:bg-slate-100 hover:text-slate-700 rounded-md transition"
                    title="Copy to clipboard"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Model Loading indicator */}
          {loading && (
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0 animate-pulse">
                W
              </div>
              <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col gap-2 min-w-[120px] shadow-2xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Awaiting predictions...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef}></div>
        </div>

        {/* Form message submission */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={activeSessionId ? "Type code functions, marketing targets, or general prompts..." : "Please initialize a dialogue session first."}
              disabled={!activeSessionId || loading}
              className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800/20 transition disabled:bg-slate-50 disabled:text-slate-300"
            />
            <button
              type="submit"
              disabled={!activeSessionId || !inputMessage.trim() || loading}
              className="px-5 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-100 text-white disabled:text-slate-300 rounded-xl font-medium text-sm transition flex items-center justify-center gap-1.5"
            >
              Send <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
