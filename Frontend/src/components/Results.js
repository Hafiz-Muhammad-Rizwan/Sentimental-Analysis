import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
} from 'chart.js';
import { Bar, Pie, PolarArea, Doughnut } from 'react-chartjs-2';
import { FaStar, FaThumbsUp, FaThumbsDown, FaCheckCircle, FaAmazon, FaChartLine } from 'react-icons/fa';
import { SiWalmart } from 'react-icons/si';
import './Results.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale
);

const Results = ({ data }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [filterSentiment, setFilterSentiment] = useState('all');

  const {
    platform,
    product_info,
    total_reviews,
    sentiments,
    percentages,
    acceptance_score,
    common_words,
    reviews,
  } = data;

  // Chart data configurations
  const pieData = {
    labels: ['Positive', 'Negative'],
    datasets: [
      {
        data: [sentiments.positive, sentiments.negative],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)', // Emerald 500
          'rgba(244, 63, 94, 0.8)',  // Rose 500
        ],
        borderColor: ['#10b981', '#f43f5e'],
        borderWidth: 2,
      },
    ],
  };

  const barData = {
    labels: ['Positive', 'Negative'],
    datasets: [
      {
        label: 'Number of Reviews',
        data: [sentiments.positive, sentiments.negative],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',
          'rgba(244, 63, 94, 0.7)',
        ],
        borderColor: ['#10b981', '#f43f5e'],
        borderWidth: 2,
        borderRadius: 10,
      },
    ],
  };

  const doughnutData = {
    labels: ['Positive', 'Negative'],
    datasets: [
      {
        data: [percentages.positive, percentages.negative],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(244, 63, 94, 0.8)',
        ],
        borderColor: ['#10b981', '#f43f5e'],
        borderWidth: 3,
        cutout: '70%',
      },
    ],
  };

  const polarData = {
    labels: ['Positive Reviews', 'Negative Reviews', 'Acceptance Score', 'Total Reviews'],
    datasets: [
      {
        data: [
          sentiments.positive,
          sentiments.negative,
          acceptance_score,
          total_reviews / 10,
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.6)', // Green
          'rgba(244, 63, 94, 0.6)',  // Red
          'rgba(59, 130, 246, 0.6)', // Blue
          'rgba(139, 92, 246, 0.6)', // Violet
        ],
        borderColor: [
          '#10b981',
          '#f43f5e',
          '#3b82f6',
          '#8b5cf6',
        ],
        borderWidth: 2,
      },
    ],
  };

  const wordCloudData = {
    labels: common_words.slice(0, 10).map((w) => w.word),
    datasets: [
      {
        label: 'Word Frequency',
        data: common_words.slice(0, 10).map((w) => w.count),
        backgroundColor: 'rgba(139, 92, 246, 0.7)', // Violet
        borderColor: '#8b5cf6',
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#fff',
          font: { size: 14, weight: '600' },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        ticks: { color: '#fff', font: { size: 12 } },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
      },
      x: {
        ticks: { color: '#fff', font: { size: 12 } },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#fff',
          font: { size: 14, weight: '600' },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 8,
      },
    },
  };

  const getAcceptanceLevel = (score) => {
    if (score >= 75) return { text: 'Excellent', color: '#10b981', emoji: '🚀' };
    if (score >= 60) return { text: 'Good', color: '#3b82f6', emoji: '👍' };
    if (score >= 40) return { text: 'Moderate', color: '#f59e0b', emoji: '⚠️' };
    return { text: 'Poor', color: '#ef4444', emoji: '😔' };
  };

  const acceptanceLevel = getAcceptanceLevel(acceptance_score);

  const filteredReviews =
    filterSentiment === 'all'
      ? reviews
      : reviews.filter((r) => r.sentiment === filterSentiment);

  return (
    <motion.div
      className="results-container"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      transition={{ duration: 0.6 }}
    >
      {/* Product Info */}
      <div className="product-section glass-card">
        <div className="product-header">
          {product_info.image && (
            <div className="product-image">
              <img src={product_info.image} alt={product_info.title} />
            </div>
          )}
          <div className="product-details">
            <div className="platform-tag">
              {platform === 'amazon' ? (
                <>
                  <FaAmazon /> Amazon
                </>
              ) : (
                <>
                  <SiWalmart /> Walmart
                </>
              )}
            </div>
            <h2 className="product-title">{product_info.title}</h2>
            <div className="product-meta">
              {product_info.rating !== 'N/A' && (
                <div className="meta-item">
                  <FaStar className="star-icon" />
                  <span>
                    {product_info.rating} ({product_info.total_ratings} ratings)
                  </span>
                </div>
              )}
              {product_info.price !== 'N/A' && (
                <div className="meta-item">
                  <span className="price">${product_info.price}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <motion.div
          className="stat-card glass-card positive"
          whileHover={{ scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <FaThumbsUp className="stat-icon" />
          <div className="stat-content">
            <h3>{sentiments.positive}</h3>
            <p>Positive Reviews</p>
            <span className="stat-percentage">{percentages.positive}%</span>
          </div>
        </motion.div>

        <motion.div
          className="stat-card glass-card negative"
          whileHover={{ scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <FaThumbsDown className="stat-icon" />
          <div className="stat-content">
            <h3>{sentiments.negative}</h3>
            <p>Negative Reviews</p>
            <span className="stat-percentage">{percentages.negative}%</span>
          </div>
        </motion.div>

        <motion.div
          className="stat-card glass-card acceptance"
          whileHover={{ scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300 }}
          style={{ borderColor: acceptanceLevel.color }}
        >
          <FaCheckCircle className="stat-icon" />
          <div className="stat-content">
            <h3>{acceptance_score.toFixed(1)}</h3>
            <p>Acceptance Score</p>
            <span className="stat-percentage">
              {acceptanceLevel.emoji} {acceptanceLevel.text}
            </span>
          </div>
        </motion.div>

        <motion.div
          className="stat-card glass-card total"
          whileHover={{ scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <FaChartLine className="stat-icon" />
          <div className="stat-content">
            <h3>{total_reviews}</h3>
            <p>Total Analyzed</p>
            <span className="stat-percentage">Reviews</span>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="tabs-container glass-card">
        <div className="tabs-header">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button
            className={`tab ${activeTab === 'charts' ? 'active' : ''}`}
            onClick={() => setActiveTab('charts')}
          >
            📈 Charts
          </button>
          <button
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            💬 Reviews
          </button>
          <button
            className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            💡 Insights
          </button>
        </div>

        <div className="tabs-content">
          {activeTab === 'overview' && (
            <motion.div
              className="tab-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="charts-row">
                <div className="chart-container">
                  <h3 className="chart-title">Sentiment Distribution</h3>
                  <Pie data={pieData} options={pieOptions} />
                </div>
                <div className="chart-container">
                  <h3 className="chart-title">Percentage Breakdown</h3>
                  <Doughnut data={doughnutData} options={pieOptions} />
                </div>
              </div>

              <div className="acceptance-meter">
                <h3>Product Acceptance Meter</h3>
                <div className="meter-bar">
                  <div
                    className="meter-fill"
                    style={{
                      width: `${acceptance_score}%`,
                      backgroundColor: acceptanceLevel.color,
                    }}
                  >
                    <span className="meter-label">{acceptance_score.toFixed(1)}%</span>
                  </div>
                </div>
                <p className="meter-description">
                  {acceptanceLevel.emoji} This product has {acceptanceLevel.text.toLowerCase()}{' '}
                  customer acceptance
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === 'charts' && (
            <motion.div
              className="tab-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="charts-row">
                <div className="chart-container">
                  <h3 className="chart-title">Review Count Comparison</h3>
                  <Bar data={barData} options={chartOptions} />
                </div>
                <div className="chart-container">
                  <h3 className="chart-title">Sentiment Analysis</h3>
                  <PolarArea data={polarData} options={pieOptions} />
                </div>
              </div>

              <div className="chart-container full-width">
                <h3 className="chart-title">Top Common Words in Reviews</h3>
                <Bar
                  data={wordCloudData}
                  options={{
                    ...chartOptions,
                    indexAxis: 'y',
                  }}
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              className="tab-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="filter-section">
                <label>Filter by sentiment:</label>
                <select
                  value={filterSentiment}
                  onChange={(e) => setFilterSentiment(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Reviews</option>
                  <option value="positive">Positive Only</option>
                  <option value="negative">Negative Only</option>
                </select>
                <span className="filter-count">
                  Showing {filteredReviews.length} of {reviews.length} reviews
                </span>
              </div>

              <div className="reviews-list">
                {filteredReviews.map((review, index) => (
                  <motion.div
                    key={index}
                    className={`review-card glass-card ${review.sentiment}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <div className="review-header">
                      <div className="review-rating">
                        {review.rating &&
                          Array.from({ length: 5 }).map((_, i) => (
                            <FaStar
                              key={i}
                              className={i < review.rating ? 'star filled' : 'star'}
                            />
                          ))}
                      </div>
                      <span className={`sentiment-badge ${review.sentiment}`}>
                        {review.sentiment === 'positive' ? (
                          <>
                            <FaThumbsUp /> Positive
                          </>
                        ) : (
                          <>
                            <FaThumbsDown /> Negative
                          </>
                        )}
                      </span>
                    </div>
                    {review.title && <h4 className="review-title">{review.title}</h4>}
                    <p className="review-body">{review.body}</p>
                    {review.verified && (
                      <span className="verified-badge">
                        <FaCheckCircle /> Verified Purchase
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div
              className="tab-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="insights-grid">
                <div className="insight-card glass-card">
                  <h3>📊 Sentiment Summary</h3>
                  <p>
                    Out of {total_reviews} reviews analyzed, <strong>{percentages.positive}%</strong> are positive
                    and <strong>{percentages.negative}%</strong> are negative.
                  </p>
                  <div className="insight-bar">
                    <div
                      className="insight-bar-positive"
                      style={{ width: `${percentages.positive}%` }}
                    ></div>
                  </div>
                </div>

                <div className="insight-card glass-card">
                  <h3>💪 Strengths</h3>
                  {percentages.positive > 60 ? (
                    <p>
                      The product has strong positive sentiment with{' '}
                      <strong>{sentiments.positive} positive reviews</strong>. Customers are
                      generally satisfied with their purchase.
                    </p>
                  ) : (
                    <p>
                      The product shows moderate satisfaction. Consider analyzing negative
                      feedback for improvement opportunities.
                    </p>
                  )}
                </div>

                <div className="insight-card glass-card">
                  <h3>🔍 Top Keywords</h3>
                  <div className="keywords-list">
                    {common_words.slice(0, 8).map((word, index) => (
                      <span key={index} className="keyword-tag">
                        {word.word} ({word.count})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="insight-card glass-card">
                  <h3>📈 Recommendation</h3>
                  {acceptance_score >= 75 ? (
                    <p>
                      <strong>Highly Recommended!</strong> This product has excellent customer
                      satisfaction with an acceptance score of {acceptance_score.toFixed(1)}/100.
                    </p>
                  ) : acceptance_score >= 60 ? (
                    <p>
                      <strong>Recommended.</strong> Good customer satisfaction with room for
                      improvement in specific areas.
                    </p>
                  ) : acceptance_score >= 40 ? (
                    <p>
                      <strong>Consider Carefully.</strong> Mixed reviews suggest evaluating
                      specific features before purchase.
                    </p>
                  ) : (
                    <p>
                      <strong>Not Recommended.</strong> Low acceptance score indicates significant
                      customer dissatisfaction.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Download Button */}
      <motion.div
        className="download-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <button
          className="download-button glass-card"
          onClick={() => {
            const blob = new Blob([JSON.stringify(data, null, 2)], {
              type: 'application/json',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sentiment_analysis_${platform}_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }}
        >
          📥 Download Full Report (JSON)
        </button>
      </motion.div>
    </motion.div>
  );
};

export default Results;
