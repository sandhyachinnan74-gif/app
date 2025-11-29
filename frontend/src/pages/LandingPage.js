import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Shield, AlertTriangle, Search, FileText, Target } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Target className="w-12 h-12 text-blue-600" />,
      title: 'Credibility Scoring',
      description: 'Get precise credibility scores from 0-100 based on multiple factors'
    },
    {
      icon: <CheckCircle className="w-12 h-12 text-green-600" />,
      title: 'Claims Verification',
      description: 'Individual claim analysis with supporting evidence and sources'
    },
    {
      icon: <AlertTriangle className="w-12 h-12 text-yellow-600" />,
      title: 'Bias Detection',
      description: 'Identify political, commercial, or sensational bias in articles'
    },
    {
      icon: <Search className="w-12 h-12 text-purple-600" />,
      title: 'Source Analysis',
      description: 'Evaluate source credibility and citation quality'
    },
    {
      icon: <Shield className="w-12 h-12 text-red-600" />,
      title: 'Warning Indicators',
      description: 'Identify red flags and suspicious content patterns'
    },
    {
      icon: <FileText className="w-12 h-12 text-indigo-600" />,
      title: 'URL & Text Analysis',
      description: 'Analyze articles from URLs or paste text directly'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            Detect Fake News
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Get comprehensive credibility analysis of news articles. Verify claims, detect bias, and make informed decisions.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/analyze')}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
              data-testid="start-analyzing-btn"
            >
              Start Analyzing
            </button>
            <button
              onClick={() => navigate('/history')}
              className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
              data-testid="view-history-btn"
            >
              View History
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
            Comprehensive Analysis Features
          </h2>
          <p className="text-center text-gray-600 mb-12 text-lg">
            Advanced fact-checking and credibility analysis
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all border border-gray-100"
                data-testid={`feature-card-${index}`}
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Combat Misinformation?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Start analyzing news articles now and make informed decisions based on facts.
          </p>
          <button
            onClick={() => navigate('/analyze')}
            className="bg-white text-blue-600 px-10 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-all shadow-lg"
            data-testid="cta-analyze-btn"
          >
            Analyze Your First Article
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;