import React, { useState } from 'react';
import Signup from './components/Signup/Signup';
import Signin from './components/Signin/Signin';
import Dashboard from './components/Dashboard/Dashboard';
import ProjectDetails from './components/ProjectDetails/ProjectDetails';
import TestRunDetails from './components/TestRunDetails/TestRunDetails';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('signup'); // 'signup', 'signin', 'dashboard', 'project-details', or 'test-run-details'
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTestRun, setSelectedTestRun] = useState(null);

  const switchToSignup = () => {
    setCurrentPage('signup');
  };

  const switchToSignin = () => {
    setCurrentPage('signin');
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedProject(null);
    setCurrentPage('signup');
  };

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setCurrentPage('project-details');
  };

  const handleBackToDashboard = () => {
    setSelectedProject(null);
    setCurrentPage('dashboard');
  };

  const handleTestRunClick = (testRun) => {
    setSelectedTestRun(testRun);
    setCurrentPage('test-run-details');
  };

  const handleBackToProjectDetails = () => {
    setSelectedTestRun(null);
    setCurrentPage('project-details');
  };

  return (
    <div className="App">
      {currentPage === 'signup' && (
        <Signup onSwitchToSignin={switchToSignin} />
      )}
      {currentPage === 'signin' && (
        <Signin onSwitchToSignup={switchToSignup} onLoginSuccess={handleLoginSuccess} />
      )}
      {currentPage === 'dashboard' && (
        <Dashboard user={currentUser} onLogout={handleLogout} onProjectClick={handleProjectClick} />
      )}
      {currentPage === 'project-details' && selectedProject && (
        <ProjectDetails 
          project={selectedProject} 
          onBack={handleBackToDashboard} 
          onTestRunClick={handleTestRunClick}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'test-run-details' && selectedTestRun && (
        <TestRunDetails 
          testRun={selectedTestRun} 
          onBack={handleBackToProjectDetails}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
