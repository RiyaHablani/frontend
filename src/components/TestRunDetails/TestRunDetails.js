import React, { useState, useEffect } from 'react';
import './TestRunDetails.css';
import SummaryVisualizations from './SummaryVisualizations';
import PerformanceTests from './PerformanceTests';
import UserFlows from './UserFlows';

const TestRunDetails = ({ testRun, onBack, onLogout }) => {
  const [activeTab, setActiveTab] = useState('summary');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await fetch('/db.json');
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  const tabs = [
    { id: 'summary', label: 'Summary' },
    { id: 'tests', label: 'Tests' },
    { id: 'suggestions', label: 'Suggestions' },
    { id: 'user-flows', label: 'User Flows' }
  ];

  return (
    <div className="test-run-details-container">
      {/* Header Section */}
      <div className="test-run-header">
        <div className="header-left">
          <button className="back-button" onClick={onBack}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15,18 9,12 15,6"></polyline>
            </svg>
          </button>
          <div className="test-run-title-section">
            <h1 className="test-run-title">{testRun.name}</h1>
            <p className="test-run-subtitle">Build Details & Analysis</p>
          </div>
        </div>
        <div className="header-right">
          <button className="logout-button" onClick={onLogout}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16,17 21,12 16,7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Logout
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="test-run-content">
        {activeTab === 'suggestions' && (
          <div className="suggestions-content">
            <h2 className="content-title">Recommendations</h2>
            
            {loading ? (
              <div className="loading-container">
                <p>Loading recommendations...</p>
              </div>
            ) : (
              <div className="recommendations-list">
                {recommendations.map((recommendation) => (
                  <div 
                    key={recommendation.id} 
                    className="recommendation-card"
                  >
                    <h3 className="recommendation-title">{recommendation.title}</h3>
                    <p className="recommendation-description">{recommendation.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="summary-content">
            <SummaryVisualizations />
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="tests-content">
            <PerformanceTests />
          </div>
        )}

        {activeTab === 'user-flows' && (
          <div className="user-flows-content">
            <UserFlows />
          </div>
        )}
      </div>
    </div>
  );
};

export default TestRunDetails;
