import React, { useState, useEffect } from 'react';
import './SettingsModal.css';

const SettingsModal = ({ isOpen, onClose, onSaveSettings }) => {
  const [formData, setFormData] = useState({
    projectName: '',
    openApiSpec: '',
    loadProfile: 'low',
    peakConcurrentUsers: '1000',
    rampUpSeconds: '60',
    requestsPerSecond: '50',
    maxAvgResponseTime: '400',
    maxErrorRate: '5',
    seedDataRules: ''
  });

  const [activeTab, setActiveTab] = useState('paste');
  const [uploadedOpenApiFile, setUploadedOpenApiFile] = useState(null);

  const [selectedTestTypes, setSelectedTestTypes] = useState([]);
  const [endpointThresholds, setEndpointThresholds] = useState([]);

  const testTypes = [
    { id: 'load', name: 'Load', description: 'Test normal expected load' },
    { id: 'scalability', name: 'Scalability', description: 'Test system scaling capabilities' },
    { id: 'volume', name: 'Volume', description: 'Test with large amounts of data' },
    { id: 'endurance', name: 'Endurance', description: 'Test system stability over time' },
    { id: 'spike', name: 'Spike', description: 'Test sudden load increases' },
    { id: 'stress', name: 'Stress', description: 'Test beyond normal capacity' }
  ];

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedApis, setSelectedApis] = useState([1, 2, 5, 6, 7]); // Pre-selected APIs
  const [expandedMethod, setExpandedMethod] = useState(null);
  const [apiEndpoints, setApiEndpoints] = useState([]);
  const [loadingApis, setLoadingApis] = useState(true);

  // Check if required fields are filled (project name and OpenAPI spec)
  const isFormReady = formData.projectName.trim() !== '' && (formData.openApiSpec.trim() !== '' || uploadedOpenApiFile);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedOpenApiFile(file);
      setFormData(prev => ({ ...prev, openApiSpec: '' }));
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleTestTypeChange = (testTypeId) => {
    setSelectedTestTypes(prev => 
      prev.includes(testTypeId) 
        ? prev.filter(id => id !== testTypeId)
        : [...prev, testTypeId]
    );
  };

  const addEndpointThreshold = () => {
    const newThreshold = {
      id: Date.now(), // Simple ID generation
      endpointId: '',
      maxAvgResponseTime: '',
      maxErrorRate: ''
    };
    setEndpointThresholds(prev => [...prev, newThreshold]);
  };

  const removeEndpointThreshold = (id) => {
    setEndpointThresholds(prev => prev.filter(threshold => threshold.id !== id));
  };

  const updateEndpointThreshold = (id, field, value) => {
    setEndpointThresholds(prev => 
      prev.map(threshold => 
        threshold.id === id 
          ? { ...threshold, [field]: value }
          : threshold
      )
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const settingsData = {
      ...formData,
      openApiSpec: uploadedOpenApiFile ? uploadedOpenApiFile.name : formData.openApiSpec,
      uploadedOpenApiFile: uploadedOpenApiFile,
      selectedTestTypes: selectedTestTypes,
      endpointThresholds: endpointThresholds,
      uploadedFiles: uploadedFiles
    };
    console.log('Debug - Settings being saved:', settingsData);
    console.log('Debug - Uploaded files count:', uploadedFiles.length);
    onSaveSettings(settingsData);
    onClose();
  };

  const handleSeedDataUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = [];
    const errors = [];

    files.forEach(file => {
      // Check file size (1MB = 1024 * 1024 bytes)
      if (file.size > 1024 * 1024) {
        errors.push(`${file.name} is too large. Maximum size is 1MB.`);
        return;
      }

      // Check file type
      const validTypes = ['application/json', 'text/csv', 'application/csv'];
      if (!validTypes.includes(file.type)) {
        errors.push(`${file.name} is not a valid file type. Only JSON and CSV files are allowed.`);
        return;
      }

      validFiles.push(file);
    });

    if (errors.length > 0) {
      alert(errors.join('\n'));
    }

    if (validFiles.length > 0) {
      setUploadedFiles(prev => {
        const newFiles = [...prev, ...validFiles];
        console.log('Debug - Files uploaded:', newFiles);
        return newFiles;
      });
    }
    
    // Reset the file input to allow selecting the same file again
    e.target.value = '';
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Fetch API endpoints from db.json
  useEffect(() => {
    const fetchApiEndpoints = async () => {
      try {
        const response = await fetch('/db.json');
        const data = await response.json();
        setApiEndpoints(data.apiEndpoints || []);
        setLoadingApis(false);
      } catch (error) {
        console.error('Error fetching API endpoints:', error);
        setLoadingApis(false);
      }
    };

    fetchApiEndpoints();
  }, []);

  const handleApiToggle = (apiId) => {
    setSelectedApis(prev => 
      prev.includes(apiId) 
        ? prev.filter(id => id !== apiId)
        : [...prev, apiId]
    );
  };

  // Color mapping for HTTP methods
  const getMethodColor = (method) => {
    const colorMap = {
      'GET': 'blue',
      'POST': 'green',
      'PUT': 'orange',
      'DELETE': 'red',
      'PATCH': 'purple'
    };
    return colorMap[method] || 'gray';
  };

  // Group endpoints by method
  const groupedEndpoints = apiEndpoints.reduce((acc, endpoint) => {
    if (!acc[endpoint.method]) {
      acc[endpoint.method] = [];
    }
    acc[endpoint.method].push(endpoint);
    return acc;
  }, {});

  const methods = Object.keys(groupedEndpoints).sort();

  const handleMethodToggle = (method) => {
    setExpandedMethod(expandedMethod === method ? null : method);
  };

  const getMethodCount = (method) => {
    return groupedEndpoints[method].length;
  };

  const getSelectedCountForMethod = (method) => {
    return groupedEndpoints[method].filter(api => selectedApis.includes(api.id)).length;
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Project Settings</h2>
          <button className="close-button" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name <span className="required-asterisk">*</span></label>
            <input
              type="text"
              name="projectName"
              value={formData.projectName}
              onChange={handleInputChange}
              className="form-input"
              placeholder="My API and Test"
            />
          </div>

          <div className="form-group">
            <label className="form-label">OpenAPI Spec <span className="required-asterisk">*</span></label>
            
            {/* Tab Navigation */}
            <div className="tabs-container">
              <button
                type="button"
                className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
                onClick={() => handleTabChange('upload')}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`tab-button ${activeTab === 'paste' ? 'active' : ''}`}
                onClick={() => handleTabChange('paste')}
              >
                Paste Data
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {activeTab === 'upload' ? (
                <div className="upload-section">
                  <div className="file-upload-area">
                    <input
                      type="file"
                      id="openapi-file-upload"
                      accept=".json,.yaml,.yml"
                      onChange={handleFileUpload}
                      className="file-input"
                    />
                    <label htmlFor="openapi-file-upload" className="file-upload-label">
                      {uploadedOpenApiFile ? (
                        <div className="uploaded-file-display">
                          <div className="upload-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                              <polyline points="14,2 14,8 20,8"></polyline>
                              <line x1="16" y1="13" x2="8" y2="13"></line>
                              <line x1="16" y1="17" x2="8" y2="17"></line>
                              <polyline points="10,9 9,9 8,9"></polyline>
                            </svg>
                          </div>
                          <div className="upload-text">
                            <p className="uploaded-filename">{uploadedOpenApiFile.name}</p>
                            <p className="upload-subtext">
                              {formData.openApiSpec.trim() ? 'File uploaded (pasted content also available)' : 'Click to change file'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="upload-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                              <polyline points="7,10 12,15 17,10"/>
                              <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                          </div>
                          <div className="upload-text">
                            <p>Click to upload or drag and drop</p>
                            <p className="upload-subtext">JSON, YAML files up to 1MB</p>
                          </div>
                        </>
                      )}
                    </label>
                  </div>
                </div>
              ) : (
                <div className="paste-section">
                  <textarea
                    name="openApiSpec"
                    value={formData.openApiSpec}
                    onChange={handleInputChange}
                    className="form-textarea"
                    placeholder="Paste your OpenAPI specification here..."
                    rows="6"
                  />
                </div>
              )}
            </div>
          </div>

          {isFormReady && (
            <>
          <div className="form-group">
            <label className="form-label">Load Profile</label>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="loadProfile"
                  value="low"
                  checked={formData.loadProfile === 'low'}
                  onChange={handleInputChange}
                />
                <span className="radio-custom"></span>
                <div className="radio-content">
                  <span className="radio-title">Low</span>
                  <span className="radio-description">100 users, 5 req/s</span>
                </div>
              </label>
              
              <label className="radio-option">
                <input
                  type="radio"
                  name="loadProfile"
                  value="medium"
                  checked={formData.loadProfile === 'medium'}
                  onChange={handleInputChange}
                />
                <span className="radio-custom"></span>
                <div className="radio-content">
                  <span className="radio-title">Medium</span>
                  <span className="radio-description">500 users, 25 req/s</span>
                </div>
              </label>
              
              <label className="radio-option">
                <input
                  type="radio"
                  name="loadProfile"
                  value="custom"
                  checked={formData.loadProfile === 'custom'}
                  onChange={handleInputChange}
                />
                <span className="radio-custom"></span>
                <div className="radio-content">
                  <span className="radio-title">Custom</span>
                  <span className="radio-description">Define your own parameters.</span>
                </div>
              </label>
            </div>
            
            {formData.loadProfile === 'custom' && (
              <div className="custom-load-profile">
                <div className="custom-fields-container">
                  <div className="custom-field">
                    <label className="custom-field-label">Peak Concurrent Users</label>
                    <input
                      type="number"
                      name="peakConcurrentUsers"
                      value={formData.peakConcurrentUsers}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </div>
                  <div className="custom-field">
                    <label className="custom-field-label">Ramp Up (seconds)</label>
                    <input
                      type="number"
                      name="rampUpSeconds"
                      value={formData.rampUpSeconds}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </div>
                  <div className="custom-field">
                    <label className="custom-field-label">Requests Per Second</label>
                    <input
                      type="number"
                      name="requestsPerSecond"
                      value={formData.requestsPerSecond}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Type of Tests to Perform</label>
            <div className="test-types-container">
              {testTypes.map((testType) => (
                <label key={testType.id} className="test-type-option">
                  <input
                    type="checkbox"
                    checked={selectedTestTypes.includes(testType.id)}
                    onChange={() => handleTestTypeChange(testType.id)}
                    className="test-type-checkbox"
                  />
                  <span className="test-type-custom-checkbox"></span>
                  <div className="test-type-content">
                    <span className="test-type-name">{testType.name}</span>
                    <span className="test-type-description">{testType.description}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Thresholds</label>
            
            {/* Global Thresholds */}
            <div className="threshold-section">
              <h4 className="threshold-section-title">Global</h4>
            <div className="thresholds-container">
              <div className="threshold-input">
                <label className="threshold-label">Max Avg Response Time [ms]</label>
                <input
                  type="number"
                  name="maxAvgResponseTime"
                  value={formData.maxAvgResponseTime}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
              <div className="threshold-input">
                <label className="threshold-label">Max Error Rate (%)</label>
                <input
                  type="number"
                  name="maxErrorRate"
                  value={formData.maxErrorRate}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>
          </div>

            {/* Endpoint Level Thresholds */}
            <div className="threshold-section">
              <div className="threshold-section-header">
                <h4 className="threshold-section-title">Add endpoint level Threshold</h4>
                <button
                  type="button"
                  onClick={addEndpointThreshold}
                  className="add-endpoint-threshold-btn"
                >
                  + Add Endpoint Threshold
                </button>
              </div>

              
              {endpointThresholds.map((threshold) => (
                <div key={threshold.id} className="endpoint-threshold-item">
                  <div className="endpoint-threshold-row">
                    <div className="endpoint-selector">
                      <label className="endpoint-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                        </svg>
                        Select Endpoint
              </label>
                      <select
                        value={threshold.endpointId}
                        onChange={(e) => updateEndpointThreshold(threshold.id, 'endpointId', parseInt(e.target.value))}
                        className="endpoint-select"
                      >
                        <option value="">Choose an endpoint...</option>
                        {apiEndpoints.map((endpoint) => (
                          <option key={endpoint.id} value={endpoint.id}>
                            {endpoint.method} {endpoint.path}
                          </option>
                        ))}
                      </select>
            </div>
            
                    <div className="endpoint-threshold-inputs">
                      <div className="endpoint-threshold-input">
                        <label className="threshold-label">Max Avg Response Time [ms]</label>
              <input
                          type="number"
                          value={threshold.maxAvgResponseTime}
                          onChange={(e) => updateEndpointThreshold(threshold.id, 'maxAvgResponseTime', e.target.value)}
                className="form-input"
                          placeholder="400"
              />
                      </div>
                      <div className="endpoint-threshold-input">
                        <label className="threshold-label">Max Error Rate (%)</label>
                <input
                          type="number"
                          value={threshold.maxErrorRate}
                          onChange={(e) => updateEndpointThreshold(threshold.id, 'maxErrorRate', e.target.value)}
                  className="form-input"
                          placeholder="5"
                        />
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      className="confirm-endpoint-btn"
                      title="Confirm endpoint threshold"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20,6 9,17 4,12"></polyline>
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEndpointThreshold(threshold.id)}
                      className="remove-endpoint-threshold-btn"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Endpoints Summary */}
            {endpointThresholds.filter(t => t.endpointId).length > 0 && (
              <div className="selected-endpoints-summary">
                <h5 className="summary-title">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-4"></path>
                    <rect x="9" y="9" width="6" height="6"></rect>
                  </svg>
                  Selected Endpoints ({endpointThresholds.filter(t => t.endpointId).length})
                </h5>
                <div className="selected-endpoints-list">
                  {endpointThresholds
                    .filter(threshold => threshold.endpointId)
                    .map((threshold) => {
                      const endpoint = apiEndpoints.find(ep => ep.id === parseInt(threshold.endpointId));
                      return (
                        <div key={threshold.id} className="selected-endpoint-item">
                          <div className="endpoint-info">
                            <span className={`method-badge method-${endpoint?.method?.toLowerCase()}`}>
                              {endpoint?.method || 'N/A'}
                            </span>
                            <span className="endpoint-path">{endpoint?.path || 'No path found'}</span>
                          </div>
                          <div className="threshold-values">
                            {threshold.maxAvgResponseTime && (
                              <span className="threshold-value">
                                <strong>{threshold.maxAvgResponseTime}ms</strong> response time
                              </span>
                            )}
                            {threshold.maxAvgResponseTime && threshold.maxErrorRate && <span className="separator">•</span>}
                            {threshold.maxErrorRate && (
                              <span className="threshold-value">
                                <strong>{threshold.maxErrorRate}%</strong> error rate
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>


          <div className="form-group">
            <label className="form-label">Seed/Test Data</label>
            
            <div className="upload-area">
              <input
                type="file"
                id="seed-data-upload"
                accept=".json,.csv"
                multiple
                onChange={handleSeedDataUpload}
                className="file-input"
              />
              <label htmlFor="seed-data-upload" className="upload-label">
                <div className="upload-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7,10 12,15 17,10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </div>
                <div className="upload-text">
                  <p>Upload seed data (JSON, CSV)</p>
                </div>
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="uploaded-files-list">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="uploaded-file-item">
                    <div className="file-info">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button
                      type="button"
                      className="remove-file-btn"
                      onClick={() => removeFile(index)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="seed-data-rules">
              <label className="form-label">Seed Data Rules</label>
              <div className="textarea-container">
                <textarea
                  name="seedDataRules"
                  value={formData.seedDataRules}
                  onChange={handleInputChange}
                  className="form-textarea seed-rules-textarea"
                  placeholder="Define rules for generating test data..."
                  rows="4"
                />
                <div className="edit-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="form-group">
            <h3 className="section-title">Select APIs to Test</h3>
            <p className="section-subtitle">Choose which API endpoints should be included in your test runs</p>
            
            {loadingApis ? (
              <div className="loading-container">
                <p>Loading API endpoints...</p>
              </div>
            ) : (
              <div className="api-methods-list">
                {methods.map((method) => {
                const methodEndpoints = groupedEndpoints[method];
                const selectedCount = getSelectedCountForMethod(method);
                const totalCount = getMethodCount(method);
                const isExpanded = expandedMethod === method;
                
                return (
                  <div key={method} className="api-method-group">
                    <div 
                      className={`api-method-header ${isExpanded ? 'expanded' : ''}`}
                      onClick={() => handleMethodToggle(method)}
                    >
                      <div className="method-info">
                        <div className="method-name" style={{ color: `var(--${getMethodColor(method)})` }}>
                          {method}
                        </div>
                        <div className="method-count">
                          {selectedCount}/{totalCount} selected
                        </div>
                      </div>
                      <div className="method-arrow">
                        <svg 
                          width="16" 
                          height="16" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                          style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                        >
                          <polyline points="6,9 12,15 18,9"></polyline>
                        </svg>
                      </div>
                    </div>
                    
                    {isExpanded && (
                      <div className="api-endpoints-dropdown">
                        {methodEndpoints.map((api) => (
                          <div 
                            key={api.id} 
                            className={`api-endpoint-item ${selectedApis.includes(api.id) ? 'selected' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApiToggle(api.id);
                            }}
                          >
                            <div className="api-selection-control">
                              <div className={`api-checkbox ${selectedApis.includes(api.id) ? 'checked' : ''}`}>
                                {selectedApis.includes(api.id) && (
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20,6 9,17 4,12"></polyline>
                                  </svg>
                                )}
                              </div>
                            </div>
                            <div className="api-path">
                              {api.path}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              </div>
            )}
            
            <div className="api-summary">
              {selectedApis.length} of {apiEndpoints.length} endpoints selected
            </div>
          </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-button">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
