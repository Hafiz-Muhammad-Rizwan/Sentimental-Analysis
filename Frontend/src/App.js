import React, { useState } from 'react';
import axios from 'axios';
import './App.css';
import { FaSearch, FaAmazon, FaChartBar, FaRobot, FaStar } from 'react-icons/fa';
import { SiWalmart } from 'react-icons/si';
import { motion, AnimatePresence } from 'framer-motion';
import Results from './components/Results';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a product URL');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await axios.post('/api/analyze', { url });
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAnalyze();
    }
  };

  return (
    <div className="app">
      {/* Animated background */}
      <div className="background-animation">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
      </div>

      <div className="container">
        {/* Header */}
        <motion.header
          className="header"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="logo-section">
            <FaRobot className="logo-icon" />
            <h1 className="title">
              <span className="gradient-text">AI Sentiment</span> Analyzer
            </h1>
          </div>
          <p className="subtitle">
            Unlock customer insights with advanced AI-powered sentiment analysis
          </p>
          <div className="platform-badges">
            <span className="badge">
              <FaAmazon /> Amazon
            </span>
            <span className="badge">
              <SiWalmart /> Walmart
            </span>
          </div>
        </motion.header>

        {/* Search Section */}
        <motion.div
          className="search-section glass-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Paste Amazon or Walmart product URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            <button
              className="search-button"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <FaSearch /> Analyze
                </>
              )}
            </button>
          </div>

          {error && (
            <motion.div
              className="error-message"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              ⚠️ {error}
            </motion.div>
          )}
        </motion.div>

        {/* Loading */}
        <AnimatePresence>
          {loading && <LoadingSpinner />}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {results && !loading && <Results data={results} />}
        </AnimatePresence>

        {/* Features Section (shown when no results) */}
        {!results && !loading && (
          <motion.div
            className="features-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="feature-card glass-card">
              <FaChartBar className="feature-icon" />
              <h3>Real-time Analysis</h3>
              <p>Get instant sentiment insights from customer reviews</p>
            </div>
            <div className="feature-card glass-card">
              <FaRobot className="feature-icon" />
              <h3>AI-Powered</h3>
              <p>Advanced RoBERTa model for accurate predictions</p>
            </div>
            <div className="feature-card glass-card">
              <FaStar className="feature-icon" />
              <h3>Visual Reports</h3>
              <p>Beautiful charts and comprehensive analytics</p>
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <motion.footer
          className="footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <p>Powered by RoBERTa AI • Made with ❤️ for better insights</p>
        </motion.footer>
      </div>
    </div>
  );
}

export default App;
