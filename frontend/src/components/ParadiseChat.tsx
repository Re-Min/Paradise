import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, TrendingUp, Zap, Globe, Loader2, ArrowRight, Check, Circle, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { monitorApi, api } from '../api/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{ name: string; platform: string }>;
  thinking?: boolean;
}

interface ThinkStep {
  label: string;
  status: 'pending' | 'active' | 'done';
}

export const ParadiseChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<ThinkStep[]>([]);
  const [inputFocused, setInputFocused] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = [
    { icon: TrendingUp, text: '追踪马斯克最新动态', sub: 'Twitter · HackerNews' },
    { icon: Zap, text: '监控 AI 领域融资信息', sub: 'Reddit · HackerNews' },
    { icon: Globe, text: '关注 OpenAI 产品更新', sub: 'GitHub · Twitter · Reddit' },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, steps]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  // 自动调整输入框高度
  const adjustHeight = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, []);

  const platformLabel: Record<string, string> = { github: 'GitHub', reddit: 'Reddit', hackernews: 'Hacker News', twitter: 'Twitter/X' };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    const newUserMsg: Message = { role: 'user', content: text, timestamp: new Date() };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    if (inputRef.current) inputRef.current.style.height = 'auto';

    try {
      const chatHistory = updatedMessages.map(m => ({ role: m.role, content: m.content }));
      const { data } = await api.post('/api/chat/', { messages: chatHistory });

      // Clean reply: remove JSON block from display text
      let displayReply = data.reply.replace(/```json\s*\{.*?\}\s*```/s, '').trim();

      setMessages(prev => [...prev, {
        role: 'assistant', content: displayReply, timestamp: new Date(),
      }]);

      // If AI returned monitor creation data, auto-create it
      if (data.monitor_data?.action === 'create_monitor') {
        const md = data.monitor_data;
        await monitorApi.create({
          name: md.name,
          description: md.description || '',
          keywords: md.keywords,
          platforms: md.platforms,
          total_duration_hours: md.total_duration_hours,
        });
      }
    } catch (err: any) {
      setMessages(prev => [...prev, {
        role: 'assistant', content: `连接失败：${err.message}`, timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
      setSteps([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const navigate = useNavigate();
  const Icon = ({ children }: { children: React.ReactNode }) => children;
  const hasMessages = messages.length > 0;

  return (
    <div className="relative h-screen flex flex-col overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[40%] -left-[20%] w-[60%] h-[60%] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #8b5cf6, transparent 70%)' }} />
        <div className="absolute -bottom-[30%] -right-[20%] w-[50%] h-[50%] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)' }} />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 h-14 border-b"
        style={{ borderColor: 'var(--border-subtle)', background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}>
            <span className="text-white text-xs font-bold">P</span>
          </div>
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Paradise</span>
        </div>
        <button onClick={() => navigate('/dashboard')}
          className="text-xs px-3 py-1.5 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}>
          Dashboard
        </button>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        {!hasMessages ? (
          <WelcomeScreen suggestions={suggestions} onSuggestion={handleSuggestion} />
        ) : (
          <MessageList messages={messages} steps={steps} loading={loading} messagesEndRef={messagesEndRef} platformLabel={platformLabel} />
        )}
      </div>

      {/* Input area */}
      <InputArea
        input={input}
        setInput={setInput}
        loading={loading}
        inputFocused={inputFocused}
        setInputFocused={setInputFocused}
        inputRef={inputRef}
        adjustHeight={adjustHeight}
        handleKeyDown={handleKeyDown}
        handleSend={handleSend}
        hasMessages={hasMessages}
      />
    </div>
  );
};

/* ── Welcome Screen ── */
const WelcomeScreen: React.FC<{
  suggestions: Array<{ icon: any; text: string; sub: string }>;
  onSuggestion: (t: string) => void;
}> = ({ suggestions, onSuggestion }) => (
  <div className="flex flex-col items-center justify-center min-h-full px-6 py-20">
    <div className="animate-fade-up text-center max-w-xl">
      <h1 className="font-serif text-4xl font-medium tracking-tight mb-3"
        style={{ color: 'var(--text-primary)' }}>
        What do you want to track?
      </h1>
      <p className="text-sm mb-12" style={{ color: 'var(--text-secondary)' }}>
        Describe any topic, person, or trend — Paradise will monitor it across platforms.
      </p>
    </div>

    <div className="grid gap-3 w-full max-w-lg animate-fade-up" style={{ animationDelay: '0.15s' }}>
      {suggestions.map((s, i) => (
        <button key={i} onClick={() => onSuggestion(s.text)}
          className="group flex items-center gap-4 px-5 py-4 rounded-2xl text-left transition-all duration-200"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-hover)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--accent-dim)' }}>
            <s.icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{s.text}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{s.sub}</div>
          </div>
          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--text-secondary)' }} />
        </button>
      ))}
    </div>
  </div>
);

/* ── Message List ── */
const MessageList: React.FC<{
  messages: Message[];
  steps: ThinkStep[];
  loading: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  platformLabel: Record<string, string>;
}> = ({ messages, steps, loading, messagesEndRef, platformLabel }) => (
  <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
    {messages.map((m, i) => (
      <div key={i} className="animate-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
        {m.role === 'user' ? (
          <UserBubble content={m.content} />
        ) : (
          <AssistantBubble content={m.content} sources={m.sources} platformLabel={platformLabel} />
        )}
      </div>
    ))}

    {/* Thinking steps */}
    {steps.length > 0 && <ThinkingSteps steps={steps} />}

    <div ref={messagesEndRef as any} />
  </div>
);

/* ── User Bubble ── */
const UserBubble: React.FC<{ content: string }> = ({ content }) => (
  <div className="flex justify-end">
    <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-br-md text-sm"
      style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--text-primary)', border: '1px solid rgba(139,92,246,0.2)' }}>
      {content}
    </div>
  </div>
);

/* ── Assistant Bubble ── */
const AssistantBubble: React.FC<{
  content: string;
  sources?: Array<{ name: string; platform: string }>;
  platformLabel: Record<string, string>;
}> = ({ content, sources }) => (
  <div className="space-y-3">
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-lg shrink-0 mt-0.5 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}>
        <span className="text-white text-[10px] font-bold">P</span>
      </div>
      <div className="flex-1 min-w-0 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
        {content.split('\n').map((line, i) => {
          if (line.startsWith('**') && line.endsWith('**'))
            return <div key={i} className="font-medium mt-3 mb-1" style={{ color: 'var(--accent)' }}>{line.replace(/\*\*/g, '')}</div>;
          if (line.startsWith('**'))
            return <div key={i} className="font-medium mt-3 mb-1">{line.replace(/\*\*/g, '')}</div>;
          if (!line.trim()) return <div key={i} className="h-2" />;
          return <div key={i}>{line}</div>;
        })}
      </div>
    </div>
    {sources && sources.length > 0 && (
      <div className="flex gap-2 ml-9 flex-wrap">
        {sources.map((s, i) => (
          <span key={i} className="text-[11px] px-2 py-1 rounded-md"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>
            {s.name}
          </span>
        ))}
      </div>
    )}
  </div>
);

/* ── Thinking Steps ── */
const ThinkingSteps: React.FC<{ steps: ThinkStep[] }> = ({ steps }) => (
  <div className="animate-fade-up ml-9 p-4 rounded-xl"
    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
    <div className="flex items-center gap-2 mb-3">
      <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: 'var(--accent)' }} />
      <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Processing</span>
    </div>
    <div className="space-y-2">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-2.5">
          {s.status === 'done' ? (
            <Check className="w-3.5 h-3.5" style={{ color: '#22c55e' }} />
          ) : s.status === 'active' ? (
            <Circle className="w-3.5 h-3.5 animate-pulse-soft" style={{ color: 'var(--accent)' }} />
          ) : (
            <Circle className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
          )}
          <span className="text-xs" style={{
            color: s.status === 'done' ? '#22c55e' : s.status === 'active' ? 'var(--accent)' : 'var(--text-muted)'
          }}>{s.label}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ── Input Area ── */
