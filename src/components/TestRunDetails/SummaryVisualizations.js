import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import './SummaryVisualizations.css';

const SummaryVisualizations = () => {
  const [statsData, setStatsData] = useState([]);
  const [failuresData, setFailuresData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch stats data
        const statsResponse = await fetch('/csv/load_test_stats.csv');
        const statsText = await statsResponse.text();
        const stats = parseCSV(statsText);
        setStatsData(stats);

        // Fetch failures data
        const failuresResponse = await fetch('/csv/load_test_failures.csv');
        const failuresText = await failuresResponse.text();
        const failures = parseFailuresCSV(failuresText);
        setFailuresData(failures);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const parseCSV = (csvText) => {
    const lines = csvText.split('\n').filter(line => line.trim() && !line.startsWith('Type,Name'));
    return lines.map(line => {
      const [type, name, requestCount, failureCount, medianResponseTime, avgResponseTime, minResponseTime, maxResponseTime, avgContentSize, requestsPerSec, failuresPerSec, ...percentiles] = line.split(',');
      return {
        type,
        name: name.replace(/\?.*/, ''), // Remove query parameters for cleaner display
        requestCount: parseInt(requestCount) || 0,
        failureCount: parseInt(failureCount) || 0,
        medianResponseTime: parseFloat(medianResponseTime) || 0,
        avgResponseTime: parseFloat(avgResponseTime) || 0,
        minResponseTime: parseFloat(minResponseTime) || 0,
        maxResponseTime: parseFloat(maxResponseTime) || 0,
        requestsPerSec: parseFloat(requestsPerSec) || 0,
        failuresPerSec: parseFloat(failuresPerSec) || 0,
        successRate: ((parseInt(requestCount) - parseInt(failureCount)) / parseInt(requestCount) * 100) || 0
      };
    }).filter(item => item.requestCount > 0);
  };

  const parseFailuresCSV = (csvText) => {
    const lines = csvText.split('\n').filter(line => line.trim() && !line.startsWith('Method,Name,Error'));
    return lines.map(line => {
      const [method, name, error, occurrences] = line.split(',');
      return {
        method,
        name: name.replace(/\?.*/, ''),
        error: error.replace(/CatchResponseError\(|HTTPError\(|'|\)/g, ''),
        occurrences: parseInt(occurrences) || 0
      };
    }).filter(item => item.occurrences > 0);
  };

  // Prepare data for different charts
  const responseTimeData = statsData.map(item => ({
    name: item.name,
    median: item.medianResponseTime,
    average: item.avgResponseTime,
    min: item.minResponseTime,
    max: item.maxResponseTime
  }));

  const throughputData = statsData.map(item => ({
    name: item.name,
    requestsPerSec: item.requestsPerSec,
    failuresPerSec: item.failuresPerSec
  }));

  const successRateData = statsData.map(item => ({
    name: item.name,
    successRate: item.successRate,
    failureRate: 100 - item.successRate
  }));

  const failureBreakdown = failuresData.reduce((acc, item) => {
    const existing = acc.find(f => f.error === item.error);
    if (existing) {
      existing.occurrences += item.occurrences;
    } else {
      acc.push({ error: item.error, occurrences: item.occurrences });
    }
    return acc;
  }, []);

  const COLORS = ['#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#f97316'];

  if (loading) {
    return (
      <div className="summary-loading">
        <div className="loading-spinner"></div>
        <p>Loading test data...</p>
      </div>
    );
  }

  return (
    <div className="summary-visualizations">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h2 className="welcome-title">🚀 Test Performance Dashboard</h2>
        <p className="welcome-subtitle">
          Your API performance insights in simple, easy-to-understand visualizations
        </p>
      </div>

      {/* Overview Cards */}
      <div className="overview-cards">
        <div className="overview-card success-card">
          <div className="card-icon">📊</div>
          <div className="card-content">
            <h3>Total API Calls</h3>
            <p className="card-value">{statsData.reduce((sum, item) => sum + item.requestCount, 0).toLocaleString()}</p>
            <p className="card-description">How many times your API was called</p>
          </div>
        </div>
        <div className="overview-card error-card">
          <div className="card-icon">❌</div>
          <div className="card-content">
            <h3>Failed Calls</h3>
            <p className="card-value">{statsData.reduce((sum, item) => sum + item.failureCount, 0).toLocaleString()}</p>
            <p className="card-description">Calls that didn't work properly</p>
          </div>
        </div>
        <div className="overview-card speed-card">
          <div className="card-icon">⚡</div>
          <div className="card-content">
            <h3>Average Speed</h3>
            <p className="card-value">{Math.round(statsData.reduce((sum, item) => sum + item.avgResponseTime, 0) / statsData.length)}ms</p>
            <p className="card-description">How fast your API responds</p>
          </div>
        </div>
        <div className="overview-card reliability-card">
          <div className="card-icon">🎯</div>
          <div className="card-content">
            <h3>Reliability</h3>
            <p className="card-value">{Math.round(statsData.reduce((sum, item) => sum + item.successRate, 0) / statsData.length)}%</p>
            <p className="card-description">How often your API works correctly</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Response Time Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">⏱️ API Speed Performance</h3>
            <p className="chart-description">How fast each API endpoint responds to requests</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={responseTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                formatter={(value, name) => [`${value}ms`, name]}
              />
              <Legend />
              <Line type="monotone" dataKey="median" stroke="#8b5cf6" strokeWidth={3} name="Typical Speed" dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }} />
              <Line type="monotone" dataKey="average" stroke="#22c55e" strokeWidth={3} name="Average Speed" dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }} />
              <Line type="monotone" dataKey="min" stroke="#3b82f6" strokeWidth={2} name="Fastest" dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }} />
              <Line type="monotone" dataKey="max" stroke="#ef4444" strokeWidth={2} name="Slowest" dot={{ fill: '#ef4444', strokeWidth: 2, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Throughput Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">🚀 API Traffic Volume</h3>
            <p className="chart-description">How many requests each API handles per second</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={throughputData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Requests per second', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                formatter={(value, name) => [`${value.toFixed(2)}/sec`, name]}
              />
              <Legend />
              <Bar dataKey="requestsPerSec" fill="#22c55e" name="Successful Requests" radius={[4, 4, 0, 0]} />
              <Bar dataKey="failuresPerSec" fill="#ef4444" name="Failed Requests" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Success Rate Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">✅ API Reliability Score</h3>
            <p className="chart-description">How reliable each API endpoint is (higher is better)</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Reliability %', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                formatter={(value, name) => [`${value.toFixed(1)}%`, name]}
              />
              <Legend />
              <Area type="monotone" dataKey="successRate" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.7} name="Working Correctly" />
              <Area type="monotone" dataKey="failureRate" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.7} name="Having Issues" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Failure Breakdown */}
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">🔍 What Went Wrong?</h3>
            <p className="chart-description">Breakdown of different types of errors that occurred</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={failureBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ error, percent }) => `${error.substring(0, 15)}... ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="occurrences"
              >
                {failureBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                formatter={(value, name, props) => [`${value} times`, props.payload.error.substring(0, 30) + '...']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="data-table-container">
        <div className="chart-header">
          <h3 className="chart-title">📋 Detailed API Performance Report</h3>
          <p className="chart-description">Complete breakdown of each API endpoint's performance</p>
        </div>
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>🔗 API Endpoint</th>
                <th>📊 Total Calls</th>
                <th>❌ Failed Calls</th>
                <th>✅ Success Rate</th>
                <th>⚡ Avg Speed</th>
                <th>🚀 Calls/sec</th>
              </tr>
            </thead>
            <tbody>
              {statsData.map((item, index) => (
                <tr key={index}>
                  <td className="endpoint-name">{item.name}</td>
                  <td className="number-cell">{item.requestCount.toLocaleString()}</td>
                  <td className={`number-cell ${item.failureCount > 0 ? 'failure-count' : 'success-count'}`}>
                    {item.failureCount.toLocaleString()}
                  </td>
                  <td className={`number-cell ${item.successRate < 90 ? 'low-success' : 'high-success'}`}>
                    {item.successRate.toFixed(1)}%
                  </td>
                  <td className="number-cell">{Math.round(item.avgResponseTime)}ms</td>
                  <td className="number-cell">{item.requestsPerSec.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="insights-section">
        <h3 className="insights-title">💡 Key Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-icon">🏆</div>
            <div className="insight-content">
              <h4>Best Performing API</h4>
              <p>{statsData.reduce((best, current) => 
                current.successRate > best.successRate ? current : best
              ).name}</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">⚠️</div>
            <div className="insight-content">
              <h4>Needs Attention</h4>
              <p>{statsData.reduce((worst, current) => 
                current.successRate < worst.successRate ? current : worst
              ).name}</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">⚡</div>
            <div className="insight-content">
              <h4>Fastest Response</h4>
              <p>{Math.round(Math.min(...statsData.map(item => item.avgResponseTime)))}ms</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">🐌</div>
            <div className="insight-content">
              <h4>Slowest Response</h4>
              <p>{Math.round(Math.max(...statsData.map(item => item.avgResponseTime)))}ms</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryVisualizations;
