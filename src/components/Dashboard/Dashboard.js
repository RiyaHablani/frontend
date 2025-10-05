import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import CreateProjectModal from '../CreateProjectModal/CreateProjectModal';

const Dashboard = ({ user, onLogout, onProjectClick }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch projects from db.json
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        console.log('Fetching projects from /db.json...');
        const response = await fetch('/db.json');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Fetched data:', data);
        setProjects(data.projects || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleProjectClick = (project) => {
    console.log('Project clicked:', project);
    onProjectClick(project);
  };

  const handleNewProject = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleCreateProject = (projectData) => {
    console.log('Creating new project:', projectData);
    
    // Create a new project object with the form data
    const newProject = {
      name: projectData.projectName,
      lastRun: 'Just now',
      runs: 0
    };
    
    // Add the new project to the projects array
    setProjects(prevProjects => [...prevProjects, newProject]);
    
    // Here you would typically send the data to your backend
    // For now, we'll just add it to the local state
    alert(`Project "${projectData.projectName}" created successfully!`);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1 className="dashboard-title">Performance Testing Dashboard</h1>
        </div>
        <div className="header-right">
          <button className="new-project-button" onClick={handleNewProject}>
            <span className="plus-icon">+</span>
            New Project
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
      <div className="dashboard-subtitle-section">
        <p className="dashboard-subtitle">Manage and monitor your load tests</p>
      </div>
      
      <div className="dashboard-content">
        <div className="projects-section">
          <h2 className="projects-title">Projects</h2>
          <p className="projects-subtitle">Click on a project to view test runs</p>
          
          {loading ? (
            <div className="loading-container">
              <p>Loading projects...</p>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project, index) => (
              <div 
                key={index} 
                className="project-card"
                onClick={() => handleProjectClick(project)}
                tabIndex={0}
                role="button"
                aria-label={`View details for ${project.name}`}
              >
                <div className="project-card-header">
                  <div className="folder-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <div className="options-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="1"/>
                      <circle cx="19" cy="12" r="1"/>
                      <circle cx="5" cy="12" r="1"/>
                    </svg>
                  </div>
                </div>
                <h3 className="project-name">{project.name}</h3>
                <div className="project-details">
                  <div className="last-run-info">
                    <span className="calendar-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/>
                        <line x1="8" y1="2" x2="8" y2="6"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                    </span>
                    <span className="last-run-text">Last run: {project.lastRun}</span>
                  </div>
                  <p className="total-runs">{project.runs} test runs</p>
                </div>
              </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
};

export default Dashboard;
