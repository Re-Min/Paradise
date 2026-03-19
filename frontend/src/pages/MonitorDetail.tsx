import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { monitorApi, taskApi, reportApi, Monitor, Task, Report } from '../api/client';
import { ArrowLeft, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const MonitorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [id]);

  const loadData = async () => {
    if (!id) return;

    try {
      const [monitorRes, tasksRes, reportsRes] = await Promise.all([
        monitorApi.get(parseInt(id)),
        taskApi.listByMonitor(parseInt(id)),
        reportApi.listByMonitor(parseInt(id)),
      ]);

      setMonitor(monitorRes.data);
      setTasks(tasksRes.data);
      setReports(reportsRes.data);

      if (reportsRes.data.length > 0 && !selectedReport) {
        setSelectedReport(reportsRes.data[0]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTaskStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} className="text-green-400" />;
      case 'running': return <Loader size={16} className="text-blue-400 animate-spin" />;
      case 'failed': return <XCircle size={16} className="text-red-400" />;
      default: return <Clock size={16} className="text-gray-400" />;
    }
  };

  const sentimentData = reports.map((report, idx) => ({
    checkpoint: idx + 1,
    sentiment: report.sentiment_score || 0.5,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!monitor) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-white text-xl">Monitor not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        <div className="bg-slate-800 rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">{monitor.name}</h1>
          {monitor.description && (
            <p className="text-gray-400 mb-4">{monitor.description}</p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div>
              <div className="text-gray-400 text-sm">Status</div>
              <div className="text-white font-medium capitalize">{monitor.status}</div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">Duration</div>
              <div className="text-white font-medium">{monitor.total_duration_hours}h</div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">Interval</div>
              <div className="text-white font-medium">{monitor.interval_hours.toFixed(1)}h</div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">Completed</div>
              <div className="text-white font-medium">
                {tasks.filter(t => t.status === 'completed').length} / {tasks.length}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-slate-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Checkpoints</h2>
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 bg-slate-700 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getTaskStatusIcon(task.status)}
                      <div>
                        <div className="text-white font-medium">Checkpoint {task.execution_number}</div>
                        <div className="text-gray-400 text-xs">
                          {format(new Date(task.scheduled_at), 'MMM d, HH:mm')}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {sentimentData.length > 0 && (
              <div className="bg-slate-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Sentiment Trend</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={sentimentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="checkpoint" stroke="#9CA3AF" />
                    <YAxis domain={[0, 1]} stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="sentiment" stroke="#0ea5e9" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {selectedReport && (
              <div className="bg-slate-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Latest Report</h2>

                <div className="prose prose-invert max-w-none">
                  <div className="text-gray-300 mb-6 whitespace-pre-wrap">{selectedReport.summary}</div>

                  {selectedReport.trends && selectedReport.trends.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Trends</h3>
                      <div className="space-y-3">
                        {selectedReport.trends.map((trend, idx) => (
                          <div key={idx} className="bg-slate-700 p-4 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <div className="text-white font-medium">{trend.trend}</div>
                              <span className={`px-2 py-1 text-xs rounded ${
                                trend.direction === 'up' ? 'bg-green-500 bg-opacity-20 text-green-400' :
                                trend.direction === 'down' ? 'bg-red-500 bg-opacity-20 text-red-400' :
                                'bg-gray-500 bg-opacity-20 text-gray-400'
                              }`}>
                                {trend.direction}
                              </span>
                            </div>
                            <div className="text-gray-400 text-sm">{trend.evidence}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedReport.key_events && selectedReport.key_events.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Key Events</h3>
                      <div className="space-y-3">
                        {selectedReport.key_events.map((event, idx) => (
                          <div key={idx} className="bg-slate-700 p-4 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <div className="text-white font-medium">{event.event}</div>
                              <span className="px-2 py-1 text-xs rounded bg-primary-500 bg-opacity-20 text-primary-400">
                                {event.platform}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
