import React, { useState } from 'react';
import { monitorApi, MonitorCreate } from '../api/client';
import { X, Plus, Trash2 } from 'lucide-react';

interface CreateMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AVAILABLE_PLATFORMS = [
  { id: 'github', name: 'GitHub', description: 'Repositories and activity' },
  { id: 'reddit', name: 'Reddit', description: 'Community discussions' },
  { id: 'hackernews', name: 'HackerNews', description: 'Tech news and discussions' },
  { id: 'twitter', name: 'Twitter/X', description: 'Social media trends' },
];

export const CreateMonitorModal: React.FC<CreateMonitorModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<MonitorCreate>({
    name: '',
    description: '',
    keywords: [''],
    platforms: [],
    total_duration_hours: 240, // 10 days default
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const filteredKeywords = formData.keywords.filter(k => k.trim() !== '');
      if (filteredKeywords.length === 0) {
        setError('At least one keyword is required');
        setLoading(false);
        return;
      }

      if (formData.platforms.length === 0) {
        setError('At least one platform is required');
        setLoading(false);
        return;
      }

      await monitorApi.create({
        ...formData,
        keywords: filteredKeywords,
      });

      onSuccess();
      onClose();
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create monitor');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      keywords: [''],
      platforms: [],
      total_duration_hours: 240,
    });
    setError('');
  };

  const addKeyword = () => {
    setFormData({ ...formData, keywords: [...formData.keywords, ''] });
  };

  const removeKeyword = (index: number) => {
    const newKeywords = formData.keywords.filter((_, i) => i !== index);
    setFormData({ ...formData, keywords: newKeywords });
  };

  const updateKeyword = (index: number, value: string) => {
    const newKeywords = [...formData.keywords];
    newKeywords[index] = value;
    setFormData({ ...formData, keywords: newKeywords });
  };

  const togglePlatform = (platformId: string) => {
    const newPlatforms = formData.platforms.includes(platformId)
      ? formData.platforms.filter(p => p !== platformId)
      : [...formData.platforms, platformId];
    setFormData({ ...formData, platforms: newPlatforms });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Create New Monitor</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-500 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Monitor Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                placeholder="e.g., AI Agent Trends"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                rows={3}
                placeholder="What are you monitoring?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Keywords *
              </label>
              {formData.keywords.map((keyword, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => updateKeyword(index, e.target.value)}
                    className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                    placeholder="e.g., AI agents, LangChain"
                  />
                  {formData.keywords.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeKeyword(index)}
                      className="px-3 py-2 bg-red-500 bg-opacity-20 text-red-400 rounded-lg hover:bg-opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addKeyword}
                className="flex items-center gap-2 text-primary-400 hover:text-primary-300 text-sm"
              >
                <Plus size={16} /> Add Keyword
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Platforms * (select at least one)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {AVAILABLE_PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={`p-4 rounded-lg border-2 text-left transition-colors ${
                      formData.platforms.includes(platform.id)
                        ? 'border-primary-500 bg-primary-500 bg-opacity-10'
                        : 'border-slate-600 bg-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-medium text-white">{platform.name}</div>
                    <div className="text-sm text-gray-400">{platform.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Total Duration (hours) *
              </label>
              <input
                type="number"
                required
                min="10"
                value={formData.total_duration_hours}
                onChange={(e) => setFormData({ ...formData, total_duration_hours: parseInt(e.target.value) })}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
              />
              <p className="text-sm text-gray-400 mt-1">
                Checks will run every {(formData.total_duration_hours / 10).toFixed(1)} hours (10 checkpoints total)
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Monitor'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
