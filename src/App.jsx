import React, { useState, useEffect } from 'react';
import {
  Mail, Mic, Share2, Shield, Search, Plus, Trash2, Star, Send, Square,
  Sparkles, X, Lock, Key, Globe, User, Smartphone, Monitor, RefreshCw,
  Sliders, ArrowLeft, Archive, CheckCircle2
} from 'lucide-react';
import { supabase } from './lib/supabase.js';

const DEFAULT_DOMAINS = ['uniorbi.com', 'drirfan.online', 'iqmail.online', 'euni.site', 'iqlive.online'];

const THEMES = [
  { id: 'milky', name: 'Pure Milky White', bg: 'linear-gradient(135deg, #ffffff 0%, #f0f4f8 50%, #e2e8f0 100%)', text: 'text-slate-900' },
  { id: 'emerald', name: 'Emerald Silk', bg: 'linear-gradient(135deg, #ecfdf5 0%, #fef2f2 50%, #d1fae5 100%)', text: 'text-emerald-950' },
  { id: 'royal', name: 'Royal Cyan', bg: 'linear-gradient(135deg, #ecfeff 0%, #f3e8ff 50%, #cffaff 100%)', text: 'text-cyan-950' },
  { id: 'sunset', name: 'Sunset Gold', bg: 'linear-gradient(135deg, #fffbeb 0%, #fff1f2 50%, #fef3c7 100%)', text: 'text-amber-950' },
  { id: 'diamond', name: 'Diamond White', bg: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)', text: 'text-slate-900' }
];

const INITIAL_EMAILS = [
  {
    id: 'msg-101', threadId: 'th-101', domain: 'uniorbi.com', sender: 'system@esoneworld.com',
    senderName: 'ESOneWorld', recipient: 'admin@uniorbi.com', subject: 'Welcome to UniMail Platform',
    body: 'Welcome to UniMail by ESOneWorld! Your multi-domain SaaS email hub.',
    timestamp: '10:42 AM', date: '2026-10-08', unread: true, starred: true, folder: 'inbox',
    labels: ['Work'], hasAttachments: true, replies: []
  },
  {
    id: 'msg-102', threadId: 'th-102', domain: 'iqmail.online', sender: 'support@resend.com',
    senderName: 'Resend API', recipient: 'user@iqmail.online', subject: 'Domain Verification Clean',
    body: 'Your DNS records have been verified with Cloudflare routing.',
    timestamp: 'Yesterday', date: '2026-10-07', unread: false, starred: false, folder: 'inbox',
    labels: ['Tech'], hasAttachments: false, replies: []
  }
];

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const VisualDisplayDashboard = ({ emails }) => {
  const stats = [
    { label: 'فعال ڈومینز', value: String(DEFAULT_DOMAINS.length), icon: Globe, color: 'bg-blue-100 text-blue-700' },
    { label: 'کل ای میلز', value: String(emails.length), icon: Mail, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'اسٹوریج', value: '42%', icon: Archive, color: 'bg-amber-100 text-amber-700' },
    { label: 'سیکیورٹی', value: 'محفوظ', icon: Shield, color: 'bg-rose-100 text-rose-700' }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div key={i} className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col items-center text-center hover:scale-[1.02] transition-all">
            <div className={`p-3 rounded-full mb-3 ${stat.color}`}><Icon className="w-6 h-6" /></div>
            <h3 className="text-2xl font-black text-slate-800">{stat.value}</h3>
            <p className="text-xs font-bold text-slate-500 uppercase mt-1">{stat.label}</p>
          </div>
        );
      })}
    </div>
  );
};

