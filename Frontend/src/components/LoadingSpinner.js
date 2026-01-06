import React from 'react';
import { motion } from 'framer-motion';
import './LoadingSpinner.css';

const LoadingSpinner = () => {
  return (
    <motion.div
      className="loading-container glass-card"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.4 }}
    >
      <div className="spinner-wrapper">
        <div className="spinner">
          <div className="spinner-circle"></div>
          <div className="spinner-circle"></div>
          <div className="spinner-circle"></div>
        </div>
        <h3 className="loading-text">Analyzing Reviews...</h3>
        <p className="loading-subtext">AI is processing customer sentiments</p>
        <div className="loading-steps">
          <div className="step">
            <div className="step-icon">🔍</div>
            <span>Fetching reviews</span>
          </div>
          <div className="step">
            <div className="step-icon">🤖</div>
            <span>Running AI model</span>
          </div>
          <div className="step">
            <div className="step-icon">📊</div>
            <span>Generating insights</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LoadingSpinner;
