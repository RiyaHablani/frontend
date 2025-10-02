import React, { useState, useEffect } from 'react';
import './ProjectDetails.css';
import SettingsModal from '../SettingsModal/SettingsModal';
import RunTestModal from '../RunTestModal/RunTestModal';

const ProjectDetails = ({ project, onBack, onTestRunClick }) => {
  const [testRuns, setTestRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingName, setIsEditingName] = useState(false);
  const [workflowName, setWorkflowName] = useState('Automated Tests Run');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRunTestOpen, setIsRunTestOpen] = useState(false);

  // Fetch test runs from db.json
  useEffect(() => {
    const fetchTestRuns = async () => {
      try {
        console.log('Fetching test runs from /db.json...');
        const response = await fetch('/db.json');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched data:', data);
        
        // Filter test runs for the current project
        const projectTestRuns = data.testRuns.filter(run => run.projectName === project.name);
        setTestRuns(projectTestRuns);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching test runs:', error);
        setLoading(false);
      }
    };

    fetchTestRuns();
  }, [project.name]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return (
          <div className="status-icon completed">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20,6 9,17 4,12"></polyline>
            </svg>
          </div>
        );
      case 'running':
        return (
          <div className="status-icon running">
            <div className="loading-spinner"></div>
          </div>
        );
      case 'failed':
        return (
          <div className="status-icon failed">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </div>
        );
      default:
        return null;
    }
  };

  const handleRunTest = () => {
    console.log('Running test for project:', project.name);
    setIsRunTestOpen(true);
  };

  const handleCloseRunTest = () => {
    setIsRunTestOpen(false);
  };

  const handleStartTest = () => {
    console.log('Starting test run for project:', project.name);
    // Add logic to start the actual test run
    alert('Test run started successfully!');
    setIsRunTestOpen(false);
  };

  const handleTestRunClick = (testRun) => {
    console.log('Test run clicked:', testRun);
    onTestRunClick(testRun);
  };

  const handleSettingsClick = () => {
    setIsSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setIsSettingsOpen(false);
  };

  const handleSaveSettings = (settingsData) => {
    console.log('Saving project settings:', settingsData);
    // Here you would typically save the settings to your backend
    alert('Settings saved successfully!');
  };

  const handleEditName = () => {
    setIsEditingName(true);
  };

  const handleSaveName = () => {
    setIsEditingName(false);
    // Here you could save the new workflow name to the database
    console.log('New workflow name:', workflowName);
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setWorkflowName('Automated Tests Run'); // Reset to default
  };

  const handleNameChange = (e) => {
    setWorkflowName(e.target.value);
  };

  // Function to update test run names with the new workflow name
  const updateTestRunNames = (runs, newWorkflowName) => {
    return runs.map((run, index) => ({
      ...run,
      name: `${newWorkflowName} #${index + 1}`
    }));
  };

  return (
    <div className="project-details-container">
      {/* Header Section */}
      <div className="project-header">
        <div className="header-left">
          <button className="back-button" onClick={onBack}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15,18 9,12 15,6"></polyline>
            </svg>
          </button>
          <div className="project-title-section">
            <h1 className="project-title">{project.name}</h1>
            <p className="project-subtitle">Automated Test Runs</p>
          </div>
        </div>
        <div className="header-right">
          <button className="settings-button" onClick={handleSettingsClick}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
          <button className="run-button" onClick={handleRunTest}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5,3 19,12 5,21"></polygon>
            </svg>
            Run
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="project-content">
        <div className="workflows-section">
          <div className="workflows-header">
            <h2 className="workflows-title">All Workflows</h2>
            {isEditingName ? (
              <div className="edit-name-container">
                <input
                  type="text"
                  value={workflowName}
                  onChange={handleNameChange}
                  className="workflow-name-input"
                  placeholder="Enter workflow name"
                />
                <button className="save-button" onClick={handleSaveName}>
                  Save
                </button>
                <button className="cancel-button" onClick={handleCancelEdit}>
                  Cancel
                </button>
              </div>
            ) : (
              <button className="edit-name-button" onClick={handleEditName}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit Name
              </button>
            )}
          </div>

          {loading ? (
            <div className="loading-container">
              <p>Loading test runs...</p>
            </div>
          ) : (
            <div className="test-runs-list">
              {testRuns.length > 0 ? (
                updateTestRunNames(testRuns, workflowName).map((run) => (
                  <div 
                    key={run.id} 
                    className="test-run-card"
                    onClick={() => handleTestRunClick(run)}
                  >
                    <div className="test-run-left">
                      {getStatusIcon(run.status)}
                      <div className="test-run-info">
                        <h3 className="test-run-name">{run.name}</h3>
                        <p className="test-run-details">
                          {run.date}
                          {run.duration && ` • ${run.duration}`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-test-runs">
                  <p>No test runs found for this project.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={handleCloseSettings}
        onSaveSettings={handleSaveSettings}
      />
      
      <RunTestModal
        isOpen={isRunTestOpen}
        onClose={handleCloseRunTest}
        onStartTest={handleStartTest}
        testConfig={{
          loadProfile: 'Medium',
          selectedEndpoints: 5,
          estimatedDuration: '~10 minutes',
          testTypes: ['Load', 'Stress', 'Spike']
        }}
      />
    </div>
  );
};

export default ProjectDetails;