export default function App() {
  const [activePage, setActivePage] = useState(1);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState('inbox');
  const [activeDomain, setActiveDomain] = useState(DEFAULT_DOMAINS[0]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [desktopMode, setDesktopMode] = useState(false);
  const [selectedThemeIndex, setSelectedThemeIndex] = useState(0);
  const [emails, setEmails] = useState(INITIAL_EMAILS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [sending, setSending] = useState(false);

  const [recording, setRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [audioFilter, setAudioFilter] = useState('Studio Clean');
  const [voiceMails, setVoiceMails] = useState([
    { id: 'vm-1', title: 'Audio Note', duration: '00:42', date: '10:30 AM', filter: 'Studio Clean' }
  ]);

  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [darkRoomUnlocked, setDarkRoomUnlocked] = useState(false);
  const [darkRoomPassInput, setDarkRoomPassInput] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [toast, setToast] = useState(null);

  const [composeData, setComposeData] = useState({
    to: '',
    subject: '',
    body: '',
    domain: DEFAULT_DOMAINS[0]
  });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const mapRowToEmail = (row) => ({
    id: row.id,
    threadId: row.thread_id,
    domain: row.domain,
    sender: row.sender,
    senderName: row.sender_name,
    recipient: row.recipient,
    subject: row.subject,
    body: row.body,
    folder: row.folder,
    unread: row.unread,
    starred: row.starred,
    hasAttachments: row.has_attachments,
    timestamp: new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: row.created_at.slice(0, 10),
    replies: []
  });

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    (async () => {
      const [{ data: mailRows, error: mailErr }, { data: vmRows, error: vmErr }] = await Promise.all([
        supabase.from('emails').select('*').order('created_at', { ascending: false }),
        supabase.from('voice_mails').select('*').order('created_at', { ascending: false })
      ]);
      if (cancelled) return;
      if (!mailErr && mailRows?.length) setEmails(mailRows.map(mapRowToEmail));
      if (!vmErr && vmRows?.length) {
        setVoiceMails(
          vmRows.map((v) => ({
            id: v.id,
            title: v.title,
            duration: v.duration,
            filter: v.audio_filter,
            date: new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }))
        );
      }
    })();

    return () => { cancelled = true; };
  }, []);

  const openCompose = () => {
    setComposeData((prev) => ({ ...prev, domain: activeDomain }));
    setComposeOpen(true);
  };

  const filteredEmails = emails.filter((email) => {
    const matchesDomain = email.domain === activeDomain || activeFolder === 'inbox';
    const matchesFolder =
      activeFolder === 'inbox' ? email.folder === 'inbox' :
      activeFolder === 'delivered' ? email.folder === 'delivered' :
      activeFolder === 'specified' ? email.starred : true;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      email.subject.toLowerCase().includes(q) ||
      email.sender.toLowerCase().includes(q) ||
      email.body.toLowerCase().includes(q);
    const matchesUnread = filterUnread ? email.unread : true;
    return matchesDomain && matchesFolder && matchesSearch && matchesUnread;
  });

  useEffect(() => {
    if (!recording) return undefined;
    const interval = setInterval(() => setRecordTime((p) => p + 1), 1000);
    return () => clearInterval(interval);
  }, [recording]);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setSending(true);
    const fromAddress = `UniMail User <user@${composeData.domain}>`;
    const idempotencyKey = `unimail-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      let resendId = null;

      if (supabase) {
        const { data: fnData, error: fnError } = await supabase.functions.invoke('send-email', {
          body: {
            from: fromAddress,
            to: composeData.to,
            subject: composeData.subject || '(No Subject)',
            body: composeData.body,
            idempotencyKey
          }
        });
        if (fnError) throw new Error(fnError.message);
        resendId = fnData?.id ?? null;
      }

      const payload = {
        thread_id: `th-${Date.now()}`,
        domain: composeData.domain,
        sender: `user@${composeData.domain}`,
        sender_name: 'UniMail User',
        recipient: composeData.to,
        subject: composeData.subject || '(No Subject)',
        body: composeData.body,
        folder: 'delivered',
        unread: false,
        starred: false,
        has_attachments: false,
        resend_id: resendId
      };

      if (supabase) {
        const { data: inserted, error: dbError } = await supabase
          .from('emails')
          .insert(payload)
          .select()
          .single();
        if (dbError) throw new Error(dbError.message);
        setEmails((prev) => [mapRowToEmail(inserted), ...prev]);
      } else {
        setEmails((prev) => [
          mapRowToEmail({ ...payload, id: `msg-${Date.now()}`, created_at: new Date().toISOString() }),
          ...prev
        ]);
      }

      setComposeOpen(false);
      setComposeData({ to: '', subject: '', body: '', domain: activeDomain });
      showToast(resendId ? `Sent via Resend (${resendId}).` : 'Saved to Delivered (offline preview).');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send email.');
    } finally {
      setSending(false);
    }
  };

  const toggleStar = async (mail) => {
    const nextStarred = !mail.starred;
    setEmails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, starred: nextStarred } : m)));
    if (supabase) {
      const { error } = await supabase.from('emails').update({ starred: nextStarred }).eq('id', mail.id);
      if (error) showToast('Could not sync star state.');
    }
  };

  const handleDeleteEmail = async (id) => {
    setEmails((prev) => prev.filter((m) => m.id !== id));
    if (selectedEmail?.id === id) setSelectedEmail(null);
    if (supabase) {
      const { error } = await supabase.from('emails').delete().eq('id', id);
      if (error) return showToast('Could not delete from Supabase.');
    }
    showToast('Message deleted.');
  };

  const currentTheme = THEMES[selectedThemeIndex];

  return (
    <div
      style={{ background: currentTheme.bg }}
      className={`min-h-screen ${currentTheme.text} font-sans flex flex-col ${
        desktopMode ? 'max-w-7xl mx-auto my-4 rounded-3xl shadow-2xl border border-white/50' : 'w-full'
      }`}
    >
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl border border-slate-700">
          {toast}
        </div>
      )}

      <header className="relative z-20 backdrop-blur-md bg-white/60 border-b border-slate-200/60 px-4 py-3 flex items-center justify-between shadow-sm">
        <button
          onClick={() => setLeftSidebarOpen((o) => !o)}
          className="p-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-white shadow-md flex items-center gap-1.5 font-bold"
        >
          <Sparkles className="w-5 h-5" />
          <span className="hidden sm:inline text-xs">Features</span>
        </button>

        <div className="text-center flex-1 px-2">
          <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent inline-block">
            UniMail
          </h1>
          <span className="ml-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
            by ESOneWorld
          </span>
        </div>

        <button
          onClick={() => setRightSidebarOpen((o) => !o)}
          className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md flex items-center gap-1.5 font-bold"
        >
          <span className="hidden sm:inline text-xs">Accounts</span>
          <Sparkles className="w-5 h-5" />
        </button>
      </header>

      <nav className="relative z-20 backdrop-blur-md bg-white/40 border-b border-slate-200/50 px-2 py-1.5 flex justify-center gap-1 sm:gap-4">
        <button onClick={() => setActivePage(1)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold ${activePage === 1 ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/60 text-slate-700'}`}>
          <Mail className="w-4 h-4" /><span>Text Mail</span>
        </button>
        <button onClick={() => setActivePage(2)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold ${activePage === 2 ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/60 text-slate-700'}`}>
          <Mic className="w-4 h-4" /><span>Voice Studio</span>
        </button>
        <button onClick={() => setActivePage(3)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold ${activePage === 3 ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white/60 text-slate-700'}`}>
          <Share2 className="w-4 h-4" /><span>Social Hub</span>
        </button>
      </nav>

      <div className="relative z-10 bg-slate-900/5 backdrop-blur-sm border-b border-white/40 px-4 py-2 flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 whitespace-nowrap">
          <Globe className="w-4 h-4 text-blue-600" /><span>Active Domain:</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {DEFAULT_DOMAINS.map((dom) => (
            <button
              key={dom}
              onClick={() => setActiveDomain(dom)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap border ${
                activeDomain === dom ? 'bg-slate-900 text-white' : 'bg-white/70 text-slate-700 border-slate-200'
              }`}
            >
              {dom}
            </button>
          ))}
        </div>
      </div>

      <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-white/95 backdrop-blur-xl shadow-2xl border-r border-slate-200/80 transform transition-transform duration-300 flex flex-col ${leftSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-black text-slate-800 text-lg">UniMail Controls</span>
          <button onClick={() => setLeftSidebarOpen(false)}><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 space-y-1">
          {['inbox', 'delivered', 'specified', 'betrayed', 'useless', 'undelivered', 'arrangements', 'managements', 'biodata'].map((item) => (
            <button
              key={item}
              onClick={() => { setActiveFolder(item); setActivePage(1); setLeftSidebarOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium capitalize ${
                activeFolder === item ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item}
            </button>
          ))}
          <button
            onClick={() => setDesktopMode((d) => !d)}
            className="w-full flex items-center justify-between px-3 py-2.5 mt-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
          >
            <div className="flex items-center gap-2">
              {desktopMode ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
              <span>{desktopMode ? 'Desktop Mode' : 'Mobile Mode'}</span>
            </div>
          </button>
        </div>
      </aside>

      <aside className={`fixed inset-y-0 right-0 z-50 w-80 bg-white/95 backdrop-blur-xl shadow-2xl border-l border-slate-200/80 transform transition-transform duration-300 flex flex-col ${rightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-black text-slate-800 text-lg">Accounts & Contacts</span>
          <button onClick={() => setRightSidebarOpen(false)}><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-1 space-y-2">
          {DEFAULT_DOMAINS.map((d) => (
            <div
              key={d}
              onClick={() => { setActiveDomain(d); setRightSidebarOpen(false); }}
              className={`p-3 rounded-2xl border cursor-pointer ${
                activeDomain === d ? 'bg-blue-50 border-blue-300' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <span className="font-bold text-xs text-slate-800">{d}</span>
              <p className="text-xs text-slate-600 font-mono mt-0.5">user@{d}</p>
            </div>
          ))}
        </div>
      </aside>

      <main className="flex-1 relative z-10 p-3 sm:p-6 overflow-y-auto">
        {activePage === 1 && (
          <div className="max-w-6xl mx-auto space-y-4">
            {activeFolder === 'inbox' && <VisualDisplayDashboard emails={emails} />}

            {activeFolder === 'arrangements' && (
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 shadow-2xl space-y-4">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-purple-600" /><span>Dynamic Launchers</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {THEMES.map((theme, idx) => (
                    <div
                      key={theme.id}
                      onClick={() => setSelectedThemeIndex(idx)}
                      style={{ background: theme.bg }}
                      className={`p-4 rounded-2xl border-2 cursor-pointer ${
                        selectedThemeIndex === idx ? 'border-blue-600 ring-2 ring-blue-400' : 'border-slate-200'
                      }`}
                    >
                      <span className={`font-bold text-xs ${theme.text}`}>{theme.name}</span>
                      {selectedThemeIndex === idx && <CheckCircle2 className="w-4 h-4 text-blue-600 mt-2" />}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeFolder === 'managements' && (
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 shadow-2xl space-y-4">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-rose-600" /><span>Admin Panel</span>
                </h3>
                {!adminUnlocked ? (
                  <div className="max-w-md mx-auto p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-3 text-center">
                    <Lock className="w-10 h-10 mx-auto text-rose-500" />
                    <h4 className="font-bold text-sm text-slate-800">Enter Admin Password</h4>
                    <input
                      type="password"
                      placeholder="Admin Password"
                      value={adminPassInput}
                      onChange={(e) => { setAdminPassInput(e.target.value); setAuthError(''); }}
                      className="w-full px-4 py-2 border rounded-xl text-center text-sm"
                    />
                    {authError && <p className="text-xs text-rose-600 font-semibold">{authError}</p>}
                    <button
                      onClick={() => {
                        if (adminPassInput === 'Daood5577') {
                          setAdminUnlocked(true);
                          setAuthError('');
                        } else {
                          setAuthError('Invalid admin password.');
                        }
                      }}
                      className="w-full py-2 bg-rose-600 text-white rounded-xl text-xs font-bold"
                    >
                      Unlock
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-950 text-white space-y-3">
                      <div className="flex items-center gap-2">
                        <Key className="w-5 h-5 text-amber-400" />
                        <span className="font-black text-sm text-amber-400">Dark-Room Vault</span>
                      </div>
                      {!darkRoomUnlocked ? (
                        <div className="space-y-2">
                          <input
                            type="password"
                            placeholder="Dark-Room Key"
                            value={darkRoomPassInput}
                            onChange={(e) => { setDarkRoomPassInput(e.target.value); setVaultError(''); }}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
                          />
                          {vaultError && <p className="text-xs text-amber-400">{vaultError}</p>}
                          <button
                            onClick={() => {
                              if (darkRoomPassInput === '@2575aAa#') {
                                setDarkRoomUnlocked(true);
                                setVaultError('');
                              } else {
                                setVaultError('Invalid vault key.');
                              }
                            }}
                            className="w-full py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs"
                          >
                            Access Vault
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-300 font-mono">
                          Secrets are stored securely inside Supabase Edge Function Secrets (RESEND_API_KEY).
                        </p>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <h4 className="font-bold text-xs text-slate-800 uppercase">DNS Auto-Sync</h4>
                      {DEFAULT_DOMAINS.map((d) => (
                        <div key={d} className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 text-xs">
                          <span className="font-bold text-slate-800">{d}</span>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Verified</span>
                            <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeFolder === 'biodata' && (
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 shadow-2xl space-y-3">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-emerald-600" /><span>Bio-Data & Logs</span>
                </h3>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono text-slate-700">
                  <p><strong>Platform:</strong> UniMail v4.2</p>
                  <p><strong>Developer:</strong> ESOneWorld</p>
                  <p><strong>Active Domains:</strong> {DEFAULT_DOMAINS.length}</p>
                  <p><strong>Supabase Connected:</strong> {supabase ? 'Yes' : 'Offline Preview'}</p>
                </div>
              </div>
            )}

            {!['arrangements', 'managements', 'biodata'].includes(activeFolder) && (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="text-2xl font-black text-slate-800 capitalize">
                    {activeFolder} ({filteredEmails.length})
                  </h2>
                  <button
                    onClick={openCompose}
                    className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg flex items-center gap-2 text-sm"
                  >
                    <Plus className="w-4 h-4" /><span>Compose</span>
                  </button>
                </div>

                <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 border border-slate-200/80 shadow-sm">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search emails..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <button
                    onClick={() => setFilterUnread((u) => !u)}
                    className={`mt-2 px-3 py-1.5 rounded-xl text-xs font-bold ${
                      filterUnread ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-700'
                    }`}
                  >
                    Unread Only
                  </button>
                </div>

                <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-md divide-y divide-slate-100 overflow-hidden">
                  {filteredEmails.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">
                      <Mail className="w-12 h-12 mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-semibold">No emails found.</p>
                    </div>
                  ) : (
                    filteredEmails.map((mail) => (
                      <div
                        key={mail.id}
                        onClick={() => {
                          setSelectedEmail({ ...mail, unread: false });
                          setEmails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, unread: false } : m)));
                        }}
                        className={`p-4 hover:bg-blue-50/40 cursor-pointer flex items-center justify-between gap-3 ${
                          mail.unread ? 'bg-blue-50/20 font-bold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 flex-shrink-0">
                            {mail.senderName.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800 truncate">{mail.senderName}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border font-mono">
                                {mail.domain}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 truncate">{mail.subject}</p>
                            <p className="text-[11px] text-slate-400 truncate">{mail.body}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[11px] text-slate-400 font-medium">{mail.timestamp}</span>
                          <button onClick={(e) => { e.stopPropagation(); toggleStar(mail); }}>
                            <Star className={`w-4 h-4 ${mail.starred ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {selectedEmail && (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedEmail(null)}>
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-between mb-4">
                        <button onClick={() => setSelectedEmail(null)} className="flex items-center gap-1 text-xs font-bold text-blue-600">
                          <ArrowLeft className="w-4 h-4" /><span>Back</span>
                        </button>
                        <button onClick={() => handleDeleteEmail(selectedEmail.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="text-xl font-black text-slate-900 mb-2">{selectedEmail.subject}</h3>
                      <p className="text-xs text-slate-500 mb-4">From: {selectedEmail.senderName} ({selectedEmail.sender})</p>
                      <div className="text-sm text-slate-700 leading-relaxed p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        {selectedEmail.body}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activePage === 2 && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 shadow-2xl space-y-6">
              <h2 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
                <Mic className="w-6 h-6 text-purple-600" /><span>Voice Mail Studio</span>
              </h2>
              <div className="p-6 rounded-3xl bg-slate-950 text-white text-center space-y-4">
                <div className="text-3xl font-mono font-bold text-amber-400">{formatDuration(recordTime)}</div>
                <div className="flex items-center justify-center gap-4">
                  {!recording ? (
                    <button onClick={() => { setRecording(true); setRecordTime(0); }} className="p-4 rounded-full bg-rose-600 text-white shadow-lg">
                      <Mic className="w-6 h-6" />
                    </button>
                  ) : (
                    <button onClick={() => setRecording(false)} className="p-4 rounded-full bg-amber-500 text-slate-950">
                      <Square className="w-6 h-6" />
                    </button>
                  )}
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">AI Acoustic Filter</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {['Studio Clean', 'Woofer Bass', 'Clear Treble', 'Noise Reduction'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAudioFilter(f)}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          audioFilter === f ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setRecording(false);
                  setVoiceMails((prev) => [
                    { id: `vm-${Date.now()}`, title: `Voice Note (${audioFilter})`, duration: formatDuration(recordTime), date: 'Just Now', filter: audioFilter },
                    ...prev
                  ]);
                  setRecordTime(0);
                  showToast('Voice Mail saved to archive.');
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /><span>Save & Dispatch</span>
              </button>
              <div className="space-y-2 pt-4 border-t border-slate-200">
                <h4 className="font-bold text-sm text-slate-800">Voice Mail Archives</h4>
                {voiceMails.map((vm) => (
                  <div key={vm.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button className="p-2 rounded-full bg-purple-100 text-purple-700"><Send className="w-4 h-4" /></button>
                      <div>
                        <p className="font-bold text-xs text-slate-800">{vm.title}</p>
                        <p className="text-[10px] text-slate-500">{vm.duration} • {vm.filter}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400">{vm.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activePage === 3 && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 shadow-2xl space-y-6">
              <h2 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
                <Share2 className="w-6 h-6 text-emerald-600" /><span>Integrated Social Hub</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { name: 'YouTube', color: 'bg-red-600' },
                  { name: 'Facebook', color: 'bg-blue-600' },
                  { name: 'WhatsApp', color: 'bg-emerald-600' },
                  { name: 'TikTok', color: 'bg-slate-900' },
                  { name: 'Instagram', color: 'bg-pink-600' }
                ].map((p) => (
                  <button key={p.name} className={`p-3 rounded-2xl font-bold text-xs text-white shadow-md ${p.color}`}>
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border-2 border-slate-200 bg-slate-100 p-8 text-center">
                <Globe className="w-12 h-12 mx-auto text-slate-400" />
                <h4 className="font-bold text-sm text-slate-800 mt-2">Digital Media Hub Ready</h4>
              </div>
            </div>
          </div>
        )}
      </main>

      {composeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2"><Mail className="w-4 h-4" /><span>New Message</span></h3>
              <button onClick={() => setComposeOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSendEmail} className="p-4 space-y-3 flex-1 overflow-y-auto text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Domain</label>
                <select
                  value={composeData.domain}
                  onChange={(e) => setComposeData({ ...composeData, domain: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-slate-50 font-mono"
                >
                  {DEFAULT_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Recipient</label>
                <input
                  type="email"
                  required
                  placeholder="recipient@domain.com"
                  value={composeData.to}
                  onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Subject</label>
                <input
                  type="text"
                  placeholder="Subject..."
                  value={composeData.subject}
                  onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-slate-50 font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Body</label>
                <textarea
                  rows="6"
                  placeholder="Type email..."
                  value={composeData.body}
                  onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                  className="w-full p-2 border rounded-xl bg-slate-50"
                />
              </div>
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button type="button" onClick={() => setComposeOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">
                  Cancel
                </button>
                <button type="submit" disabled={sending} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold shadow-md disabled:opacity-60">
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="relative z-10 bg-slate-900 text-slate-300 p-6 mt-8 border-t border-slate-700 text-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-bold text-amber-400 mb-2">Secrecy Policy#</h4>
            <p>All user data, emails, voice mails, and secrets are encrypted and stored securely. No third-party access is permitted.</p>
          </div>
          <div>
            <h4 className="font-bold text-amber-400 mb-2">Warnings#</h4>
            <p>Unauthorized access to admin panel or dark-room vault is strictly prohibited. All actions are logged.</p>
          </div>
          <div>
            <h4 className="font-bold text-amber-400 mb-2">Disclaimer#</h4>
            <p>This platform is provided as-is. Users are responsible for their own data management and compliance with local laws.</p>
          </div>
          <div>
            <h4 className="font-bold text-amber-400 mb-2">About Us</h4>
            <p>SMART WORLD ORDER</p>
            <p className="italic mt-1">Vision by Dr M Irfan Qadir Thaheem</p>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-700 text-center space-y-1">
          <p className="font-bold text-white">Copyright: SMART WORLD ORDER</p>
          <p>WhatsApp: 0300_4737757</p>
          <p>Email: dr.mirfan5577@gmail.com</p>
          <p>Web: https://drmirfan5577-ops.github.io/SmartWorldOrder</p>
        </div>
      </footer>
    </div>
  );
}