const InputArea: React.FC<{
  input: string; setInput: (v: string) => void;
  loading: boolean; inputFocused: boolean; setInputFocused: (v: boolean) => void;
  inputRef: React.RefObject<HTMLTextAreaElement>;
  adjustHeight: () => void; handleKeyDown: (e: React.KeyboardEvent) => void;
  handleSend: () => void; hasMessages: boolean;
}> = (p) => (
  <div className="relative z-10 px-6 pb-6 pt-3" style={{
    background: p.hasMessages ? 'rgba(10,10,15,0.9)' : 'transparent',
    backdropFilter: p.hasMessages ? 'blur(20px)' : 'none',
    borderTop: p.hasMessages ? '1px solid var(--border-subtle)' : 'none',
  }}>
    <div className="max-w-2xl mx-auto">
      <div className="relative rounded-2xl transition-all duration-200" style={{
        background: 'var(--bg-surface)',
        border: `1px solid ${p.inputFocused ? 'rgba(139,92,246,0.3)' : 'var(--border-subtle)'}`,
        boxShadow: p.inputFocused ? '0 0 0 3px rgba(139,92,246,0.08)' : 'none',
      }}>
        <textarea
          ref={p.inputRef as any}
          value={p.input}
          onChange={e => { p.setInput(e.target.value); p.adjustHeight(); }}
          onKeyDown={p.handleKeyDown}
          onFocus={() => p.setInputFocused(true)}
          onBlur={() => p.setInputFocused(false)}
          placeholder="Describe what you want to track..."
          disabled={p.loading} rows={1}
          className="w-full bg-transparent px-4 py-3.5 pr-12 text-sm resize-none focus:outline-none"
          style={{ color: 'var(--text-primary)', minHeight: '48px', maxHeight: '160px' }}
        />
        <button onClick={p.handleSend} disabled={p.loading || !p.input.trim()}
          className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
          style={{ background: p.input.trim() ? 'var(--accent)' : 'var(--bg-surface-hover)' }}>
          {p.loading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-3.5 h-3.5 text-white" />}
        </button>
      </div>
      <div className="flex justify-between mt-2 px-1">
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Enter to send · Shift+Enter newline</span>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Powered by GPT-5.2</span>
      </div>
    </div>
  </div>
);
