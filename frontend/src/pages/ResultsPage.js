import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Home, TrendingUp, AlertTriangle, CheckCircle, XCircle, Info, Loader } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResultsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/analysis/${id}`);
      setAnalysis(response.data);
    } catch (err) {
      setError('Failed to load analysis results');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 70) return 'bg-green-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getVerdictIcon = (verdict) => {
    if (verdict === 'True') return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (verdict === 'False') return <XCircle className="w-5 h-5 text-red-600" />;
    return <Info className="w-5 h-5 text-gray-600" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <Loader className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-600 text-lg">{error || 'Analysis not found'}</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/analyze')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-all"
              data-testid="new-analysis-btn"
            >
              New Analysis
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              data-testid="home-btn"
            >
              <Home className="w-5 h-5" />
              Home
            </button>
          </div>
        </div>

        {/* Credibility Score */}
        <div className={`${getScoreBg(analysis.credibility_score)} rounded-2xl p-8 mb-8 shadow-xl`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {analysis.title || 'Article Analysis'}
              </h2>
              <p className="text-gray-700">Overall Credibility Assessment</p>
            </div>
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(analysis.credibility_score)}`}>
                {analysis.credibility_score}
              </div>
              <div className="text-gray-600 text-sm">out of 100</div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Summary</h3>
          <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
        </div>

        {/* Claims Verification */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Claims Verification</h3>
          <div className="space-y-4">
            {analysis.claims_verification && analysis.claims_verification.length > 0 ? (
              analysis.claims_verification.map((claim, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start gap-3 mb-3">
                    {getVerdictIcon(claim.verdict)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">Claim:</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          claim.verdict === 'True' ? 'bg-green-100 text-green-700' :
                          claim.verdict === 'False' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {claim.verdict}
                        </span>
                      </div>
                      <p className="text-gray-800 mb-2">{claim.claim}</p>
                      <p className="text-gray-600 text-sm">
                        <span className="font-semibold">Evidence:</span> {claim.evidence}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No specific claims identified</p>
            )}
          </div>
        </div>

        {/* Bias Detection */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Bias Detection</h3>
          {analysis.bias_detection && (
            <div>
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Bias Type</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {analysis.bias_detection.bias_type || 'None'}
                  </p>
                </div>
                <div className="flex-1">
                  <p className="text-gray-600 text-sm mb-1">Bias Level</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {analysis.bias_detection.bias_level || 'Low'}
                  </p>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {analysis.bias_detection.explanation || 'No significant bias detected in the article.'}
              </p>
            </div>
          )}
        </div>

        {/* Source Analysis */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Source Analysis</h3>
          {analysis.source_analysis && (
            <div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm mb-1">Source Credibility</p>
                <p className="text-xl font-semibold text-gray-900">
                  {analysis.source_analysis.credibility || 'Medium'}
                </p>
              </div>
              {analysis.source_analysis.concerns && analysis.source_analysis.concerns.length > 0 && (
                <div>
                  <p className="text-gray-600 text-sm mb-2">Concerns:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {analysis.source_analysis.concerns.map((concern, index) => (
                      <li key={index} className="text-gray-700">{concern}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Warnings */}
        {analysis.warnings && analysis.warnings.length > 0 && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              <h3 className="text-2xl font-bold text-red-900">Warning Indicators</h3>
            </div>
            <ul className="space-y-2">
              {analysis.warnings.map((warning, index) => (
                <li key={index} className="flex items-start gap-2 text-red-800">
                  <span className="text-red-600 font-bold">•</span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;