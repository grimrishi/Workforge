/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  Layers, 
  FileText, 
  Terminal, 
  Settings, 
  Bell, 
  LogOut, 
  User, 
  Activity, 
  ShieldAlert, 
  AlertCircle,
  Menu,
  ChevronRight,
  Database,
  Lock,
  ArrowRight
} from 'lucide-react';

import { User as UserType, Notification, SystemLog } from './types';
import LandingPage from './components/LandingPage';
import DashboardOverview from './components/DashboardOverview';
import ChatWorkspace from './components/ChatWorkspace';
import WorkflowOrchestrator from './components/WorkflowOrchestrator';
import PromptManager from './components/PromptManager';
import AdminPanel from './components/AdminPanel';
import SpecBriefs from './components/SpecBriefs';

export default function App() {
  const [inAppPortal, setInAppPortal] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'workflows' | 'prompts' | 'admin' | 'specs'>('dashboard');
  
  // App-wide Alerts state
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotificationsPopover, setShowNotificationsPopover] = useState<boolean>(false);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Auth/Login Panel sub-state
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authName, setAuthName] = useState<string>('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState<string | null>(null);

  // Sync session metrics and user state
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/monitoring/logs');
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
    fetchLogs();
  }, []);

  // Utility to append customized messages dynamically on client side
  const handleAddLog = async (level: 'info' | 'warn' | 'error', service: string, message: string) => {
    try {
      const res = await fetch('/api/monitoring/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, service, message })
      });
      if (res.ok) {
        fetchLogs(); // refresh log listings
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTier = async (tier: 'free' | 'pro' | 'enterprise') => {
    try {
      const res = await fetch('/api/auth/update-tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        fetchNotifications(); // grab upgrade notif
        fetchLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = authMode === 'login' 
      ? { email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword, name: authName };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Identity access verification failed.');

      setCurrentUser(data.user);
      setShowLoginModal(false);
      setInAppPortal(true);
      fetchLogs();
      setAuthEmail('');
      setAuthPassword('');
      setAuthName('');
    } catch (err: any) {
      setAuthError(err.message || 'Verification failed');
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
      setInAppPortal(false);
      fetchCurrentUser();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);

  if (!inAppPortal) {
    return (
      <div className="relative min-h-screen">
        <LandingPage 
          onEnterPortal={() => {
            if (currentUser) {
              setInAppPortal(true);
            } else {
              setAuthMode('login');
              setShowLoginModal(true);
            }
          }}
          onSelectTier={(tier) => {
            handleUpdateTier(tier);
          }}
        />

        {/* Global Modal for Authenticators */}
        {showLoginModal && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl relative space-y-6">
              
              <button 
                onClick={() => setShowLoginModal(false)}
                className="absolute right-5 top-5 text-slate-400 hover:text-slate-700 font-semibold text-sm"
              >
                ✕ Close
              </button>

              <div className="space-y-1 text-center md:text-left">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">WorkForge Entry Key</span>
                <h3 className="text-lg font-bold font-display text-slate-800">
                  {authMode === 'login' ? 'Access Workspace Console' : 'Register Custom Enterprise Account'}
                </h3>
                <p className="text-slate-400 text-xs">Enter sample passwords to proceed. Roles configure limits.</p>
              </div>

              {authError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs font-medium">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-slate-500 mb-1.5 font-semibold">Workspace Name</label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Sarah Chen"
                      className="w-full px-4 py-2.5 border border-slate-200 focus:border-slate-800 rounded-xl text-sm outline-none transition"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 mb-1.5 font-semibold">Authorized Email Address</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="sarah@workforge.ai"
                    className="w-full px-4 py-2.5 border border-slate-200 focus:border-slate-800 rounded-xl text-sm outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1.5 font-semibold">Security Access Key</label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2.5 border border-slate-200 focus:border-slate-800 rounded-xl text-sm outline-none transition"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full text-center py-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold hover:border-slate-700 transition flex items-center justify-center gap-1.5"
                >
                  {authMode === 'login' ? 'Let me inside Workspace' : 'Assemble Organization Profile'} 
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="text-center pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {authMode === 'login' ? "Require an organizational seat?" : "Already registered?"}
                </span>
                <button
                  onClick={() => {
                    setAuthMode(authMode === 'login' ? 'register' : 'login');
                    setAuthError(null);
                  }}
                  className="text-slate-900 hover:underline font-bold"
                >
                  {authMode === 'login' ? 'Assemble Organization' : 'Access Credentials Portal'}
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 flex font-sans selection:bg-slate-200">
      
      {/* Sidebar Command Rail */}
      <aside className="w-68 border-r border-slate-200 bg-white flex flex-col justify-between hidden md:flex">
        <div>
          {/* Rail Header branding */}
          <div className="p-6 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-lg font-display">
                W
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight text-slate-800 block leading-tight font-display">WorkForge Workspace</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase font-mono tracking-wider">Active Platform</span>
              </div>
            </div>
          </div>

          {/* Navigation Items Lists */}
          <div className="p-4 space-y-1">
            {[
              { id: 'dashboard', label: 'Monitor Dashboard', icon: LayoutDashboard, desc: 'API metric trend charts' },
              { id: 'chat', label: 'AI Chat Workspace', icon: Sparkles, desc: 'Interactive prompt responses' },
              { id: 'workflows', label: 'Chained Orchestrator', icon: Layers, desc: 'Assembly automation steps' },
              { id: 'prompts', label: 'System Prompt Library', icon: FileText, desc: 'Directives categories' },
              { id: 'admin', label: 'Admin Sandbox & File', icon: Settings, desc: 'Billing nodes & file parsing' },
              { id: 'specs', label: 'Architecture Specifications', icon: Terminal, desc: 'Cloud specs schemas yaml' }
            ].map(item => {
              const IconComp = item.icon;
              const isSelected = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    handleAddLog('info', 'USER_NAVIGATION', `Navigated focus view to: ${item.id}`);
                  }}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition ${
                    isSelected 
                      ? 'bg-slate-900 text-white shadow-xs font-semibold' 
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <IconComp className={`w-4 h-4 mt-0.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                  <div>
                    <p className="text-xs">{item.label}</p>
                    <p className={`text-[9px] font-medium ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* User Identity switcher */}
        <div className="p-4 border-t border-slate-200 text-xs text-slate-600 bg-slate-50/50 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200 flex items-center justify-center border border-slate-300">
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-slate-500" />
              )}
            </div>
            <div className="truncate">
              <span className="font-bold text-slate-800 block truncate leading-tight">{currentUser?.name || 'Rishi Grim'}</span>
              <span className="text-[10px] text-slate-400 truncate">{currentUser?.email}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold tracking-widest text-[9px] uppercase text-emerald-800 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-mono">
              {currentUser?.tier || 'pro'}
            </span>
            <button 
              onClick={handleSignOut}
              className="hover:text-red-500 font-bold flex items-center gap-1 cursor-pointer transition text-slate-400"
            >
              Logout <LogOut className="w-3 h-3" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Frame content panel */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Controls bar */}
        <header className="h-16 px-6 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold tracking-tight text-slate-800 font-display uppercase">
              {activeTab === 'dashboard' && 'Enterprise System Insights UI'}
              {activeTab === 'chat' && 'Direct Gemini Chat Predication Interface'}
              {activeTab === 'workflows' && 'Automated Workflow Pipelines Coordinator'}
              {activeTab === 'prompts' && 'SaaS Directives Prompts Repository'}
              {activeTab === 'admin' && 'Enterprise Operations Sandbox segment'}
              {activeTab === 'specs' && 'Senior Architect Technical Specifications briefs'}
            </h1>
          </div>

          <div className="flex items-center gap-4 relative">
            
            {/* Health indicators */}
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 rounded px-2.5 py-1">
              <Activity className="w-3.5 h-3.5" /> UPTIME 99.98%
            </div>

            {/* Notifications Popever Anchor */}
            <button 
              onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg relative transition"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-slate-900 rounded-full"></span>
              )}
            </button>

            {/* Notifications Popover */}
            {showNotificationsPopover && (
              <div className="absolute right-0 top-11 bg-white border border-slate-200 rounded-xl shadow-xl w-76 z-40 p-4 space-y-3.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="font-semibold text-slate-700">Notifications feed</span>
                  <button 
                    onClick={() => setShowNotificationsPopover(false)}
                    className="text-slate-400 hover:text-slate-700 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-slate-400 text-center py-2">No system alarms currently.</p>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id}
                        onClick={() => handleMarkNotificationRead(notif.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${
                          notif.read ? 'bg-slate-50 border-slate-100 text-slate-500' : 'bg-slate-100/50 border-slate-200 text-slate-800 font-medium'
                        }`}
                      >
                        <p className="font-bold text-[11px]">{notif.title}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Outer view container */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'dashboard' && (
            <DashboardOverview 
              logsList={logs} 
              onTriggerLog={handleAddLog} 
              userTier={currentUser?.tier || 'free'} 
            />
          )}

          {activeTab === 'chat' && (
            <ChatWorkspace onAddLog={handleAddLog} />
          )}

          {activeTab === 'workflows' && (
            <WorkflowOrchestrator onAddLog={handleAddLog} />
          )}

          {activeTab === 'prompts' && (
            <PromptManager onAddLog={handleAddLog} />
          )}

          {activeTab === 'admin' && (
            <AdminPanel 
              user={currentUser} 
              onUpdateTier={handleUpdateTier} 
              logsList={logs} 
              onTriggerLog={handleAddLog}
            />
          )}

          {activeTab === 'specs' && (
            <SpecBriefs onAddLog={handleAddLog} />
          )}
        </div>
      </main>

    </div>
  );
}
