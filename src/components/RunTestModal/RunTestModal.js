import React from 'react';
import './RunTestModal.css';

const RunTestModal = ({ isOpen, onClose, onStartTest, testConfig }) => {
  if (!isOpen) return null;

  const {
    loadProfile = 'Medium',
    selectedEndpoints = 5,
    estimatedDuration = '~10 minutes',
    testTypes = ['Load', 'Stress', 'Spike']
  } = testConfig || {};

  const getLoadProfileDetails = (profile) => {
    switch (profile) {
      case 'Low':
        return '100 users';
      case 'Medium':
        return '500 users';
      case 'Custom':
        return 'Custom configuration';
      default:
        return '500 users';
    }
  };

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

          <div className="configuration-details">
            <div className="config-item">
              <span className="config-label">Load Profile:</span>
              <span className="config-value">{loadProfile} ({getLoadProfileDetails(loadProfile)})</span>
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
          </div>

          <p className="confirmation-question">
            Are you ready to start the automated test run with these configurations?
          </p>
        </div>

        <div className="run-test-actions">
          <button className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="start-test-button" onClick={onStartTest}>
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
