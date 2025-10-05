import React, { useState } from 'react';
import './RunTestModal.css';

const RunTestModal = ({ isOpen, onClose, onStartTest, onOpenSettings, testConfig }) => {
  const [runName, setRunName] = useState('');
  
  if (!isOpen) return null;

  const {
    loadProfile = 'Medium',
    loadProfileDetails = '500 users',
    selectedEndpoints = 5,
    estimatedDuration = '~10 minutes',
    testTypes = ['Load', 'Stress', 'Spike'],
    globalThresholds = { maxAvgResponseTime: '400', maxErrorRate: '5' },
    endpointThresholds = [],
    seedData = { files: [], rules: '' }
  } = testConfig || {};

  console.log('Debug - testConfig:', testConfig);
  console.log('Debug - seedData:', seedData);


  return (
    <div className="modal-overlay">
      <div className="run-test-modal-container">
        <div className="run-test-header">
          <div className="run-test-title-section">
            <div className="play-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5,3 19,12 5,21"></polygon>
              </svg>
            </div>
            <h2 className="run-test-title">Run Test Configuration</h2>
          </div>
          <button className="close-button" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="run-test-content">
          <p className="run-test-description">
            This will execute the test run using your current configuration settings. The test will include:
          </p>

          <div className="run-name-section">
            <label className="run-name-label">
              <span className="required-asterisk">*</span>
              Test Run Name
            </label>
            <input
              type="text"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              className="run-name-input"
              placeholder="Enter a name for this test run..."
              required
            />
          </div>

          <div className="configuration-details">
            <div className="config-item">
              <span className="config-label">Load Profile:</span>
              <span className="config-value">{loadProfile} ({loadProfileDetails})</span>
            </div>
            <div className="config-item">
              <span className="config-label">Selected Endpoints:</span>
              <span className="config-value">{selectedEndpoints} APIs</span>
            </div>
            <div className="config-item">
              <span className="config-label">Estimated Duration:</span>
              <span className="config-value">{estimatedDuration}</span>
            </div>
            <div className="config-item">
              <span className="config-label">Test Types:</span>
              <span className="config-value">{testTypes.join(', ')}</span>
            </div>
            <div className="config-item">
              <span className="config-label">Global Thresholds:</span>
              <span className="config-value">
                {globalThresholds.maxAvgResponseTime}ms response time, {globalThresholds.maxErrorRate}% error rate
              </span>
            </div>
            {endpointThresholds.length > 0 && (
              <div className="config-item">
                <span className="config-label">Endpoint Thresholds:</span>
                <span className="config-value">{endpointThresholds.length} configured</span>
              </div>
            )}
            {seedData.files && seedData.files.length > 0 && (
              <div className="config-item">
                <span className="config-label">Seed Data Files:</span>
                <span className="config-value">{seedData.files.length} files uploaded</span>
              </div>
            )}
            {seedData.rules && (
              <div className="config-item">
                <span className="config-label">Seed Data Rules:</span>
                <span className="config-value">Configured</span>
              </div>
            )}
          </div>

          <div className="settings-redirect-section">
            <div className="settings-info">
              <div className="settings-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
              </div>
              <div className="settings-text">
                <p className="settings-title">Need to modify these settings?</p>
                <p className="settings-description">You can update load profiles, thresholds, test types, and seed data in project settings.</p>
              </div>
            </div>
            <button 
              className="settings-button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Edit Settings
            </button>
          </div>

          <p className="confirmation-question">
            Are you ready to start the automated test run with these configurations?
          </p>
        </div>

        <div className="run-test-actions">
          <button className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button 
            className={`start-test-button ${!runName.trim() ? 'disabled' : ''}`} 
            onClick={() => onStartTest(runName)}
            disabled={!runName.trim()}
          >
            <div className="start-test-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5,3 19,12 5,21"></polygon>
              </svg>
            </div>
            Start Test Run
          </button>
        </div>
      </div>
    </div>
  );
};

export default RunTestModal;
