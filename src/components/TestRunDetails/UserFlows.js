import React from 'react';
import './UserFlows.css';

const UserFlows = () => {
  return (
    <div className="user-flows-container">
      <div className="flowchart">
        {/* Start Node */}
        <div className="flow-node start-node">
          <span>Start</span>
        </div>
        
        {/* Vertical line from Start to Browse */}
        <div className="flow-line vertical-line start-to-browse"></div>
        
        {/* Browse Node (Central) */}
        <div className="flow-node browse-node">
          <span>Browse</span>
        </div>
        
        {/* Horizontal lines from Browse to Login and Add Item */}
        <div className="flow-line horizontal-line browse-to-login"></div>
        <div className="flow-line horizontal-line browse-to-add-item"></div>
        
        {/* Login Node (Left) */}
        <div className="flow-node login-node">
          <span>Login</span>
        </div>
        
        {/* Add Item Node (Right) */}
        <div className="flow-node add-item-node">
          <span>Add Item</span>
        </div>
        
        {/* Vertical lines from Login and Add Item */}
        <div className="flow-line vertical-line login-extension"></div>
        <div className="flow-line vertical-line add-item-extension"></div>
        
        {/* Vertical line from Browse to Complete */}
        <div className="flow-line vertical-line browse-to-complete"></div>
        
        {/* Complete Node */}
        <div className="flow-node complete-node">
          <span>Complete</span>
        </div>
      </div>
    </div>
  );
};

export default UserFlows;
