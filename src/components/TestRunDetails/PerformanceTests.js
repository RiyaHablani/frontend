import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './PerformanceTests.css';

const PerformanceTests = () => {
  const [testData, setTestData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching test data
    const generateTestData = () => {
      return {
        loadTesting: generateLoadTestData(),
        stressTesting: generateStressTestData(),
        spikeTesting: generateSpikeTestData(),
        enduranceTesting: generateEnduranceTestData(),
        scalabilityTesting: generateScalabilityTestData(),
        volumeTesting: generateVolumeTestData()
      };
    };

    setTimeout(() => {
      setTestData(generateTestData());
      setLoading(false);
    }, 1000);
  }, []);

  const generateLoadTestData = () => {
    const data = [];
    for (let i = 0; i < 20; i++) {
      data.push({
        time: `${i * 5}min`,
        users: Math.floor(Math.random() * 100) + 50,
        responseTime: Math.floor(Math.random() * 200) + 100,
        throughput: Math.floor(Math.random() * 50) + 20,
        errorRate: Math.random() * 2
      });
    }
    return data;
  };

  const generateStressTestData = () => {
    const data = [];
    for (let i = 0; i < 15; i++) {
      data.push({
        time: `${i * 2}min`,
        users: i * 20 + 50,
        responseTime: Math.floor(Math.random() * 1000) + 200 + (i * 50),
        throughput: Math.floor(Math.random() * 30) + 10,
        errorRate: Math.random() * 10 + (i * 0.5)
      });
    }
    return data;
  };

  const generateSpikeTestData = () => {
    const data = [];
    for (let i = 0; i < 12; i++) {
      const isSpike = i === 3 || i === 7;
      data.push({
        time: `${i * 1}min`,
        users: isSpike ? Math.floor(Math.random() * 200) + 300 : Math.floor(Math.random() * 50) + 20,
        responseTime: isSpike ? Math.floor(Math.random() * 500) + 800 : Math.floor(Math.random() * 200) + 100,
        throughput: isSpike ? Math.floor(Math.random() * 100) + 80 : Math.floor(Math.random() * 30) + 10,
        errorRate: isSpike ? Math.random() * 15 + 5 : Math.random() * 2
      });
    }
    return data;
  };

  const generateEnduranceTestData = () => {
    const data = [];
    for (let i = 0; i < 24; i++) {
      data.push({
        time: `${i}h`,
        users: Math.floor(Math.random() * 20) + 40,
        responseTime: Math.floor(Math.random() * 100) + 150 + (i * 2),
        throughput: Math.floor(Math.random() * 10) + 25,
        errorRate: Math.random() * 1 + (i * 0.1),
        memoryUsage: Math.floor(Math.random() * 20) + 60 + (i * 1.5)
      });
    }
    return data;
  };

  const generateScalabilityTestData = () => {
    const data = [];
    const serverCounts = [1, 2, 4, 8, 16, 32];
    serverCounts.forEach((servers, index) => {
      data.push({
        servers: servers,
        maxUsers: servers * 50 + Math.floor(Math.random() * 100),
        responseTime: Math.floor(Math.random() * 200) + 100 - (servers * 5),
        throughput: servers * 25 + Math.floor(Math.random() * 50),
        cost: servers * 100 + Math.floor(Math.random() * 200)
      });
    });
    return data;
  };

  const generateVolumeTestData = () => {
    const data = [];
    const dataSizes = ['1GB', '5GB', '10GB', '25GB', '50GB', '100GB'];
    dataSizes.forEach((size, index) => {
      data.push({
        dataSize: size,
        responseTime: Math.floor(Math.random() * 500) + 200 + (index * 100),
        throughput: Math.floor(Math.random() * 20) + 30 - (index * 2),
        errorRate: Math.random() * 5 + (index * 0.5),
        memoryUsage: Math.floor(Math.random() * 30) + 40 + (index * 10)
      });
    });
    return data;
  };

  if (loading) {
    return (
      <div className="performance-tests-loading">
        <div className="loading-spinner"></div>
        <p>Loading performance test data...</p>
      </div>
    );
  }

  const testTypes = [
    {
      id: 'loadTesting',
      title: 'Load Testing',
      icon: '⚖️',
      description: 'Tests normal expected load conditions',
      color: '#22c55e'
    },
    {
      id: 'stressTesting',
      title: 'Stress Testing',
      icon: '💪',
      description: 'Tests beyond normal capacity limits',
      color: '#f59e0b'
    },
    {
      id: 'spikeTesting',
      title: 'Spike Testing',
      icon: '⚡',
      description: 'Tests sudden increases in load',
      color: '#ef4444'
    },
    {
      id: 'enduranceTesting',
      title: 'Endurance Testing',
      icon: '🕐',
      description: 'Tests system stability over time',
      color: '#8b5cf6'
    },
    {
      id: 'scalabilityTesting',
      title: 'Scalability Testing',
      icon: '📈',
      description: 'Tests system scaling capabilities',
      color: '#3b82f6'
    },
    {
      id: 'volumeTesting',
      title: 'Volume Testing',
      icon: '💾',
      description: 'Tests with large amounts of data',
      color: '#f97316'
    }
  ];

  return (
    <div className="performance-tests">
      <div className="tests-header">
        <h2 className="tests-title">🧪 Performance Test Suite</h2>
        <p className="tests-subtitle">
          Comprehensive testing across all performance dimensions
        </p>
      </div>

      <div className="tests-grid">
        {testTypes.map((testType, index) => (
          <div key={testType.id} className="test-card">
            <div className="test-header">
              <div className="test-icon" style={{ backgroundColor: `${testType.color}20`, borderColor: `${testType.color}40` }}>
                {testType.icon}
              </div>
              <div className="test-info">
                <h3 className="test-title">{testType.title}</h3>
                <p className="test-description">{testType.description}</p>
              </div>
            </div>

            <div className="test-chart">
              {testType.id === 'loadTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={testData.loadTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="time" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ffffff' }} />
                    <Legend />
                    <Line type="monotone" dataKey="users" stroke={testType.color} strokeWidth={2} name="Concurrent Users" />
                    <Line type="monotone" dataKey="responseTime" stroke="#8b5cf6" strokeWidth={2} name="Response Time (ms)" />
                  </LineChart>
                </ResponsiveContainer>
              )}

              {testType.id === 'stressTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={testData.stressTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="time" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ffffff' }} 
                      formatter={(value, name) => {
                        if (name === 'Error Rate %') {
                          return [`${Number(value).toFixed(2)}%`, name];
                        }
                        return [`${Number(value).toFixed(2)}`, name];
                      }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="users" stackId="1" stroke={testType.color} fill={testType.color} fillOpacity={0.6} name="Users" />
                    <Area type="monotone" dataKey="errorRate" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} name="Error Rate %" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {testType.id === 'spikeTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={testData.spikeTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="time" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ffffff' }} />
                    <Legend />
                    <Bar dataKey="users" fill={testType.color} name="Users" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="responseTime" fill="#8b5cf6" name="Response Time (ms)" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}

              {testType.id === 'enduranceTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={testData.enduranceTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="time" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ffffff' }} 
                      formatter={(value, name) => {
                        if (name === 'Error Rate %' || name === 'Memory Usage %') {
                          return [`${Number(value).toFixed(2)}%`, name];
                        }
                        return [`${Number(value).toFixed(2)}ms`, name];
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="responseTime" stroke={testType.color} strokeWidth={2} name="Response Time (ms)" />
                    <Line type="monotone" dataKey="memoryUsage" stroke="#f59e0b" strokeWidth={2} name="Memory Usage %" />
                    <Line type="monotone" dataKey="errorRate" stroke="#ef4444" strokeWidth={2} name="Error Rate %" />
                  </LineChart>
                </ResponsiveContainer>
              )}

              {testType.id === 'scalabilityTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <ScatterChart data={testData.scalabilityTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="servers" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#ffffff', 
                        border: '1px solid #e5e7eb', 
                        borderRadius: '8px', 
                        color: '#1f2937',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        fontSize: '14px',
                        fontWeight: '500'
                      }} 
                      formatter={(value, name) => [`${Number(value).toFixed(2)}`, name]}
                    />
                    <Legend />
                    <Scatter dataKey="maxUsers" fill={testType.color} name="Max Users" />
                    <Scatter dataKey="throughput" fill="#22c55e" name="Throughput" />
                  </ScatterChart>
                </ResponsiveContainer>
              )}

              {testType.id === 'volumeTesting' && (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={testData.volumeTesting}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="dataSize" stroke="#a0a0a0" fontSize={10} />
                    <YAxis stroke="#a0a0a0" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ffffff' }} />
                    <Legend />
                    <Bar dataKey="responseTime" fill={testType.color} name="Response Time (ms)" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="memoryUsage" fill="#f59e0b" name="Memory Usage %" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="test-metrics">
              {testType.id === 'loadTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Peak Users</span>
                    <span className="metric-value">{Math.max(...testData.loadTesting.map(d => d.users))}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Avg Response</span>
                    <span className="metric-value">{Math.round(testData.loadTesting.reduce((sum, d) => sum + d.responseTime, 0) / testData.loadTesting.length)}ms</span>
                  </div>
                </div>
              )}

              {testType.id === 'stressTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Breaking Point</span>
                    <span className="metric-value">{Math.max(...testData.stressTesting.map(d => d.users))} users</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Max Error Rate</span>
                    <span className="metric-value">{Math.max(...testData.stressTesting.map(d => d.errorRate)).toFixed(1)}%</span>
                  </div>
                </div>
              )}

              {testType.id === 'spikeTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Spike Users</span>
                    <span className="metric-value">{Math.max(...testData.spikeTesting.map(d => d.users))}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Recovery Time</span>
                    <span className="metric-value">2-3 min</span>
                  </div>
                </div>
              )}

              {testType.id === 'enduranceTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Duration</span>
                    <span className="metric-value">24 hours</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Memory Leak</span>
                    <span className="metric-value">Minimal</span>
                  </div>
                </div>
              )}

              {testType.id === 'scalabilityTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Max Scale</span>
                    <span className="metric-value">32 servers</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Efficiency</span>
                    <span className="metric-value">85%</span>
                  </div>
                </div>
              )}

              {testType.id === 'volumeTesting' && (
                <div className="metrics-grid">
                  <div className="metric">
                    <span className="metric-label">Max Data</span>
                    <span className="metric-value">100GB</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Performance</span>
                    <span className="metric-value">Good</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PerformanceTests;

