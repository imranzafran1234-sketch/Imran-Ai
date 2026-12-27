import {
  Archive,
  ArrowUp,
  AudioLines,
  Brain,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  Compass,
  Copy,
  Download,
  FileUp,
  FolderKanban,
  FolderPlus,
  Image as ImageIcon,
  Library,
  Lock,
  Menu,
  Mic,
  MoreVertical,
  Paperclip,
  Pin,
  Plus,
  Puzzle,
  RefreshCw,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AssistantOverlay } from './components/AssistantOverlay';
import { CustomizeView } from './components/CustomizeView';
import { DevicePermissionModal } from './components/DevicePermissionModal';
import { EdgeGlowFrame, type EdgeGlowStyle } from './components/EdgeGlowFrame';
import { ImagesView } from './components/ImagesView';
import { InteractiveWidgetCard } from './components/InteractiveWidgets';
import { LibraryView } from './components/LibraryView';
import { LiveVoiceOverlay } from './components/LiveVoiceOverlay';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import { ProjectsView } from './components/ProjectsView';
import { QuickSettingsDrawer } from './components/QuickSettingsDrawer';
import { ExploreView, RemoteView } from './components/RemoteAndExploreView';
import { SettingsView } from './components/SettingsView';
import { usePWAInstall } from './hooks/usePWAInstall';
import { apiFetch, streamChat } from './lib/api';
import {
  collectPermittedDeviceContext,
  detectAndroidInfo,
  hasAnyDevicePermission,
  isDeviceDataQuery,
  loadDevicePermissions,
  saveDevicePermissions,
  type DeviceContextSnapshot,
  type DevicePermissions,
} from './lib/deviceContext';
import { analyzeImageInBrowser } from './lib/imageVisionClient';
import { createSpeechRecognition, speakText, stopSpeaking, StreamingVoiceQueue, type VoiceSyncState } from './lib/voice';
import type {
  AttachmentItem,
  ChatMessage,
  Conversation,
  ProjectItem,
  ReasoningStep,
  SearchSource,
  SidebarSection,
  UserProfile,
} from './types';

const LOGO_URL = '/src/assets/images/imran_logo_mark_1798204949464.jpg';

const STARTER_SUGGESTIONS = [
  'Terangkan bagaimana AI bebas berfungsi',
  'Selesaikan persamaan x^2 - 5x + 6 = 0',
  'Buat satu kuiz sains interaktif',
  'Lukis logo minimalis bertema ungu',
];

