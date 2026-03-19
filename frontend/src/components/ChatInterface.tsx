import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { monitorApi } from '../api/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ExtractedIntent {
  target?: string;
  keywords?: string[];
  platforms?: string[];
  duration?: number;
  description?: string;
}

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '你好！我是 Paradise AI 助手。告诉我你想追踪什么信息，我会帮你设置智能监控。\n\n例如：\n• "帮我盯着马斯克最近的重要推文"\n• "追踪 AI 领域最新的融资消息"\n• "监控 OpenAI 的产品更新"',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const analyzeIntent = async (userMessage: string): Promise<ExtractedIntent> => {
    // 这里应该调用 GPT-5.2 来分析用户意图
    // 暂时用简单的关键词匹配
    const intent: ExtractedIntent = {};

    // 提取目标人物/公司
    if (userMessage.includes('马斯克') || userMessage.includes('Musk')) {
      intent.target = '马斯克';
      intent.keywords = ['Elon Musk', 'Tesla', 'SpaceX', 'xAI'];
      intent.platforms = ['twitter'];
    } else if (userMessage.includes('OpenAI') || userMessage.includes('GPT')) {
      intent.target = 'OpenAI';
      intent.keywords = ['OpenAI', 'GPT', 'ChatGPT', 'Sam Altman'];
      intent.platforms = ['twitter', 'reddit', 'hackernews'];
    } else if (userMessage.includes('融资') || userMessage.includes('投资')) {
      intent.target = 'AI 融资';
      intent.keywords = ['AI funding', 'AI investment', 'venture capital', 'Series A', 'Series B'];
      intent.platforms = ['hackernews', 'reddit'];
    } else {
      // 通用处理
      const words = userMessage.split(/\s+/);
      intent.keywords = words.filter(w => w.length > 2);
      intent.platforms = ['github', 'reddit', 'hackernews'];
    }

    // 提取时间周期
    if (userMessage.includes('每天') || userMessage.includes('daily')) {
      intent.duration = 240; // 10天，每天检查
    } else if (userMessage.includes('实时') || userMessage.includes('随时')) {
      intent.duration = 24; // 1天，每2.4小时检查
    } else {
      intent.duration = 168; // 7天，每16.8小时检查
    }

    return intent;
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // 分析用户意图
      const intent = await analyzeIntent(input);

      // 生成确认消息
      let confirmMessage = `好的！我理解了，你想要：\n\n`;
      confirmMessage += `📍 **监控目标**: ${intent.target || '相关话题'}\n`;
      confirmMessage += `🔍 **关键词**: ${intent.keywords?.join(', ')}\n`;
      confirmMessage += `🌐 **数据源**: ${intent.platforms?.join(', ')}\n`;
      confirmMessage += `⏰ **监控周期**: ${intent.duration}小时（${(intent.duration! / 10).toFixed(1)}小时检查一次）\n\n`;
      confirmMessage += `正在为你创建智能监控任务...`;

      const assistantMessage1: Message = {
        role: 'assistant',
        content: confirmMessage,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage1]);

      // 创建监控任务
      const monitorData = {
        name: intent.target || '自定义监控',
        description: `根据对话创建：${input}`,
        keywords: intent.keywords || [],
        platforms: intent.platforms || [],
        total_duration_hours: intent.duration || 168,
      };

      const response = await monitorApi.create(monitorData);

      // 成功消息
      const successMessage: Message = {
        role: 'assistant',
        content: `✅ 监控任务已创建成功！\n\n**任务 ID**: ${response.data.id}\n**状态**: 运行中\n**下次检查**: ${new Date(response.data.started_at!).toLocaleString('zh-CN')}\n\n我会在发现重要信息时通知你。你可以随时问我"最新进展如何？"`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, successMessage]);
    } catch (error: any) {
      const errorMessage: Message = {
        role: 'assistant',
        content: `❌ 抱歉，创建监控任务时出错了：${error.response?.data?.detail || error.message}\n\n请重新描述你的需求，我会再次尝试。`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Paradise AI</h1>
            <p className="text-sm text-gray-400">智能信息追踪助手</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-800 text-gray-200'
              }`}
            >
              <div className="whitespace-pre-wrap">{message.content}</div>
              <div
                className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-primary-200' : 'text-gray-500'
                }`}
              >
                {message.timestamp.toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-2xl px-4 py-3">
              <Loader2 size={20} className="text-primary-400 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-slate-800 border-t border-slate-700 px-6 py-4">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="告诉我你想追踪什么..."
            className="flex-1 bg-slate-700 text-white rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={1}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-primary-600 text-white rounded-xl px-6 py-3 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
        <div className="text-xs text-gray-500 mt-2">
          按 Enter 发送，Shift + Enter 换行
        </div>
      </div>
    </div>
  );
};
