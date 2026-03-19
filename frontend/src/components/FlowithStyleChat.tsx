import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, TrendingUp, Activity, Zap, Brain } from 'lucide-react';
import { monitorApi } from '../api/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  thinking?: boolean;
}

interface ThinkingNode {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'complete';
}

export const FlowithStyleChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingNodes, setThinkingNodes] = useState<ThinkingNode[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 背景粒子动画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
    }> = [];

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2,
      });
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const simulateThinking = async () => {
    const nodes: ThinkingNode[] = [
      { id: '1', label: '理解意图', status: 'pending' },
      { id: '2', label: '提取关键词', status: 'pending' },
      { id: '3', label: '选择数据源', status: 'pending' },
      { id: '4', label: '配置监控', status: 'pending' },
    ];

    setThinkingNodes(nodes);

    for (let i = 0; i < nodes.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setThinkingNodes((prev) =>
        prev.map((node, idx) => ({
          ...node,
          status: idx === i ? 'active' : idx < i ? 'complete' : 'pending',
        }))
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
    setThinkingNodes((prev) => prev.map((node) => ({ ...node, status: 'complete' })));
  };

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

    // 显示思考过程
    await simulateThinking();

    try {
      // 简单的意图识别
      const intent = analyzeIntent(input);

      const thinkingMessage: Message = {
        role: 'assistant',
        content: '正在分析你的需求...',
        timestamp: new Date(),
        thinking: true,
      };

      setMessages((prev) => [...prev, thinkingMessage]);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const confirmMessage = `✨ 我理解了！\n\n📍 **监控目标**: ${intent.target}\n🔍 **关键词**: ${intent.keywords.join(', ')}\n🌐 **数据源**: ${intent.platforms.join(', ')}\n⏰ **周期**: ${intent.duration}小时\n\n正在创建智能监控...`;

      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          role: 'assistant',
          content: confirmMessage,
          timestamp: new Date(),
        },
      ]);

      // 创建监控
      const response = await monitorApi.create({
        name: intent.target,
        description: `通过对话创建：${input}`,
        keywords: intent.keywords,
        platforms: intent.platforms,
        total_duration_hours: intent.duration,
      });

      const successMessage = `🎉 监控任务创建成功！\n\n**任务 ID**: #${response.data.id}\n**状态**: 🟢 运行中\n**下次检查**: ${new Date(response.data.started_at!).toLocaleString('zh-CN')}\n\n我会持续追踪并在发现重要信息时通知你。`;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: successMessage,
          timestamp: new Date(),
        },
      ]);
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `❌ 创建失败：${error.message}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      setThinkingNodes([]);
    }
  };

  const analyzeIntent = (text: string) => {
    if (text.includes('马斯克') || text.includes('Musk')) {
      return {
        target: '马斯克动态',
        keywords: ['Elon Musk', 'Tesla', 'SpaceX'],
        platforms: ['twitter', 'hackernews'],
        duration: 168,
      };
    }
    return {
      target: '自定义监控',
      keywords: text.split(/\s+/).filter((w) => w.length > 2).slice(0, 3),
      platforms: ['github', 'reddit', 'hackernews'],
      duration: 168,
    };
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] overflow-hidden">
      {/* 背景画布 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: 0.4 }}
      />

      {/* 背景渐变 */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 via-transparent to-blue-900/10" />

      {/* 主容器 */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between px-8 py-6 backdrop-blur-xl bg-white/5 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Paradise AI</h1>
              <p className="text-sm text-gray-400">智能信息追踪助手</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Activity className="w-4 h-4 text-green-400" />
                <span>系统运行中</span>
              </div>
            </div>
          </div>
        </div>

        {/* 消息区域 */}
        <div className="flex-1 overflow-y-auto px-8 py-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {messages.length === 0 && (
              <div className="text-center py-20 space-y-8">
                <div className="inline-block">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mb-6 animate-pulse">
                    <Sparkles className="w-12 h-12 text-white" />
                  </div>
                </div>
                <h2 className="text-4xl font-bold text-white mb-4">
                  开始你的智能监控之旅
                </h2>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                  告诉我你想追踪什么信息，我会为你设置智能监控
                </p>

                <div className="grid grid-cols-3 gap-4 mt-12 max-w-3xl mx-auto">
                  {[
                    { icon: TrendingUp, text: '追踪行业趋势', color: 'from-purple-500 to-pink-500' },
                    { icon: Zap, text: '监控关键人物', color: 'from-blue-500 to-cyan-500' },
                    { icon: Activity, text: '发现投资机会', color: 'from-green-500 to-emerald-500' },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                      <p className="text-gray-300">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-[80%] ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white'
                      : 'bg-white/5 backdrop-blur-xl border border-white/10 text-gray-100'
                  } rounded-3xl px-6 py-4 shadow-2xl`}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  <div
                    className={`text-xs mt-2 ${
                      message.role === 'user' ? 'text-purple-200' : 'text-gray-500'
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

            {/* 思考节点可视化 */}
            {thinkingNodes.length > 0 && (
              <div className="flex justify-start">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl px-6 py-6 max-w-md">
                  <div className="flex items-center gap-2 mb-4">
                    <Brain className="w-5 h-5 text-purple-400 animate-pulse" />
                    <span className="text-gray-300 font-medium">AI 思考中...</span>
                  </div>
                  <div className="space-y-3">
                    {thinkingNodes.map((node) => (
                      <div key={node.id} className="flex items-center gap-3">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            node.status === 'complete'
                              ? 'bg-green-400'
                              : node.status === 'active'
                              ? 'bg-purple-400 animate-pulse'
                              : 'bg-gray-600'
                          }`}
                        />
                        <span
                          className={`text-sm ${
                            node.status === 'complete'
                              ? 'text-green-400'
                              : node.status === 'active'
                              ? 'text-purple-400'
                              : 'text-gray-500'
                          }`}
                        >
                          {node.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 输入区域 */}
        <div className="px-8 py-6 backdrop-blur-xl bg-white/5 border-t border-white/10">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="描述你想追踪的信息..."
                className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-6 py-4 pr-14 text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                rows={1}
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-purple-500/50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                ) : (
                  <Send className="w-5 h-5 text-white" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              按 Enter 发送 · Shift + Enter 换行
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};
