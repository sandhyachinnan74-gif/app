import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Loader } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AnalyzePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('text');
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    text: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation - ACCEPT SHORT TEXT (minimum 5 characters)
    if (activeTab === 'text') {
      if (!formData.text.trim()) {
        setError('Article text is required');
        return;
      }
      if (formData.text.trim().length < 5) {
        setError('Article text must be at least 5 characters');
        return;
      }
    } else if (activeTab === 'url') {
      if (!formData.url.trim()) {
        setError('URL is required');
        return;
      }
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API}/analyze`, {
        input_type: activeTab,
        url: activeTab === 'url' ? formData.url : null,
        title: formData.title || null,
        text: activeTab === 'text' ? formData.text : null
      });

      // Navigate to results page
      navigate(`/results/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analyze News Article</h1>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
            data-testid="home-btn"
          >
            <Home className="w-5 h-5" />
            Home
          </button>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <p className="text-gray-600 mb-6">
            Enter a URL or paste article text to analyze for credibility and fact-checking
          </p>

          {/* Tabs */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setActiveTab('url')}
              className={`px-8 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'url'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              data-testid="url-tab-btn"
            >
              URL
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`px-8 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'text'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              data-testid="text-tab-btn"
            >
              Text
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* URL Input */}
            {activeTab === 'url' && (
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">
                  Article URL
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://example.com/article"
                  data-testid="url-input"
                />
              </div>
            )}

            {/* Article Title */}
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Article Title (Optional)
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="fake or real"
                data-testid="title-input"
              />
            </div>

            {/* Article Text */}
            {activeTab === 'text' && (
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">
                  Article Text
                </label>
                <textarea
                  value={formData.text}
                  onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[200px]"
                  placeholder="Paste article text here..."
                  data-testid="text-input"
                />
                {formData.text.length > 0 && formData.text.length < 5 && (
                  <p className="text-yellow-600 text-sm mt-2">
                    Text should be at least 5 characters
                  </p>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600" data-testid="error-message">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white py-4 rounded-lg font-semibold hover:bg-gray-800 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              data-testid="analyze-article-btn"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze Article'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;