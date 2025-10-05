import React, { useState, useEffect } from 'react';
import './ProjectDetails.css';
import SettingsModal from '../SettingsModal/SettingsModal';
import RunTestModal from '../RunTestModal/RunTestModal';

const ProjectDetails = ({ project, onBack, onTestRunClick, onLogout }) => {
  const [testRuns, setTestRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRunId, setEditingRunId] = useState(null);
  const [editingRunName, setEditingRunName] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRunTestOpen, setIsRunTestOpen] = useState(false);
  const [projectSettings, setProjectSettings] = useState(null);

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
            <div className="github-loading"></div>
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

  const handleStartTest = (runName) => {
    console.log('Starting test run for project:', project.name, 'with name:', runName);
    
    // Create new test run object
    const newTestRun = {
      id: Date.now(), // Simple ID generation
      projectName: project.name,
      name: runName || `Test Run ${testRuns.length + 1}`,
      status: 'running',
      date: new Date().toLocaleString(),
      duration: null
    };
    
    // Add the new test run to the list
    setTestRuns(prevRuns => [newTestRun, ...prevRuns]);
    
    // Close the modal
    setIsRunTestOpen(false);
    
    // Show success message
    alert(`Test run "${newTestRun.name}" started successfully!`);
    
    // Simulate test completion after 5 seconds (for demo purposes)
    setTimeout(() => {
      setTestRuns(prevRuns => 
        prevRuns.map(run => 
          run.id === newTestRun.id 
            ? { 
                ...run, 
                status: 'completed', 
                duration: '5m 23s' 
              }
            : run
        )
      );
    }, 5000);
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
    setProjectSettings(settingsData);
    // Here you would typically save the settings to your backend
    alert('Settings saved successfully!');
  };

  const generateTestConfig = () => {
    if (!projectSettings) {
      return {
        loadProfile: 'Medium',
        selectedEndpoints: 0,
        estimatedDuration: '~10 minutes',
        testTypes: ['Load'],
        globalThresholds: { maxAvgResponseTime: '400', maxErrorRate: '5' },
        endpointThresholds: []
      };
    }

    const { loadProfile, selectedTestTypes, endpointThresholds, maxAvgResponseTime, maxErrorRate, peakConcurrentUsers, rampUpSeconds, requestsPerSecond, seedDataRules, uploadedFiles } = projectSettings;
    
    console.log('Debug - projectSettings:', projectSettings);
    console.log('Debug - uploadedFiles:', uploadedFiles);
    console.log('Debug - seedDataRules:', seedDataRules);
    
    // Calculate estimated duration based on load profile
    let estimatedDuration = '~10 minutes';
    if (loadProfile === 'low') {
      estimatedDuration = '~5 minutes';
    } else if (loadProfile === 'medium') {
      estimatedDuration = '~10 minutes';
    } else if (loadProfile === 'custom') {
      const users = parseInt(peakConcurrentUsers) || 1000;
      const rampUp = parseInt(rampUpSeconds) || 60;
      const duration = Math.ceil((users * 0.1 + rampUp) / 60); // Rough estimation
      estimatedDuration = `~${duration} minutes`;
    }

    // Get load profile details
    let loadProfileDetails = '';
    if (loadProfile === 'low') {
      loadProfileDetails = '100 users';
    } else if (loadProfile === 'medium') {
      loadProfileDetails = '500 users';
    } else if (loadProfile === 'custom') {
      loadProfileDetails = `${peakConcurrentUsers} users, ${rampUpSeconds}s ramp-up, ${requestsPerSecond} req/s`;
    }

    // Get test type names
    const testTypeNames = selectedTestTypes.map(typeId => {
      const typeMap = {
        'load': 'Load',
        'scalability': 'Scalability', 
        'volume': 'Volume',
        'endurance': 'Endurance',
        'spike': 'Spike',
        'stress': 'Stress'
      };
      return typeMap[typeId] || typeId;
    });

    return {
      loadProfile: loadProfile.charAt(0).toUpperCase() + loadProfile.slice(1),
      loadProfileDetails,
      selectedEndpoints: endpointThresholds.filter(t => t.endpointId).length,
      estimatedDuration,
      testTypes: testTypeNames.length > 0 ? testTypeNames : ['Load'],
      globalThresholds: { 
        maxAvgResponseTime: maxAvgResponseTime || '400', 
        maxErrorRate: maxErrorRate || '5' 
      },
      endpointThresholds: endpointThresholds.filter(t => t.endpointId),
      seedData: {
        files: uploadedFiles || [],
        rules: seedDataRules || ''
      }
    };
  };

  const handleEditRunName = (runId, currentName) => {
    setEditingRunId(runId);
    setEditingRunName(currentName);
  };

  const handleRunNameChange = (e) => {
    setEditingRunName(e.target.value);
  };

  const handleSaveRunName = () => {
    if (editingRunName.trim()) {
      setTestRuns(prevRuns => 
        prevRuns.map(run => 
          run.id === editingRunId 
            ? { ...run, name: editingRunName.trim() }
            : run
        )
      );
    }
    setEditingRunId(null);
    setEditingRunName('');
  };

  const handleCancelEditRun = () => {
    setEditingRunId(null);
    setEditingRunName('');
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

      {/* Main Content */}
      <div className="project-content">
        <div className="workflows-section">
          <div className="workflows-header">
            <h2 className="workflows-title">All Workflows</h2>
          </div>

          {loading ? (
            <div className="loading-container">
              <p>Loading test runs...</p>
            </div>
          ) : (
            <div className="test-runs-list">
              {testRuns.length > 0 ? (
                testRuns.map((run) => (
                  <div 
                    key={run.id} 
                    className="test-run-card"
                    onClick={() => handleTestRunClick(run)}
                  >
                    <div className="test-run-left">
                      {getStatusIcon(run.status)}
                      <div className="test-run-info">
                        {editingRunId === run.id ? (
                          <div className="edit-run-container">
                            <input
                              type="text"
                              value={editingRunName}
                              onChange={handleRunNameChange}
                              className="run-name-input"
                              placeholder="Enter test run name"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <button 
                              className="save-run-button" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSaveRunName();
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20,6 9,17 4,12"></polyline>
                              </svg>
                            </button>
                            <button 
                              className="cancel-run-button" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancelEditRun();
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                              </svg>
                            </button>
                          </div>
                        ) : (
                        <h3 className="test-run-name">{run.name}</h3>
                        )}
                        <p className="test-run-details">
                          {run.date}
                          {run.duration && ` • ${run.duration}`}
                        </p>
                      </div>
                    </div>
                    <div className="test-run-right">
                      <button 
                        className="edit-run-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditRunName(run.id, run.name);
                        }}
                        title="Edit test run name"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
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
        onOpenSettings={handleSettingsClick}
        testConfig={generateTestConfig()}
      />
    </div>
  );
};

export default ProjectDetails;
