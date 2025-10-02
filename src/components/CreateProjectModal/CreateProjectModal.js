import React, { useState } from 'react';
import './CreateProjectModal.css';

const CreateProjectModal = ({ isOpen, onClose, onCreateProject }) => {
  const [formData, setFormData] = useState({
    projectName: '',
    openApiSpec: '',
    loadProfile: 'low',
    peakConcurrentUsers: '1000',
    rampUpSeconds: '60',
    requestsPerSecond: '50',
    maxAvgResponseTime: '400',
    maxErrorRate: '5',
    percentileResponseTime: '1000',
    authType: 'bearer',
    bearerToken: '',
    email: '',
    password: '',
    seedDataRules: ''
  });

  const [uploadedFiles, setUploadedFiles] = useState([]);

  const [activeTab, setActiveTab] = useState('upload');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateProject(formData);
    onClose();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        openApiSpec: file.name
      }));
    }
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
      setUploadedFiles(prev => [...prev, ...validFiles]);
    }

    // Reset the input
    e.target.value = '';
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Create New Project</h2>
          <button className="close-button" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name</label>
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
            <label className="form-label">OpenAPI Spec</label>
            <div className="tabs-container">
              <button
                type="button"
                className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
                onClick={() => setActiveTab('upload')}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`tab-button ${activeTab === 'paste' ? 'active' : ''}`}
                onClick={() => setActiveTab('paste')}
              >
                Paste Data
              </button>
            </div>
            
            {activeTab === 'upload' ? (
              <div className="upload-area">
                <input
                  type="file"
                  id="openapi-upload"
                  accept=".json,.yaml,.yml"
                  onChange={handleFileUpload}
                  className="file-input"
                />
                <label htmlFor="openapi-upload" className="upload-label">
                  <div className="upload-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7,10 12,15 17,10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                  </div>
                  <div className="upload-text">
                    <p>Click to upload or drag and drop</p>
                    <p className="upload-subtext">JSON, YAML up to 10MB</p>
                  </div>
                </label>
              </div>
            ) : (
              <textarea
                name="openApiSpec"
                value={formData.openApiSpec}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Paste your OpenAPI specification here..."
                rows="6"
              />
            )}
          </div>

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
            <label className="form-label">Thresholds</label>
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
              <div className="threshold-input">
                <label className="threshold-label">95th Percentile Response Time [ms]</label>
                <input
                  type="number"
                  name="percentileResponseTime"
                  value={formData.percentileResponseTime}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Authentication</label>
            <div className="auth-type-selector">
              <label className="auth-option">
                <input
                  type="radio"
                  name="authType"
                  value="bearer"
                  checked={formData.authType === 'bearer'}
                  onChange={handleInputChange}
                />
                <span className="radio-custom"></span>
                <span className="auth-option-text">Bearer Token</span>
              </label>
              <label className="auth-option">
                <input
                  type="radio"
                  name="authType"
                  value="credentials"
                  checked={formData.authType === 'credentials'}
                  onChange={handleInputChange}
                />
                <span className="radio-custom"></span>
                <span className="auth-option-text">Email & Password</span>
              </label>
            </div>
            
            {formData.authType === 'bearer' ? (
              <input
                type="text"
                name="bearerToken"
                value={formData.bearerToken}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Bearer Token"
              />
            ) : (
              <div className="credentials-container">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Email"
                />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Password"
                />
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

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="create-button">
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