interface AccountSummary {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  isCurrent: boolean;
  isGuest: boolean;
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isGuest, setIsGuest] = useState(true);
  const [accounts, setAccounts] = useState<AccountSummary[]>([]);
  const [section, setSection] = useState<SidebarSection>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [chats, setChats] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [chatSearch, setChatSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  // Composer state
  const [input, setInput] = useState('');
  const [deepThinking, setDeepThinking] = useState(false);
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [streamingSteps, setStreamingSteps] = useState<ReasoningStep[]>([]);
  const [streamingSources, setStreamingSources] = useState<SearchSource[]>([]);
  const [streamingSearchNote, setStreamingSearchNote] = useState('');
  const [dictating, setDictating] = useState(false);

  // Menus & Modals
  const [showTopMenu, setShowTopMenu] = useState(false);
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showFilesModal, setShowFilesModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [lockPinInput, setLockPinInput] = useState('');
  const [lockMode, setLockMode] = useState<'lock' | 'unlock'>('lock');
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({});
  const [contextMsg, setContextMsg] = useState<ChatMessage | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);
  const [liveSyncState, setLiveSyncState] = useState<VoiceSyncState | null>(null);
  const activeVoiceQueueRef = useRef<StreamingVoiceQueue | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Android 9+ / TV / Assistant Overlay / Quick Settings / Explicit Device Permissions
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMinimized, setAssistantMinimized] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [glowStyle, setGlowStyle] = useState<EdgeGlowStyle>(() => {
    try {
      const saved = localStorage.getItem('imran_edge_glow_v1') as EdgeGlowStyle | null;
      if (saved === 'rainbow' || saved === 'violet' || saved === 'cyan' || saved === 'off') return saved;
    } catch {
      // ignore
    }
    return 'rainbow';
  });
  const [tvMode, setTvMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('imran_tv_mode_v1');
      if (saved === '1') return true;
      if (saved === '0') return false;
    } catch {
      // ignore
    }
    return detectAndroidInfo().isLikelyTv;
  });
  const [devicePermissions, setDevicePermissions] = useState<DevicePermissions>(() => loadDevicePermissions());
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [pendingDeviceQuery, setPendingDeviceQuery] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const longPressRef = useRef<number | null>(null);
  const pwa = usePWAInstall();

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const applyTheme = (theme: 'dark' | 'light') => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  };

  const refreshAuth = async () => {
    try {
      const res = await apiFetch<{ user: UserProfile; isGuest: boolean; accounts: AccountSummary[] }>('/api/auth/me');
      setUser(res.user);
      setIsGuest(res.isGuest);
      setAccounts(res.accounts);
      applyTheme(res.user.theme || 'dark');
    } catch {
      // ignore initial boot error
    }
  };

  const refreshChats = async (q = '') => {
    try {
      const res = await apiFetch<{ chats: Conversation[] }>(`/api/chats?q=${encodeURIComponent(q)}`);
      setChats(res.chats);
    } catch {
      // ignore
    }
  };

  const refreshProjects = async () => {
    try {
      const res = await apiFetch<{ projects: ProjectItem[] }>('/api/projects');
      setProjects(res.projects);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshAuth().then(() => {
      refreshChats();
      refreshProjects();
    });
    // Support PWA / Android shortcut launch parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get('assistant') === '1') {
      setAssistantOpen(true);
      setAssistantMinimized(false);
    }
    if (params.get('voice') === '1') {
      setLiveVoiceOpen(true);
    }
    if (params.get('images') === '1') {
      setSection('images');
    }
    if (params.get('qs') === '1') {
      setQuickSettingsOpen(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('imran-tv-mode', tvMode);
    try {
      localStorage.setItem('imran_tv_mode_v1', tvMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [tvMode]);

  useEffect(() => {
    try {
      localStorage.setItem('imran_edge_glow_v1', glowStyle);
    } catch {
      // ignore
    }
  }, [glowStyle]);

  const cycleGlowStyle = () => {
    const order: EdgeGlowStyle[] = ['rainbow', 'violet', 'cyan', 'off'];
    setGlowStyle((cur) => order[(order.indexOf(cur) + 1) % order.length]);
  };

  const getDeviceContextIfNeeded = async (
    query: string,
    permsOverride?: DevicePermissions
  ): Promise<{ blocked: boolean; context: DeviceContextSnapshot | null }> => {
    if (!isDeviceDataQuery(query)) {
      return { blocked: false, context: null };
    }
    const activePerms = permsOverride || devicePermissions;
    if (!hasAnyDevicePermission(activePerms)) {
      return { blocked: true, context: null };
    }
    const snap = await collectPermittedDeviceContext(activePerms);
    return { blocked: false, context: snap };
  };

  useEffect(() => {
    refreshChats(chatSearch);
  }, [chatSearch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, streamingText]);

  const openChat = async (id: string) => {
    setSection('chat');
    setSidebarOpen(false);
    setActiveChatId(id);
    setInChatSearchOpen(false);
    setShowTopMenu(false);
    try {
      const res = await apiFetch<{ chat: Conversation }>(`/api/chats/${id}`);
      setActiveChat(res.chat);
    } catch {
      notify('Gagal membuka perbualan.');
    }
  };

  const startNewChat = (projectId: string | null = null) => {
    abortRef.current?.abort();
    setSection('chat');
    setSidebarOpen(false);
    setActiveChatId(null);
    setActiveChat(
      projectId
        ? {
            id: '',
            userId: user?.id || '',
            title: 'Sembang Projek',
            projectId,
            pinned: false,
            archived: false,
            locked: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: [],
          }
        : null
    );
    setStreamingText('');
    setEditingMsgId(null);
    setInput('');
  };

  const handleSendMessage = async (
    overrideText?: string,
    opts?: {
      regenerate?: boolean;
      voiceQueue?: StreamingVoiceQueue;
      onComplete?: () => void;
      skipPermPrompt?: boolean;
      permsOverride?: DevicePermissions;
    }
  ) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;

    // Require explicit user permission BEFORE reading device data
    let deviceContext: DeviceContextSnapshot | null = null;
    if (!opts?.skipPermPrompt && isDeviceDataQuery(text)) {
      const check = await getDeviceContextIfNeeded(text, opts?.permsOverride);
      if (check.blocked) {
        setPendingDeviceQuery(text);
        setPermModalOpen(true);
        notify('Sila sahkan izin data peranti terlebih dahulu.');
        opts?.onComplete?.();
        return;
      }
      deviceContext = check.context;
    } else if (opts?.permsOverride && hasAnyDevicePermission(opts.permsOverride)) {
      deviceContext = await collectPermittedDeviceContext(opts.permsOverride);
    }

    setSection('chat');
    setShowPlusMenu(false);
    if (!overrideText) setInput('');

    const sentAttachments = [...attachments];
    setAttachments([]);
    const editingId = editingMsgId;
    setEditingMsgId(null);

    if (!opts?.regenerate) {
      const optimisticUser: ChatMessage = {
        id: `temp-${Date.now()}`,
        role: 'user',
        content: text,
        createdAt: new Date().toISOString(),
        attachments: sentAttachments,
      };
      setActiveChat((prev) => {
        if (!prev) {
          return {
            id: '',
            userId: user?.id || '',
            title: text.slice(0, 42),
            projectId: null,
            pinned: false,
            archived: false,
            locked: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: [optimisticUser],
          };
        }
        const baseMsgs = editingId
          ? prev.messages.slice(0, Math.max(0, prev.messages.findIndex((m) => m.id === editingId)))
          : prev.messages;
        return { ...prev, messages: [...baseMsgs, optimisticUser] };
      });
    } else {
      setActiveChat((prev) => {
        if (!prev) return prev;
        const copy = [...prev.messages];
        if (copy.length && copy[copy.length - 1].role === 'assistant') copy.pop();
        return { ...prev, messages: copy };
      });
    }

    setIsStreaming(true);
    setStreamingText('');
    setStreamingSteps([]);
    setStreamingSources([]);
    setStreamingSearchNote('');
    setLiveTranscript('');

    const controller = new AbortController();
    abortRef.current = controller;
    let accum = '';

    try {
      await streamChat(
        {
          chatId: activeChatId || undefined,
          message: text,
          deepThinking,
          projectId: activeChat?.projectId ?? null,
          editMessageId: editingId || undefined,
          regenerate: opts?.regenerate,
          attachments: sentAttachments,
          deviceContext,
        },
        {
          onMeta: (data) => {
            if (!activeChatId && data.chatId) {
              setActiveChatId(data.chatId);
            }
          },
          onReasoning: (data) => {
            setStreamingSteps(data.steps as ReasoningStep[]);
            setStreamingSources(data.sources as SearchSource[]);
            setStreamingSearchNote(data.searchNote);
          },
          onDelta: (data) => {
            accum += data.text;
            setStreamingText(accum);
            setLiveTranscript(accum);
            opts?.voiceQueue?.pushChunk(data.text);
          },
          onDone: (data) => {
            opts?.voiceQueue?.flush();
            const finalMsg = data.message as ChatMessage;
            setActiveChatId(data.chatId);
            setActiveChat((prev) => {
              const msgs = prev?.messages || [];
              return {
                ...(prev || {
                  userId: user?.id || '',
                  projectId: null,
                  pinned: false,
                  archived: false,
                  locked: false,
                  createdAt: new Date().toISOString(),
                }),
                id: data.chatId,
                title: data.title,
                updatedAt: new Date().toISOString(),
                messages: [...msgs, finalMsg],
              };
            });
            setStreamingText('');
            refreshChats(chatSearch);
            opts?.onComplete?.();
          },
          onError: (err) => {
            notify(err);
            opts?.onComplete?.();
          },
        },
        controller.signal
      );
    } catch {
      // aborted cleanly
    } finally {
      setIsStreaming(false);
    }
  };

  const handleFileAttach = async (file: File, kindHint?: 'image' | 'document') => {
    if (file.size > 8 * 1024 * 1024) {
      notify('Saiz fail melebihi had 8 MB.');
      return;
    }
    const isImg = kindHint === 'image' || file.type.startsWith('image/');
    if (isImg) {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || '');
        const visionAnalysis = await analyzeImageInBrowser(dataUrl, file.name.split('.').pop() || 'IMG');
        setAttachments((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            mimeType: file.type || 'image/png',
            size: file.size,
            kind: 'image',
            previewDataUrl: dataUrl,
            visionAnalysis,
          },
        ]);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        setAttachments((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            kind: 'document',
            textExcerpt: raw.slice(0, 600),
          },
        ]);
      };
      if (/\.(txt|md|csv|json|html|css|js|ts|py)$/i.test(file.name)) {
        reader.readAsText(file);
      } else {
        setAttachments((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            kind: 'document',
          },
        ]);
      }
    }
    setShowPlusMenu(false);
  };

  const toggleDictation = () => {
    if (dictating) {
      setDictating(false);
      return;
    }
    const rec = createSpeechRecognition();
    if (!rec) {
      notify('Pelayar ini tidak menyokong mikrofon pengecaman suara.');
      return;
    }
    rec.lang = 'ms-MY';
    rec.continuous = false;
    rec.interimResults = false;
    setDictating(true);
    rec.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript || '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setDictating(false);
    rec.onend = () => setDictating(false);
    rec.start();
  };

  const handleFeedback = async (msgId: string, fb: 'like' | 'dislike') => {
    if (!activeChatId) return;
    const res = await apiFetch<{ feedback: 'like' | 'dislike' | null }>(
      `/api/chats/${activeChatId}/messages/${msgId}/feedback`,
      { method: 'PATCH', body: JSON.stringify({ feedback: fb }) }
    );
    setActiveChat((prev) =>
      prev
        ? { ...prev, messages: prev.messages.map((m) => (m.id === msgId ? { ...m, feedback: res.feedback } : m)) }
        : prev
    );
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('Teks disalin ke papan keratan.');
    } catch {
      notify('Tidak dapat menyalin teks.');
    }
  };

  const handleShareText = async (title: string, text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: text.slice(0, 600) });
        return;
      } catch {
        // fallback copy
      }
    }
    handleCopy(text);
  };

  const handleSpeakMessage = (msg: ChatMessage) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    if (!user) return;
    setSpeakingMsgId(msg.id);
    speakText(msg.content, user.voiceSettings, () => setSpeakingMsgId(null));
  };

  const handleTogglePinChat = async () => {
    if (!activeChatId || !activeChat) return;
    const res = await apiFetch<{ chat: Conversation }>(`/api/chats/${activeChatId}`, {
      method: 'PATCH',
      body: JSON.stringify({ pinned: !activeChat.pinned }),
    });
    setActiveChat((p) => (p ? { ...p, pinned: res.chat.pinned } : p));
    refreshChats(chatSearch);
    setShowTopMenu(false);
    notify(res.chat.pinned ? 'Sembang disemat (Pin).' : 'Pin sembang dibuang.');
  };

  const handleArchiveChat = async () => {
    if (!activeChatId || !activeChat) return;
    const res = await apiFetch<{ chat: Conversation }>(`/api/chats/${activeChatId}`, {
      method: 'PATCH',
      body: JSON.stringify({ archived: !activeChat.archived }),
    });
    setActiveChat((p) => (p ? { ...p, archived: res.chat.archived } : p));
    refreshChats(chatSearch);
    setShowTopMenu(false);
    notify(res.chat.archived ? 'Sembang diarkibkan.' : 'Sembang dikembalikan dari arkib.');
  };

  const handleDeleteChat = async () => {
    if (!activeChatId) return;
    await apiFetch(`/api/chats/${activeChatId}`, { method: 'DELETE' });
    setShowTopMenu(false);
    startNewChat();
    refreshChats(chatSearch);
    notify('Sembang dipadam.');
  };

  const handleLockOrUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatId || lockPinInput.trim().length < 4) return;
    try {
      if (lockMode === 'lock') {
        await apiFetch(`/api/chats/${activeChatId}/lock`, {
          method: 'POST',
          body: JSON.stringify({ pin: lockPinInput }),
        });
        setActiveChat((p) => (p ? { ...p, locked: true, messages: [] } : p));
        notify('Sembang berjaya dikunci dengan PIN.');
      } else {
        const res = await apiFetch<{ chat: Conversation }>(`/api/chats/${activeChatId}/unlock`, {
          method: 'POST',
          body: JSON.stringify({ pin: lockPinInput }),
        });
        setActiveChat(res.chat);
        notify('Sembang berjaya dibuka semula.');
      }
      setLockPinInput('');
      setShowLockModal(false);
      refreshChats(chatSearch);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'PIN tidak sah.');
    }
  };

  const handleAssignProject = async (projectId: string | null) => {
    if (!activeChatId) return;
    await apiFetch(`/api/chats/${activeChatId}`, {
      method: 'PATCH',
      body: JSON.stringify({ projectId }),
    });
    setActiveChat((p) => (p ? { ...p, projectId } : p));
    setShowProjectModal(false);
    refreshChats(chatSearch);
    notify('Sembang dipautkan ke projek.');
  };

  const visibleMessages = useMemo(() => {
    const msgs = activeChat?.messages || [];
    const q = inChatQuery.trim().toLowerCase();
    if (!q) return msgs;
    return msgs.filter((m) => m.content.toLowerCase().includes(q));
  }, [activeChat?.messages, inChatQuery]);

  const chatAttachments = useMemo(() => {
    const out: AttachmentItem[] = [];
    for (const m of activeChat?.messages || []) {
      if (m.attachments?.length) out.push(...m.attachments);
    }
    return out;
  }, [activeChat?.messages]);

  const filteredChats = useMemo(
    () => chats.filter((c) => Boolean(c.archived) === showArchived),
    [chats, showArchived]
  );

  const navItems: { id: SidebarSection; label: string; icon: React.ReactNode }[] = [
    { id: 'images', label: 'Imej', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'library', label: 'Pustaka', icon: <Library className="w-4 h-4" /> },
    { id: 'customize', label: 'Sesuaikan', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'projects', label: 'Projek', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'remote', label: 'Jarak jauh', icon: <Cloud className="w-4 h-4" /> },
    { id: 'explore', label: 'Teroka', icon: <Compass className="w-4 h-4" /> },
  ];

  const handleToggleTheme = async (theme: 'dark' | 'light') => {
    applyTheme(theme);
    if (!user) return;
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/account/profile', {
        method: 'PATCH',
        body: JSON.stringify({ theme }),
      });
      setUser(res.user);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => {
              setSection('chat');
              setSidebarOpen(false);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src={LOGO_URL}
              alt="IMRAN AI"
              className="h-8 w-8 rounded-lg object-cover border border-violet-400/25"
            />
            <span className="font-display text-base font-bold tracking-tight">IMRAN AI</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] lg:hidden cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat */}
        <div className="p-3 space-y-2">
          <button
            type="button"
            onClick={() => startNewChat()}
            className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl bg-violet-600/90 px-3.5 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer"
          >
            <SquarePen className="w-4 h-4" />
            <span>Tambah sembang</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Cari sejarah chat..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-8 pr-3 text-xs focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Primary nav sections */}
        <nav className="px-2.5 space-y-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setSidebarOpen(false);
              }}
              className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                section === item.id
                  ? 'bg-violet-600/18 text-violet-300 font-medium'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Chat History */}
        <div className="mt-3 flex-1 overflow-y-auto px-2.5 pb-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center justify-between px-2 pb-1.5">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              {showArchived ? 'Sembang Arkib' : 'Sejarah chat'}
            </span>
            <button
              type="button"
              onClick={() => setShowArchived(!showArchived)}
              className="text-[11px] text-violet-400 hover:underline cursor-pointer"
            >
              {showArchived ? 'Aktif' : 'Arkib'}
            </button>
          </div>
          {filteredChats.length === 0 ? (
            <p className="px-2 py-4 text-xs text-[var(--text-secondary)]">
              {showArchived ? 'Tiada sembang dalam arkib.' : 'Belum ada sejarah perbualan.'}
            </p>
          ) : (
            <div className="space-y-0.5">
              {filteredChats.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openChat(c.id)}
                  className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    activeChatId === c.id && section === 'chat'
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {c.locked && <Lock className="w-3 h-3 shrink-0 text-amber-400" />}
                  {c.pinned && !c.locked && <Pin className="w-3 h-3 shrink-0 text-violet-400" />}
                  <span className="truncate flex-1">{c.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer: PWA + Settings */}
        <div className="border-t border-[var(--border-subtle)] p-2.5 space-y-2">
          <div className="px-1">
            <PWAInstallButton compact />
          </div>
          <button
            type="button"
            onClick={() => {
              setSection('settings');
              setSidebarOpen(false);
            }}
            className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
              section === 'settings' ? 'bg-violet-600/18 text-violet-200' : 'hover:bg-[var(--bg-surface)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white shrink-0">
                {(user?.name || 'I').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium">{user?.name || 'IMRAN AI'}</div>
                <div className="truncate text-[11px] text-[var(--text-secondary)]">Tetapan & Akaun</div>
              </div>
            </div>
            <Settings className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
          </button>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* TOP BAR */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-3 sm:px-5 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[var(--bg-surface)] lg:hidden cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={LOGO_URL}
                alt="Logo"
                className="h-6 w-6 rounded-md object-cover lg:hidden"
              />
              <span className="font-display text-sm font-semibold truncate">
                {section === 'chat'
                  ? activeChat?.title || 'IMRAN AI'
                  : section === 'images'
                  ? 'Imej'
                  : section === 'library'
                  ? 'Pustaka'
                  : section === 'customize'
                  ? 'Sesuaikan'
                  : section === 'projects'
                  ? 'Projek'
                  : section === 'remote'
                  ? 'Jarak jauh'
                  : section === 'explore'
                  ? 'Teroka'
                  : 'Tetapan'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (assistantOpen && !assistantMinimized) {
                  setAssistantMinimized(true);
                } else {
                  setAssistantOpen(true);
                  setAssistantMinimized(false);
                }
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                assistantOpen && !assistantMinimized
                  ? 'bg-violet-600/25 text-violet-200'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Pembantu terapung"
              title="Pembantu terapung & cahaya hujung"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuickSettingsOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Panel Tetapan Pantas Android"
              title="Panel Tetapan Pantas"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => startNewChat()}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Sembang baharu"
              title="Sembang baharu"
            >
              <SquarePen className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTopMenu(!showTopMenu)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Menu sembang"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              {showTopMenu && (
                <div className="absolute right-0 top-11 z-40 w-56 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-2xl">
                  {[
                    {
                      icon: <Share2 className="w-4 h-4" />,
                      label: 'Kongsi',
                      action: () => {
                        const txt = (activeChat?.messages || []).map((m) => `${m.role === 'user' ? 'Saya' : 'IMRAN AI'}: ${m.content}`).join('\n\n');
                        handleShareText(activeChat?.title || 'IMRAN AI', txt || 'Sembang IMRAN AI');
                        setShowTopMenu(false);
                      },
                    },
                    {
                      icon: <Pin className="w-4 h-4" />,
                      label: activeChat?.pinned ? 'Nyahpin' : 'Pin',
                      action: handleTogglePinChat,
                      disabled: !activeChatId,
                    },
                    {
                      icon: activeChat?.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />,
                      label: activeChat?.locked ? 'Buka kunci sembang' : 'Kunci sembang',
                      action: () => {
                        setLockMode(activeChat?.locked ? 'unlock' : 'lock');
                        setShowLockModal(true);
                        setShowTopMenu(false);
                      },
                      disabled: !activeChatId,
                    },
                    {
                      icon: <FolderPlus className="w-4 h-4" />,
                      label: 'Tambah pada projek',
                      action: () => {
                        setShowProjectModal(true);
                        setShowTopMenu(false);
                      },
                      disabled: !activeChatId,
                    },
                    {
                      icon: <Paperclip className="w-4 h-4" />,
                      label: 'Fail muat naik',
                      action: () => {
                        setShowFilesModal(true);
                        setShowTopMenu(false);
                      },
                    },
                    {
                      icon: <Search className="w-4 h-4" />,
                      label: 'Cari dalam sembang',
                      action: () => {
                        setInChatSearchOpen((v) => !v);
                        setShowTopMenu(false);
                      },
                    },
                    {
                      icon: <Smartphone className="w-4 h-4" />,
                      label: 'Tambah ke skrin utama',
                      action: async () => {
                        setShowTopMenu(false);
                        if (pwa.isInstallable) await pwa.install();
                        else notify('Gunakan menu pelayar → "Add to Home Screen" untuk memasang IMRAN AI.');
                      },
                    },
                    {
                      icon: <Archive className="w-4 h-4" />,
                      label: activeChat?.archived ? 'Nyaharkib' : 'Arkibkan',
                      action: handleArchiveChat,
                      disabled: !activeChatId,
                    },
                    {
                      icon: <Trash2 className="w-4 h-4 text-rose-400" />,
                      label: 'Padam',
                      action: handleDeleteChat,
                      disabled: !activeChatId,
                      danger: true,
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={item.disabled}
                      onClick={item.action}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium disabled:opacity-35 cursor-pointer ${
                        item.danger ? 'text-rose-400 hover:bg-rose-500/10' : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Inline in-chat search bar */}
        {inChatSearchOpen && section === 'chat' && (
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2">
            <Search className="w-4 h-4 text-[var(--text-secondary)]" />
            <input
              value={inChatQuery}
              onChange={(e) => setInChatQuery(e.target.value)}
              placeholder="Cari perkataan dalam perbualan ini..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
              autoFocus
            />
            <button type="button" onClick={() => { setInChatQuery(''); setInChatSearchOpen(false); }} className="text-[var(--text-secondary)] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* CONTENT BODY */}
        <main className="flex-1 overflow-y-auto">
          {section === 'images' && <ImagesView onNotify={notify} />}
          {section === 'library' && <LibraryView onNotify={notify} />}
          {section === 'customize' && <CustomizeView onNotify={notify} />}
          {section === 'projects' && (
            <ProjectsView
              projects={projects}
              chats={chats}
              onRefresh={refreshProjects}
              onStartProjectChat={(pid) => startNewChat(pid)}
              onNotify={notify}
            />
          )}
          {section === 'remote' && <RemoteView onNotify={notify} />}
          {section === 'explore' && (
            <ExploreView
              onLaunchPrompt={(prompt) => {
                startNewChat();
                setTimeout(() => handleSendMessage(prompt), 60);
              }}
            />
          )}
          {section === 'settings' && user && (
            <SettingsView
              user={user}
              isGuest={isGuest}
              accounts={accounts}
              onUserUpdated={setUser}
              onRefreshAuth={refreshAuth}
              onNotify={notify}
              onToggleTheme={handleToggleTheme}
            />
          )}

          {section === 'chat' && (
            <div className="flex min-h-full flex-col">
              {activeChat?.locked ? (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-semibold">Sembang Ini Dikunci</h2>
                    <p className="text-sm text-[var(--text-secondary)]">Masukkan PIN anda untuk membuka semula perbualan ini.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLockMode('unlock');
                      setShowLockModal(true);
                    }}
                    className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
                  >
                    Buka Kunci
                  </button>
                </div>
              ) : visibleMessages.length === 0 && !isStreaming ? (
                /* WELCOME / CHAT FIRST EMPTY STATE */
                <div className="mx-auto flex flex-1 w-full max-w-3xl flex-col items-center justify-center px-4 py-12 text-center space-y-7">
                  <img
                    src={LOGO_URL}
                    alt="IMRAN AI"
                    className="h-16 w-16 rounded-2xl object-cover border border-violet-400/25 shadow-xl shadow-violet-950/50"
                  />
                  <div className="space-y-2 max-w-xl">
                    <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                      Apa yang kita nak bina hari ini?
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      IMRAN AI — ekosistem kecerdasan buatan bebas dengan enjin bahasa, penaakulan, memori, suara langsung, carian web automatik dan UI interaktif sendiri.
                    </p>
                  </div>

                  <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl">
                    {STARTER_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSendMessage(s)}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left text-sm text-[var(--text-primary)] hover:border-violet-500/60 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* MESSAGES STREAM */
                <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
                  {visibleMessages.map((msg) => (
                    <div
                      key={msg.id}
                      onTouchStart={() => {
                        longPressRef.current = window.setTimeout(() => setContextMsg(msg), 550);
                      }}
                      onTouchEnd={() => {
                        if (longPressRef.current) window.clearTimeout(longPressRef.current);
                      }}
                      className={`group flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      {msg.role === 'user' ? (
                        <div className="max-w-[85%] space-y-2">
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="flex flex-wrap justify-end gap-2">
                              {msg.attachments.map((att) =>
                                att.previewDataUrl ? (
                                  <img
                                    key={att.id}
                                    src={att.previewDataUrl}
                                    alt={att.name}
                                    className="h-24 w-24 rounded-xl object-cover border border-[var(--border-subtle)]"
                                  />
                                ) : (
                                  <div
                                    key={att.id}
                                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
                                  >
                                    {att.name}
                                  </div>
                                )
                              )}
                            </div>
                          )}
                          <div className="rounded-2xl bg-[#1f1a33] dark:bg-[#1f1a33] text-white px-4 py-3 text-sm leading-relaxed border border-violet-400/20">
                            {msg.content}
                          </div>
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity text-xs text-[var(--text-secondary)]">
                            <button
                              type="button"
                              onClick={() => {
                                setInput(msg.content);
                                setEditingMsgId(msg.id);
                              }}
                              className="hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button type="button" onClick={() => handleCopy(msg.content)} className="hover:text-[var(--text-primary)] cursor-pointer">
                              Salin
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full flex gap-3 items-start">
                          <img
                            src={LOGO_URL}
                            alt="IMRAN AI"
                            className="h-7 w-7 rounded-lg object-cover shrink-0 mt-0.5 border border-violet-400/25"
                          />
                          <div className="min-w-0 flex-1 space-y-2.5">
                            {/* Reasoning accordion */}
                            {msg.reasoningSteps && msg.reasoningSteps.length > 0 && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedReasoning((p) => ({ ...p, [msg.id]: !p[msg.id] }))
                                  }
                                  className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-violet-300 cursor-pointer"
                                >
                                  {expandedReasoning[msg.id] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                  <span>Proses berfikir ({msg.reasoningSteps.length} langkah)</span>
                                </button>
                                {expandedReasoning[msg.id] && (
                                  <div className="mt-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2 text-xs">
                                    {msg.reasoningSteps.map((st, idx) => (
                                      <div key={idx} className="space-y-0.5">
                                        <div className="font-medium text-[var(--text-primary)]">
                                          {idx + 1}. {st.title}
                                        </div>
                                        <p className="text-[var(--text-secondary)]">{st.detail}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            <MarkdownRenderer content={msg.content} />

                            {/* Generated Images */}
                            {msg.generatedImages && msg.generatedImages.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {msg.generatedImages.map((img) => (
                                  <div key={img.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                                    <img src={img.svgDataUrl} alt={img.prompt} className="w-full aspect-[4/3] object-cover" />
                                    <div className="flex items-center justify-between px-3 py-2 text-xs">
                                      <span className="text-[var(--text-secondary)] truncate">{img.style}</span>
                                      <a
                                        href={img.svgDataUrl}
                                        download={`imran_${img.style}_${img.seed}.svg`}
                                        className="inline-flex items-center gap-1 text-violet-400 hover:underline shrink-0"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        Muat turun
                                      </a>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Interactive Widgets */}
                            {msg.widgets?.map((w) => (
                              <InteractiveWidgetCard
                                key={w.id}
                                widget={w}
                                onSendPrompt={(txt) => handleSendMessage(txt)}
                                onNotify={notify}
                              />
                            ))}

                            {/* Search Citations */}
                            {msg.sources && msg.sources.length > 0 && (
                              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
                                <div className="text-xs font-medium text-[var(--text-secondary)]">
                                  Sumber carian IMRAN Search
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {msg.sources.map((s) => (
                                    <a
                                      key={s.url}
                                      href={s.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-xs hover:border-violet-500 border border-transparent transition-colors"
                                    >
                                      <div className="font-medium text-[var(--text-primary)] truncate">{s.title}</div>
                                      <div className="text-[var(--text-secondary)] truncate">{s.domain}</div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                            {msg.searchNote && (!msg.sources || msg.sources.length === 0) && (
                              <p className="text-xs text-[var(--text-secondary)]">{msg.searchNote}</p>
                            )}

                            {/* Message action bar */}
                            <div className="flex flex-wrap items-center gap-1 pt-1 text-[var(--text-secondary)]">
                              <button type="button" onClick={() => handleCopy(msg.content)} title="Salin" className="rounded-lg p-1.5 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSpeakMessage(msg)}
                                title={speakingMsgId === msg.id ? 'Henti suara' : 'Main suara'}
                                className={`rounded-lg p-1.5 hover:bg-[var(--bg-surface)] cursor-pointer ${speakingMsgId === msg.id ? 'text-violet-400' : 'hover:text-[var(--text-primary)]'}`}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const prevUser = activeChat?.messages
                                    .slice(0, activeChat.messages.findIndex((m) => m.id === msg.id))
                                    .reverse()
                                    .find((m) => m.role === 'user');
                                  if (prevUser) handleSendMessage(prevUser.content, { regenerate: true });
                                }}
                                title="Jana semula"
                                className="rounded-lg p-1.5 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'like')}
                                title="Suka"
                                className={`rounded-lg p-1.5 hover:bg-[var(--bg-surface)] cursor-pointer ${msg.feedback === 'like' ? 'text-violet-400' : 'hover:text-[var(--text-primary)]'}`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'dislike')}
                                title="Kurang tepat"
                                className={`rounded-lg p-1.5 hover:bg-[var(--bg-surface)] cursor-pointer ${msg.feedback === 'dislike' ? 'text-rose-400' : 'hover:text-[var(--text-primary)]'}`}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShareText('IMRAN AI', msg.content)}
                                title="Kongsi"
                                className="rounded-lg p-1.5 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Live streaming bubble */}
                  {isStreaming && (
                    <div className="flex gap-3 items-start">
                      <img
                        src={LOGO_URL}
                        alt="IMRAN AI"
                        className="h-7 w-7 rounded-lg object-cover shrink-0 mt-0.5 border border-violet-400/25"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        {streamingSteps.length > 0 && (
                          <div className="text-xs text-violet-300">
                            {deepThinking ? 'Sedang berfikir lebih dalam...' : 'Menyusun jawapan...'} ({streamingSteps.length} langkah)
                          </div>
                        )}
                        {streamingText ? (
                          <MarkdownRenderer content={streamingText} />
                        ) : (
                          <div className="flex items-center gap-1.5 py-2">
                            <span className="h-2 w-2 rounded-full bg-violet-400/80 imran-wave-bar" />
                            <span className="h-2 w-2 rounded-full bg-violet-400/80 imran-wave-bar" style={{ animationDelay: '0.15s' }} />
                            <span className="h-2 w-2 rounded-full bg-violet-400/80 imran-wave-bar" style={{ animationDelay: '0.3s' }} />
                          </div>
                        )}
                        {streamingSources.length > 0 && (
                          <p className="text-xs text-[var(--text-secondary)]">
                            Merujuk {streamingSources.length} sumber · {streamingSearchNote}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              )}
            </div>
          )}
        </main>

        {/* COMPOSER (Chat view) */}
        {section === 'chat' && !activeChat?.locked && (
          <div className="shrink-0 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)] to-transparent px-3 sm:px-5 pt-2 pb-safe">
            <div className="mx-auto w-full max-w-3xl space-y-2">
              {/* Pending attachments preview */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 px-1">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                    >
                      {att.previewDataUrl && <img src={att.previewDataUrl} alt={att.name} className="h-7 w-7 rounded object-cover" />}
                      <span className="max-w-[140px] truncate">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                        className="text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {editingMsgId && (
                <div className="flex items-center justify-between px-3 text-xs text-violet-300">
                  <span>Mengedit mesej pengguna</span>
                  <button type="button" onClick={() => { setEditingMsgId(null); setInput(''); }} className="hover:underline cursor-pointer">
                    Batal
                  </button>
                </div>
              )}

              {/* Hidden file pickers */}
              <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileAttach(f, 'image'); e.target.value = ''; }} />
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileAttach(f, 'image'); e.target.value = ''; }} />
              <input ref={fileInputRef} type="file" accept=".pdf,.txt,.md,.docx,.xlsx,.csv,.pptx,.json,.html,.css,.js,.ts,.py,.zip" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileAttach(f, 'document'); e.target.value = ''; }} />

              <div className="relative rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-lg shadow-black/20 focus-within:border-violet-500/70 transition-colors">
                {/* Plus Popover Menu */}
                {showPlusMenu && (
                  <div className="absolute bottom-full left-0 mb-2 w-60 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-2xl z-30">
                    {[
                      { icon: <Camera className="w-4 h-4" />, label: 'Kamera', onClick: () => cameraInputRef.current?.click() },
                      { icon: <ImageIcon className="w-4 h-4" />, label: 'Foto', onClick: () => photoInputRef.current?.click() },
                      { icon: <FileUp className="w-4 h-4" />, label: 'Fail (PDF, DOCX, XLSX, CSV...)', onClick: () => fileInputRef.current?.click() },
                      {
                        icon: <Puzzle className="w-4 h-4" />,
                        label: 'Kemahiran dalaman',
                        onClick: () => {
                          setShowPlusMenu(false);
                          setSection('customize');
                        },
                      },
                      {
                        icon: <SlidersHorizontal className="w-4 h-4" />,
                        label: 'Pilihan: Kuiz & Permainan',
                        onClick: () => {
                          setShowPlusMenu(false);
                          handleSendMessage('Buat satu kuiz interaktif untuk saya');
                        },
                      },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.onClick}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <span className="text-violet-400">{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={1}
                  placeholder="Tanya apa sahaja kepada IMRAN AI..."
                  className="w-full resize-none bg-transparent px-3 pt-2 pb-1 text-sm sm:text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none max-h-36"
                />

                <div className="flex items-center justify-between gap-2 px-1 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowPlusMenu((v) => !v)}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label="Tambah lampiran"
                      title="Tambah"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeepThinking((v) => !v)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        deepThinking
                          ? 'bg-violet-600/25 text-violet-300 border border-violet-500/50'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Brain className="w-3.5 h-3.5" />
                      <span>Berfikir lebih dalam</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={toggleDictation}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                        dictating
                          ? 'bg-violet-600 text-white'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                      }`}
                      aria-label="Mikrofon"
                      title="Mikrofon"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLiveVoiceOpen(true)}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-violet-300 cursor-pointer"
                      aria-label="Live Voice"
                      title="Live Voice"
                    >
                      <AudioLines className="w-4 h-4" />
                    </button>
                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={() => abortRef.current?.abort()}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                        aria-label="Henti"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!input.trim() && attachments.length === 0}
                        onClick={() => handleSendMessage()}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-600 text-white disabled:opacity-35 hover:bg-violet-500 transition-colors cursor-pointer"
                        aria-label="Hantar mesej"
                      >
                        <ArrowUp className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-center text-[11px] text-[var(--text-secondary)]/75 pb-1">
                IMRAN AI · Enjin bebas sendiri tanpa API AI pihak ketiga · Carian web automatik sentiasa aktif
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Live Voice Overlay */}
      {user && (
        <LiveVoiceOverlay
          open={liveVoiceOpen}
          onClose={() => {
            activeVoiceQueueRef.current?.stop();
            activeVoiceQueueRef.current = null;
            setLiveSyncState(null);
            setLiveVoiceOpen(false);
          }}
          voiceSettings={user.voiceSettings}
          onUpdateVoice={async (vs) => {
            const res = await apiFetch<{ user: UserProfile }>('/api/account/profile', {
              method: 'PATCH',
              body: JSON.stringify({ voiceSettings: vs }),
            });
            setUser(res.user);
          }}
          isAiSpeaking={isStreaming || Boolean(liveSyncState?.isSpeaking)}
          liveTranscript={liveTranscript}
          syncState={liveSyncState}
          onSendLiveMessage={(text, done) => {
            activeVoiceQueueRef.current?.stop();
            const queue = new StreamingVoiceQueue(
              () => user.voiceSettings,
              (st) => setLiveSyncState(st)
            );
            activeVoiceQueueRef.current = queue;
            handleSendMessage(text, { voiceQueue: queue, onComplete: done });
          }}
        />
      )}

      {/* Long-press mobile context sheet */}
      {contextMsg && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setContextMsg(null)}>
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 space-y-1" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
            <button type="button" onClick={() => { handleCopy(contextMsg.content); setContextMsg(null); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-[var(--bg-elevated)] cursor-pointer">
              <Copy className="w-4 h-4" /> Salin teks
            </button>
            <button type="button" onClick={() => { handleShareText('IMRAN AI', contextMsg.content); setContextMsg(null); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-[var(--bg-elevated)] cursor-pointer">
              <Share2 className="w-4 h-4" /> Kongsi mesej
            </button>
            {contextMsg.role === 'assistant' && (
              <button type="button" onClick={() => { handleSpeakMessage(contextMsg); setContextMsg(null); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-[var(--bg-elevated)] cursor-pointer">
                <Volume2 className="w-4 h-4" /> Mainkan suara
              </button>
            )}
            <button type="button" onClick={() => setContextMsg(null)} className="w-full rounded-xl py-2.5 text-sm text-[var(--text-secondary)] cursor-pointer">
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Lock / Unlock modal */}
      {showLockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleLockOrUnlock} className="w-full max-w-sm rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h3 className="font-display text-base font-semibold">
              {lockMode === 'lock' ? 'Kunci Sembang Dengan PIN' : 'Masukkan PIN Untuk Buka'}
            </h3>
            <input
              type="password"
              value={lockPinInput}
              onChange={(e) => setLockPinInput(e.target.value)}
              placeholder="PIN (minimum 4 aksara)"
              autoFocus
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowLockModal(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm cursor-pointer">
                Batal
              </button>
              <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer">
                {lockMode === 'lock' ? 'Kunci' : 'Buka Kunci'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign project modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="font-display text-base font-semibold">Tambah Pada Projek</h3>
            <div className="space-y-1.5">
              <button type="button" onClick={() => handleAssignProject(null)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--bg-elevated)] cursor-pointer">
                <span>Tiada projek</span>
                {activeChat?.projectId === null && <Check className="w-4 h-4 text-violet-400" />}
              </button>
              {projects.map((p) => (
                <button key={p.id} type="button" onClick={() => handleAssignProject(p.id)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-[var(--bg-elevated)] cursor-pointer">
                  <span>{p.name}</span>
                  {activeChat?.projectId === p.id && <Check className="w-4 h-4 text-violet-400" />}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setShowProjectModal(false)} className="w-full rounded-xl border border-[var(--border-subtle)] py-2 text-xs cursor-pointer">
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Uploaded files modal */}
      {showFilesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="font-display text-base font-semibold">Fail Muat Naik Dalam Sembang Ini</h3>
            {chatAttachments.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada fail atau gambar dimuat naik dalam perbualan ini.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {chatAttachments.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 rounded-xl bg-[var(--bg-elevated)] p-2.5 text-xs">
                    {a.previewDataUrl && <img src={a.previewDataUrl} alt={a.name} className="h-9 w-9 rounded object-cover" />}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{a.name}</div>
                      <div className="text-[var(--text-secondary)]">{Math.max(1, Math.round(a.size / 1024))} KB</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setShowFilesModal(false)} className="w-full rounded-xl border border-[var(--border-subtle)] py-2 text-xs cursor-pointer">
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Animated colorful screen-edge glow (active during floating assistant or Live Voice) */}
      <EdgeGlowFrame
        active={liveVoiceOpen || (assistantOpen && !assistantMinimized)}
        styleMode={glowStyle}
        intensity={liveVoiceOpen || isStreaming ? 'bright' : 'normal'}
      />

      {/* Draggable Floating Assistant Window (Message, Live Voice, Image Gen) */}
      <AssistantOverlay
        open={assistantOpen}
        minimized={assistantMinimized}
        glowStyle={glowStyle}
        onChangeGlowStyle={setGlowStyle}
        onOpen={() => {
          setAssistantOpen(true);
          setAssistantMinimized(false);
        }}
        onMinimize={() => setAssistantMinimized(true)}
        onClose={() => {
          setAssistantOpen(false);
          setAssistantMinimized(false);
        }}
        onOpenLiveVoice={() => setLiveVoiceOpen(true)}
        onOpenQuickSettings={() => setQuickSettingsOpen(true)}
        onOpenPermissionModal={(pending) => {
          setPendingDeviceQuery(pending || null);
          setPermModalOpen(true);
        }}
        getDeviceContextIfNeeded={getDeviceContextIfNeeded}
        onNotify={notify}
      />

      {/* Android Phone & TV Quick Settings Panel Drawer */}
      <QuickSettingsDrawer
        open={quickSettingsOpen}
        onClose={() => setQuickSettingsOpen(false)}
        assistantOpen={assistantOpen}
        onToggleAssistant={() => {
          if (assistantOpen && !assistantMinimized) {
            setAssistantOpen(false);
            setAssistantMinimized(false);
          } else {
            setAssistantOpen(true);
            setAssistantMinimized(false);
          }
        }}
        glowStyle={glowStyle}
        onCycleGlowStyle={cycleGlowStyle}
        tvMode={tvMode}
        onToggleTvMode={() => setTvMode((v) => !v)}
        theme={user?.theme || 'dark'}
        onToggleTheme={() => handleToggleTheme(user?.theme === 'dark' ? 'light' : 'dark')}
        permissions={devicePermissions}
        onOpenPermissions={() => {
          setPendingDeviceQuery(null);
          setPermModalOpen(true);
        }}
        onOpenLiveVoice={() => setLiveVoiceOpen(true)}
        onNotify={notify}
      />

      {/* Explicit Device Data Permission Consent Modal */}
      <DevicePermissionModal
        open={permModalOpen}
        permissions={devicePermissions}
        pendingQuery={pendingDeviceQuery}
        onClose={() => {
          const declined = pendingDeviceQuery;
          setPermModalOpen(false);
          setPendingDeviceQuery(null);
          if (declined) {
            notify('Izin ditolak — IMRAN AI tidak akan membaca data peranti awak.');
          }
        }}
        onSave={(nextPerms, retryPending) => {
          const saved = saveDevicePermissions(nextPerms);
          setDevicePermissions(saved);
          const qToRetry = pendingDeviceQuery;
          setPermModalOpen(false);
          setPendingDeviceQuery(null);
          notify('Tetapan izin data peranti disimpan.');
          if (retryPending && qToRetry) {
            handleSendMessage(qToRetry, {
              skipPermPrompt: true,
              permsOverride: saved,
            });
          }
        }}
      />

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-24 right-4 z-50 max-w-sm rounded-xl border border-violet-400/30 bg-[#171326]/95 px-4 py-2.5 text-xs font-medium text-violet-100 shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
