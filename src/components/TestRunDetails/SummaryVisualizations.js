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
        name: name, // Keep full endpoint name for better identification
        requestCount: parseInt(requestCount) || 0,
        failureCount: parseInt(failureCount) || 0,
        medianResponseTime: parseFloat((parseFloat(medianResponseTime) || 0).toFixed(2)),
        avgResponseTime: parseFloat((parseFloat(avgResponseTime) || 0).toFixed(2)),
        minResponseTime: parseFloat((parseFloat(minResponseTime) || 0).toFixed(2)),
        maxResponseTime: parseFloat((parseFloat(maxResponseTime) || 0).toFixed(2)),
        requestsPerSec: parseFloat((parseFloat(requestsPerSec) || 0).toFixed(2)),
        failuresPerSec: parseFloat((parseFloat(failuresPerSec) || 0).toFixed(2)),
        successRate: parseFloat((((parseInt(requestCount) - parseInt(failureCount)) / parseInt(requestCount) * 100) || 0).toFixed(2))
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
  const responseTimeData = statsData
    .filter(item => !item.name.toLowerCase().includes('aggregated'))
    .map(item => ({
    name: item.name,
    median: parseFloat(item.medianResponseTime.toFixed(2)),
    average: parseFloat(item.avgResponseTime.toFixed(2)),
    min: parseFloat(item.minResponseTime.toFixed(2)),
    max: parseFloat(item.maxResponseTime.toFixed(2))
  }));

  const throughputData = statsData
    .filter(item => !item.name.toLowerCase().includes('aggregated'))
    .map(item => ({
    name: item.name,
    requestsPerSec: parseFloat(item.requestsPerSec.toFixed(2)),
    failuresPerSec: parseFloat(item.failuresPerSec.toFixed(2))
  }));

  const successRateData = statsData
    .filter(item => !item.name.toLowerCase().includes('aggregated'))
    .map(item => ({
    name: item.name,
    successRate: parseFloat(item.successRate.toFixed(2)),
    failureRate: parseFloat((100 - item.successRate).toFixed(2))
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

  const COLORS = [
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Yellow
    '#22c55e', // Green
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#84cc16', // Lime
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#6366f1'  // Indigo
  ];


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
            <p className="card-value">{(statsData.reduce((sum, item) => sum + item.avgResponseTime, 0) / statsData.length).toFixed(2)}ms</p>
            <p className="card-description">How fast your API responds</p>
          </div>
        </div>
        <div className="overview-card reliability-card">
          <div className="card-icon">🎯</div>
          <div className="card-content">
            <h3>Reliability</h3>
            <p className="card-value">{(statsData.reduce((sum, item) => sum + item.successRate, 0) / statsData.length).toFixed(2)}%</p>
            <p className="card-description">How often your API works correctly</p>
          </div>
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
              <p>{statsData.length > 0 ? statsData.reduce((best, current) => 
                current.successRate > best.successRate ? current : best
              ).name : 'N/A'}</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">⚠️</div>
            <div className="insight-content">
              <h4>Needs Attention</h4>
              <p>{statsData.length > 0 ? statsData.reduce((worst, current) => 
                current.successRate < worst.successRate ? current : worst
              ).name : 'N/A'}</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">⚡</div>
            <div className="insight-content">
              <h4>Fastest Response</h4>
              <p>{Math.min(...statsData.map(item => item.avgResponseTime)).toFixed(2)}ms</p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">📈</div>
            <div className="insight-content">
              <h4>Total Throughput</h4>
              <p>{statsData.reduce((sum, item) => sum + item.requestsPerSec, 0).toFixed(2)} req/s</p>
            </div>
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
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft' }} tickFormatter={(value) => value.toFixed(2)} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                formatter={(value, name) => [`${Number(value).toFixed(2)}ms`, name]}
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
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Requests per second', angle: -90, position: 'insideLeft' }} tickFormatter={(value) => value.toFixed(2)} />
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
        </div>

      {/* Additional Charts Row */}
      <div className="charts-row">
        {/* Success Rate Chart */}
        <div className="chart-container reliability-chart">
          <div className="chart-header">
            <h3 className="chart-title">✅ API Reliability Score</h3>
            <p className="chart-description">How reliable each API endpoint is (higher is better)</p>
          </div>
          <div className="chart-content">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} />
              <YAxis stroke="#a0a0a0" fontSize={12} label={{ value: 'Reliability %', angle: -90, position: 'insideLeft' }} tickFormatter={(value) => value.toFixed(2)} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px',
                  color: '#ffffff'
                }} 
                  formatter={(value, name) => [`${Number(value).toFixed(2)}%`, name]}
              />
              <Legend />
              <Area type="monotone" dataKey="successRate" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.7} name="Working Correctly" />
              <Area type="monotone" dataKey="failureRate" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.7} name="Having Issues" />
            </AreaChart>
          </ResponsiveContainer>
          </div>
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
                outerRadius={100}
                fill="#8884d8"
                dataKey="occurrences"
              >
                {failureBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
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
                formatter={(value, name, props) => [`${Number(value).toFixed(2)} times`, props.payload.error.substring(0, 30) + '...']}
              />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Custom Legend */}
          <div className="pie-chart-legend">
            {failureBreakdown.map((entry, index) => (
              <div key={index} className="legend-item">
                <div 
                  className="legend-color" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <div className="legend-text">
                  <span className="legend-label">{entry.error}</span>
                  <span className="legend-percentage">
                    {parseFloat(((entry.occurrences / failureBreakdown.reduce((sum, item) => sum + item.occurrences, 0)) * 100).toFixed(2))}%
                  </span>
                </div>
              </div>
            ))}
          </div>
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
                <th>📊 SLA Status</th>
              </tr>
            </thead>
            <tbody>
              {statsData.filter(item => !item.name.toLowerCase().includes('aggregated')).map((item, index) => (
                <tr key={index}>
                  <td className="endpoint-name">
                    {item.name}
                  </td>
                  <td className={`number-cell ${item.requestCount < 3 ? 'low-calls' : item.requestCount < 15 ? 'medium-calls' : 'high-calls'}`}>
                    {item.requestCount.toLocaleString()}
                  </td>
                  <td className={`number-cell ${item.failureCount > 0 ? 'failure-count' : 'success-count'}`}>
                    {item.failureCount.toLocaleString()}
                  </td>
                  <td className={`number-cell ${item.successRate < 80 ? 'low-success' : item.successRate < 95 ? 'medium-success' : 'high-success'}`}>
                    {item.successRate.toFixed(2)}%
                  </td>
                  <td className={`number-cell ${item.avgResponseTime > 8000 ? 'slow-speed' : item.avgResponseTime > 3000 ? 'medium-speed' : 'fast-speed'}`}>
                    {item.avgResponseTime.toFixed(2)}ms
                  </td>
                  <td className={`number-cell ${item.requestsPerSec < 0.1 ? 'low-throughput' : item.requestsPerSec < 0.3 ? 'medium-throughput' : 'high-throughput'}`}>
                    {item.requestsPerSec.toFixed(2)}
                  </td>
                  <td className={`sla-status ${item.successRate >= 95 && item.avgResponseTime <= 5000 ? 'sla-met' : 'sla-not-met'}`}>
                    {item.successRate >= 95 && item.avgResponseTime <= 5000 ? 'MET' : 'NOT MET'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default SummaryVisualizations;
