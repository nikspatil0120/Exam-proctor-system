import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSystemLogs } from '../../utils/api';

const AdminSystemLogs = ({ user, socket, onLogout, addToast }) => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logFilter, setLogFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadLogs();
    
    // Auto-refresh every 10 seconds if enabled
    let interval;
    if (autoRefresh) {
      interval = setInterval(loadLogs, 10000);
    }
    
    return () => clearInterval(interval);
  }, [logFilter, severityFilter, autoRefresh]);

  const loadLogs = async () => {
    try {
      const response = await getSystemLogs({ 
        limit: 100,
        type: logFilter === 'all' ? undefined : logFilter,
        severity: severityFilter === 'all' ? undefined : severityFilter
      });
      if (response.data.success) {
        setLogs(response.data.logs || []);
      }
    } catch (error) {
      console.error('Failed to load logs:', error);
      addToast('Failed to load system logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-900/20 border-red-500/30';
      case 'error': return 'text-red-400 bg-red-900/20 border-red-500/30';
      case 'warning': return 'text-yellow-400 bg-yellow-900/20 border-yellow-500/30';
      case 'info': 
      default: return 'text-blue-400 bg-blue-900/20 border-blue-500/30';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return '🚨';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': 
      default: return 'ℹ️';
    }
  };

  // Pretty labels for user/exam
  const getUserLabel = (log) => {
    const roll = log?.metadata?.rollNo || log?.rollNo;
    const name = log?.metadata?.userName || log?.metadata?.name || log?.userName;
    // Prefer roll number, then name; avoid showing raw IDs unless nothing else exists
    return roll || name || '';
  };

  const getExamLabel = (log) => {
    const title = log?.metadata?.examTitle || log?.metadata?.examName || log?.examTitle;
    // Do not append IDs; strictly show names/titles only
    return title || '';
  };

  const getDisplayMessage = (log) => {
    try {
      let msg = String(log.message || '');
      const userLabel = getUserLabel(log);
      const examLabel = getExamLabel(log);
      if (log.userId && userLabel && userLabel !== log.userId) {
        msg = msg.replaceAll(String(log.userId), userLabel);
      }
      const examId = log.examId || log?.metadata?.examId;
      if (examId && examLabel && examLabel !== examId) {
        msg = msg.replaceAll(String(examId), examLabel);
      }
      return msg;
    } catch {
      return log.message;
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchTerm === '' || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.userId && log.userId.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesSearch;
  });

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'Type', 'Severity', 'Message', 'User ID'],
      ...filteredLogs.map(log => [
        new Date(log.timestamp).toISOString(),
        log.type,
        log.severity,
        log.message,
        log.userId || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    addToast('Logs exported successfully!', 'success');
  };

  const clearLogs = () => {
    if (window.confirm('Are you sure you want to clear all logs? This action cannot be undone.')) {
      setLogs([]);
      addToast('Logs cleared successfully', 'success');
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="glass-card text-center p-8 animate-scale-in">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Loading System Logs...</h2>
          <p className="text-gray-300">Fetching system logs and events</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">⚙️</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">System Logs</h1>
                <p className="text-sm text-gray-300">Monitor System Events & Activities</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                <span className="text-sm text-gray-300">{autoRefresh ? 'Auto-refresh' : 'Manual'}</span>
              </div>
              <button onClick={() => navigate('/admin')} className="btn-secondary">
                Back to Dashboard
              </button>
              <button onClick={onLogout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">System Logs</h2>
          <p className="text-gray-300">Monitor and analyze system events, errors, and activities.</p>
        </div>

        {/* Controls */}
        <div className="glass-card p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800/50 border border-gray-600 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                />
                <svg className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Type Filter */}
              <select
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value)}
                className="bg-gray-800/50 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="cheating_detection">Cheating Detection</option>
                <option value="clock_sync">Clock Sync</option>
                <option value="load_balancing">Load Balancing</option>
                <option value="replication">Replication</option>
                <option value="read_write_lock">Read/Write Locks</option>
                <option value="mutual_exclusion">Mutual Exclusion</option>
                <option value="system">System</option>
              </select>

              {/* Severity Filter */}
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="bg-gray-800/50 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </div>

            <div className="flex space-x-3">
              {/* Auto-refresh Toggle */}
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  autoRefresh 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
              >
                {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
              </button>

              {/* Export */}
              <button
                onClick={exportLogs}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all duration-300"
              >
                Export CSV
              </button>

              {/* Clear */}
              <button
                onClick={clearLogs}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all duration-300"
              >
                Clear Logs
              </button>

              {/* Refresh */}
              <button
                onClick={loadLogs}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-all duration-300"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Logs Display */}
        <div className="glass-card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">System Events</h3>
            <div className="text-sm text-gray-400">
              Showing {filteredLogs.length} of {logs.length} logs
            </div>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-gray-400 text-2xl">📋</span>
                </div>
                <p className="text-gray-400">No logs found matching your criteria</p>
                <p className="text-sm text-gray-500 mt-2">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              filteredLogs.map((log, index) => (
                <div
                  key={log.logId || index}
                  className={`p-4 rounded-lg border text-sm ${getSeverityColor(log.severity)}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{getSeverityIcon(log.severity)}</span>
                      <div>
                        <span className="font-medium text-white">
                          {log.type.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-gray-700 text-gray-300">
                          {log.severity.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  
                  <p className="text-gray-300 mb-2">{getDisplayMessage(log)}</p>
                  
                  {(log.userId || log?.metadata?.userName) && (
                    <div className="text-xs text-gray-400">
                      User: <span className="text-blue-400">{getUserLabel(log)}</span>
                    </div>
                  )}

                  {(log.examId || log?.metadata?.examTitle || log?.metadata?.examName) && (
                    <div className="text-xs text-gray-400">
                      Exam: <span className="text-emerald-400">{getExamLabel(log)}</span>
                    </div>
                  )}
                  
                  {log.details && (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-300">
                        View Details
                      </summary>
                      <pre className="mt-2 text-xs text-gray-400 bg-gray-800/50 p-2 rounded overflow-x-auto">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Log Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="glass-card text-center p-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">ℹ️</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {logs.filter(log => log.severity === 'info').length}
            </div>
            <div className="text-sm text-gray-300">Info Logs</div>
          </div>
          
          <div className="glass-card text-center p-6">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">⚠️</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {logs.filter(log => log.severity === 'warning').length}
            </div>
            <div className="text-sm text-gray-300">Warnings</div>
          </div>
          
          <div className="glass-card text-center p-6">
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">❌</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {logs.filter(log => log.severity === 'error').length}
            </div>
            <div className="text-sm text-gray-300">Errors</div>
          </div>
          
          <div className="glass-card text-center p-6">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-xl">🚨</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {logs.filter(log => log.severity === 'critical').length}
            </div>
            <div className="text-sm text-gray-300">Critical</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSystemLogs;
