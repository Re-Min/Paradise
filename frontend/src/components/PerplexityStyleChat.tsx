import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Search, TrendingUp, Zap, Globe } from 'lucide-react';
import { monitorApi } from '../api/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{ title: string; url: string }>;
}

export const PerplexityStyleChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions] = useState([
    '追踪马斯克最新动态',
    '监控 AI 领域融资信息',
    '关注 OpenAI 产品更新',
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // 分析意图
      const intent = analyzeIntent(input);

      // 模拟思考延迟
      await new Promise((resolve) => setTimeout(resolve, 800));

      const responseContent = `我已经为你设置了智能监控任务。

**监控目标**: ${intent.target}

**追踪关键词**: ${intent.keywords.join('、')}

**数据来源**: ${intent.platforms.map(p => {
        const names: Record<string, string> = {
          github: 'GitHub',
          reddit: 'Reddit',
          hackernews: 'Hacker News',
          twitter: 'Twitter/X'
        };
        return names[p] || p;
      }).join('、')}

**监控周期**: ${intent.duration} 小时（每 ${(intent.duration / 10).toFixed(1)} 小时检查一次）

系统将自动抓取相关信息，使用 GPT-5.2 进行智能分析，并在发现重要动态时通知你。`;

      const assistantMessage: Message = {
        role: 'assistant',
        content: responseContent,
        timestamp: new Date(),
        sources: [
          { title: 'GitHub API', url: 'https://api.github.com' },
          { title: 'Hacker News', url: 'https://news.ycombinator.com' },
        ],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // 创建监控任务
      await monitorApi.create({
        name: intent.target,
        description: `通过对话创建：${input}`,
        keywords: intent.keywords,
        platforms: intent.platforms,
        total_duration_hours: intent.duration,
      });
    } catch (error: any) {
      const errorMessage: Message = {
        role: 'assistant',
        content: `抱歉，创建监控任务时出现错误：${error.message}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const analyzeIntent = (text: string) => {
    if (text.includes('马斯克') || text.includes('Musk')) {
      return {
        target: '马斯克动态监控',
        keywords: ['Elon Musk', 'Tesla', 'SpaceX', 'xAI'],
        platforms: ['twitter', 'hackernews'],
        duration: 168,
      };
    }
    if (text.includes('融资') || text.includes('投资')) {
      return {
        target: 'AI 融资信息追踪',
        keywords: ['AI funding', 'venture capital', 'Series A', 'investment'],
        platforms: ['hackernews', 'reddit'],
        duration: 168,
      };
    }
    if (text.includes('OpenAI') || text.includes('GPT')) {
      return {
        target: 'OpenAI 动态监控',
        keywords: ['OpenAI', 'GPT', 'ChatGPT', 'Sam Altman'],
        platforms: ['twitter', 'hackernews', 'reddit'],
        duration: 168,
      };
    }
    return {
      target: '自定义监控',
      keywords: text.split(/\s+/).filter((w) => w.length > 2).slice(0, 4),
      platforms: ['github', 'reddit', 'hackernews'],
      duration: 168,
    };
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#202222] text-[#ECECEC]">
      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#202222]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#20808D] flex items-center justify-center">
              <Search className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold">Paradise</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-sm text-[#9B9C9E] hover:text-[#ECECEC] transition-colors">
              Dashboard
            </button>
            <button className="px-4 py-2 bg-[#20808D] hover:bg-[#2A9AA8] text-white text-sm font-medium rounded-lg transition-colors">
              Pro
            </button>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="pt-20 pb-32">
        <div className="max-w-3xl mx-auto px-6">
          {messages.length === 0 ? (
            /* 欢迎屏幕 */
            <div className="py-20">
              <div className="text-center mb-12">
                <h1 className="text-4xl font-semibold mb-4">
                  你想追踪什么信息？
                </h1>
                <p className="text-[#9B9C9E] text-lg">
                  告诉我，我会为你设置智能监控
                </p>
              </div>

              {/* 建议卡片 */}
              <div className="grid grid-cols-1 gap-3 mb-8">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="p-4 bg-[#2C2D2D] hover:bg-[#3A3B3B] rounded-xl text-left transition-all group border border-transparent hover:border-[#20808D]/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#20808D]/10 flex items-center justify-center group-hover:bg-[#20808D]/20 transition-colors">
                        {idx === 0 && <TrendingUp className="w-5 h-5 text-[#20808D]" />}
                        {idx === 1 && <Zap className="w-5 h-5 text-[#20808D]" />}
                        {idx === 2 && <Globe className="w-5 h-5 text-[#20808D]" />}
                      </div>
                      <span className="text-[#ECECEC] group-hover:text-white transition-colors">
                        {suggestion}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* 特性展示 */}
              <div className="grid grid-cols-3 gap-4 mt-12">
                {[
                  { label: '实时追踪', desc: '持续监控' },
                  { label: 'AI 分析', desc: 'GPT-5.2' },
                  { label: '智能通知', desc: '重要提醒' },
                ].map((feature, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-sm font-medium text-[#ECECEC] mb-1">
                      {feature.label}
                    </div>
                    <div className="text-xs text-[#9B9C9E]">{feature.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* 对话消息 */
            <div className="space-y-8 py-8">
              {messages.map((message, index) => (
                <div key={index} className="space-y-3">
                  {message.role === 'user' ? (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#3A3B3B] flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium">你</span>
                      </div>
                      <div className="flex-1">
                        <div className="text-[#ECECEC] leading-relaxed">
                          {message.content}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#20808D] flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="prose prose-invert max-w-none">
                          <div className="text-[#ECECEC] leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </div>
                        </div>
                        {message.sources && message.sources.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {message.sources.map((source, idx) => (
                              <a
                                key={idx}
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 bg-[#2C2D2D] hover:bg-[#3A3B3B] rounded-md text-xs text-[#9B9C9E] hover:text-[#ECECEC] transition-colors"
                              >
                                <span className="w-4 h-4 rounded bg-[#20808D]/20 flex items-center justify-center text-[10px] text-[#20808D] font-medium">
                                  {idx + 1}
                                </span>
                                {source.title}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#20808D] flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-white animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-[#9B9C9E]">
                      <div className="w-2 h-2 rounded-full bg-[#9B9C9E] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 rounded-full bg-[#9B9C9E] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 rounded-full bg-[#9B9C9E] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* 固定底部输入框 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#202222]/80 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-3xl mx-auto px-6 py-6">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="询问任何信息追踪需求..."
              className="w-full bg-[#3A3B3B] border border-white/10 rounded-xl px-4 py-3 pr-12 text-[#ECECEC] placeholder-[#9B9C9E] resize-none focus:outline-none focus:border-[#20808D] transition-colors text-[15px] leading-6"
              rows={1}
              style={{
                minHeight: '48px',
                maxHeight: '200px',
              }}
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-2 bottom-2 w-8 h-8 rounded-lg bg-[#20808D] hover:bg-[#2A9AA8] disabled:bg-[#3A3B3B] disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-3 text-xs text-[#9B9C9E]">
            <span>按 Enter 发送，Shift + Enter 换行</span>
            <span>由 GPT-5.2 驱动</span>
          </div>
        </div>
      </div>
    </div>
  );
};
