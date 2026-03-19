import React, { useEffect, useState } from 'react';
import { monitorApi, Monitor } from '../api/client';
import { Plus, Activity, Pause, Play, Trash2, Eye } from 'lucide-react';
import { CreateMonitorModal } from '../components/CreateMonitorModal';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();

  const loadMonitors = async () => {
    try {
      const response = await monitorApi.list();
      setMonitors(response.data);
    } catch (error) {
      console.error('Failed to load monitors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitors();
    const interval = setInterval(loadMonitors, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handlePause = async (id: number) => {
    try {
      await monitorApi.pause(id);
      loadMonitors();
    } catch (error) {
      console.error('Failed to pause monitor:', error);
    }
  };

  const handleResume = async (id: number) => {
    try {
      await monitorApi.resume(id);
      loadMonitors();
    } catch (error) {
      console.error('Failed to resume monitor:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this monitor?')) return;

    try {
      await monitorApi.delete(id);
      loadMonitors();
    } catch (error) {
      console.error('Failed to delete monitor:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400';
      case 'paused': return 'text-yellow-400 bg-yellow-400';
      case 'completed': return 'text-blue-400 bg-blue-400';
      default: return 'text-gray-400 bg-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Paradise</h1>
            <p className="text-gray-400">AI-Powered Continuous Research & Monitoring</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            New Monitor
          </button>
        </div>

        {monitors.length === 0 ? (
          <div className="bg-slate-800 rounded-lg p-12 text-center">
            <Activity size={48} className="mx-auto text-gray-500 mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No monitors yet</h2>
            <p className="text-gray-400 mb-6">Create your first monitor to start tracking trends</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Create Monitor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {monitors.map((monitor) => (
              <div key={monitor.id} className="bg-slate-800 rounded-lg p-6 hover:bg-slate-750 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">{monitor.name}</h3>
                    {monitor.description && (
                      <p className="text-gray-400 text-sm mb-3">{monitor.description}</p>
                    )}
                  </div>
                  <div className={`flex items-center gap-1 ${getStatusColor(monitor.status)}`}>
                    <div className="w-2 h-2 rounded-full bg-opacity-100"></div>
                    <span className="text-xs font-medium capitalize">{monitor.status}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex flex-wrap gap-2">
                    {monitor.keywords.map((keyword, idx) => (
                      <span key={idx} className="px-2 py-1 bg-slate-700 text-gray-300 text-xs rounded">
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {monitor.platforms.map((platform, idx) => (
                      <span key={idx} className="px-2 py-1 bg-primary-500 bg-opacity-20 text-primary-400 text-xs rounded">
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-sm text-gray-400 mb-4">
                  <div>Duration: {monitor.total_duration_hours}h</div>
                  <div>Interval: {monitor.interval_hours.toFixed(1)}h</div>
                  {monitor.started_at && (
                    <div>Started: {format(new Date(monitor.started_at), 'MMM d, HH:mm')}</div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/monitor/${monitor.id}`)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 text-white rounded hover:bg-slate-600"
                  >
                    <Eye size={16} />
                    View
                  </button>
                  {monitor.status === 'active' ? (
                    <button
                      onClick={() => handlePause(monitor.id)}
                      className="px-3 py-2 bg-yellow-500 bg-opacity-20 text-yellow-400 rounded hover:bg-opacity-30"
                    >
                      <Pause size={16} />
                    </button>
                  ) : monitor.status === 'paused' ? (
                    <button
                      onClick={() => handleResume(monitor.id)}
                      className="px-3 py-2 bg-green-500 bg-opacity-20 text-green-400 rounded hover:bg-opacity-30"
                    >
                      <Play size={16} />
                    </button>
                  ) : null}
                  <button
                    onClick={() => handleDelete(monitor.id)}
                    className="px-3 py-2 bg-red-500 bg-opacity-20 text-red-400 rounded hover:bg-opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateMonitorModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={loadMonitors}
      />
    </div>
  );
};
