import React, { useState, useEffect } from 'react';
import { getSystemStatus, getSystemLogs, simulateEvent } from '../utils/api';

const AdminDashboard = ({ user, socket, onLogout }) => {
  const [systemStatus, setSystemStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logFilter, setLogFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadSystemStatus();
    loadLogs();
    
    // Set up real-time log updates
    if (socket) {
      socket.on('system-log', (log) => {
        setLogs(prev => [log, ...prev.slice(0, 99)]); // Keep latest 100 logs
      });
    }

    // Refresh status every 10 seconds
    const interval = setInterval(loadSystemStatus, 10000);

    return () => {
      clearInterval(interval);
      if (socket) {
        socket.off('system-log');
      }
    };
  }, [socket]);

  const loadSystemStatus = async () => {
    try {
      const response = await getSystemStatus();
      if (response.data.success) {
        setSystemStatus(response.data.status);
      }
    } catch (error) {
      console.error('Failed to load system status:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const response = await getSystemLogs({ 
        limit: 100,
        type: logFilter === 'all' ? undefined : logFilter 
      });
      if (response.data.success) {
        setLogs(response.data.logs);
      }
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  const handleSimulateEvent = async (eventType) => {
    try {
      await simulateEvent(eventType, { userId: 'demo-user' });
      // Refresh status after simulation
      setTimeout(loadSystemStatus, 1000);
    } catch (error) {
      console.error('Failed to simulate event:', error);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const tabs = [
    { id: 'overview', name: 'System Overview', icon: '🖥️' },
    { id: 'monitoring', name: 'Live Monitoring', icon: '📊' },
    { id: 'controls', name: 'System Controls', icon: '⚙️' },
    { id: 'logs', name: 'System Logs', icon: '📋' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="glass-card text-center p-8 animate-scale-in">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Loading System Status...</h2>
          <p className="text-gray-300">Initializing distributed systems monitoring</p>
        </div>
      </div>
    );
  }

  return (
    <div>

      {/* Navigation Tabs */}
      <div className="bg-black/10 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-4 px-6 font-medium text-sm transition-all duration-300 rounded-t-lg ${
                  activeTab === tab.id
                    ? 'text-white bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span className="text-lg">{tab.icon}</span>
                  <span>{tab.name}</span>
                </span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30 rounded-t-full"></div>
                )}
            </button>
            ))}
          </nav>
          </div>
        </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-slide-up">
        {/* System Status Cards */}
        {systemStatus && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Server Status */}
                <div className="glass-card p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">🖥️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">Server Status</h3>
                  </div>
                  <div className="space-y-3">
                {systemStatus.serverStatus.servers.map((server, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className={`text-sm ${getStatusColor(server.status)}`}>
                      {server.id}
                    </span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-700 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                server.load > 80 ? 'bg-red-500' : 
                                server.load > 60 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${server.load}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-300">{server.load}%</span>
                        </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Replication */}
                <div className="glass-card p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">🔄</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">Replication</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Total Chunks:</span>
                      <span className="text-white font-medium">{systemStatus.replicationMetrics.totalChunks}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Replicated:</span>
                      <span className="text-green-400 font-medium">{systemStatus.replicationMetrics.replicatedChunks}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Factor:</span>
                      <span className="text-blue-400 font-medium">{systemStatus.replicationMetrics.replicationFactor}</span>
                    </div>
              </div>
            </div>

            {/* Mutual Exclusion */}
                <div className="glass-card p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">🔒</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">Mutex Queue</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Queue Length:</span>
                      <span className="text-white font-medium">{systemStatus.mutualExclusionQueue.queueLength}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Current Holder:</span>
                      <span className="text-yellow-400 font-medium">{systemStatus.mutualExclusionQueue.currentHolder || 'None'}</span>
                    </div>
              </div>
            </div>

            {/* Cheating Stats */}
                <div className="glass-card p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">🛡️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">Cheating Detection</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Active Students:</span>
                      <span className="text-white font-medium">{systemStatus.cheatingStats.totalActiveStudents}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">With Warnings:</span>
                      <span className="text-yellow-400 font-medium">{systemStatus.cheatingStats.studentsWithWarnings}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300">Terminated:</span>
                      <span className="text-red-400 font-medium">{systemStatus.cheatingStats.terminatedStudents}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* System Health Overview */}
            <div className="glass-card p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📈</span>
                </div>
                <h2 className="text-xl font-bold text-white">System Health Overview</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white text-2xl">✅</span>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">98.5%</div>
                  <div className="text-sm text-gray-300">System Uptime</div>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white text-2xl">⚡</span>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">23ms</div>
                  <div className="text-sm text-gray-300">Avg Response Time</div>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white text-2xl">🔗</span>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">1,247</div>
                  <div className="text-sm text-gray-300">Active Connections</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'monitoring' && (
          <div className="space-y-8 animate-slide-up">
            <div className="glass-card p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📊</span>
                </div>
                <h2 className="text-xl font-bold text-white">Real-time System Monitoring</h2>
                <div className="flex items-center space-x-2 ml-auto">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-300">Live</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Live Metrics */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Live Metrics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">CPU Usage</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-700 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                        <span className="text-sm text-white">45%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Memory Usage</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-700 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: '67%' }}></div>
                        </div>
                        <span className="text-sm text-white">67%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Network I/O</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-700 rounded-full h-2">
                          <div className="bg-purple-500 h-2 rounded-full" style={{ width: '23%' }}></div>
                        </div>
                        <span className="text-sm text-white">23%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Active Processes */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Active Processes</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-300">Clock Sync Service</span>
                      <span className="text-green-400 text-sm">Running</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-300">Cheating Detection</span>
                      <span className="text-green-400 text-sm">Running</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-300">Load Balancer</span>
                      <span className="text-green-400 text-sm">Running</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                      <span className="text-gray-300">Replication Manager</span>
                      <span className="text-green-400 text-sm">Running</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="space-y-8 animate-slide-up">
            <div className="glass-card p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">⚙️</span>
                </div>
                <h2 className="text-xl font-bold text-white">System Controls</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <button
                  onClick={() => handleSimulateEvent('cheating')}
                  className="p-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-lg hover:from-red-500/30 hover:to-pink-500/30 transition-all duration-300 text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">🛡️</span>
                    <span className="font-semibold text-white">Simulate Cheating</span>
                  </div>
                  <p className="text-sm text-gray-300">Trigger cheating detection system</p>
                </button>

                <button
                  onClick={() => handleSimulateEvent('load')}
                  className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-lg hover:from-blue-500/30 hover:to-cyan-500/30 transition-all duration-300 text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">⚖️</span>
                    <span className="font-semibold text-white">Add Load</span>
                  </div>
                  <p className="text-sm text-gray-300">Simulate high server load</p>
                </button>

                <button
                  onClick={() => handleSimulateEvent('replication')}
                  className="p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg hover:from-purple-500/30 hover:to-pink-500/30 transition-all duration-300 text-left"
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">🔄</span>
                    <span className="font-semibold text-white">Create Chunk</span>
                  </div>
                  <p className="text-sm text-gray-300">Create new replication chunk</p>
                </button>
              </div>
            </div>

            {/* Lock Status */}
            {systemStatus && Object.keys(systemStatus.lockStatus).length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Active Locks</h3>
                <div className="space-y-3">
                  {Object.entries(systemStatus.lockStatus).map(([resource, lockInfo]) => (
                    <div key={resource} className="p-3 bg-gray-800/50 rounded-lg">
                      <div className="font-medium text-white mb-1">{resource}</div>
                      <div className="text-sm text-gray-300">
                        Status: <span className="text-green-400">{lockInfo.status}</span> | 
                        Readers: <span className="text-blue-400">{lockInfo.readers}</span> | 
                        Waiting: <span className="text-yellow-400">{lockInfo.waiting}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-8 animate-slide-up">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">📋</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">System Logs</h2>
                </div>
                <div className="flex space-x-2">
                  <select
                    value={logFilter}
                    onChange={(e) => setLogFilter(e.target.value)}
                    className="bg-gray-800/50 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Types</option>
                    <option value="cheating_detection">Cheating</option>
                    <option value="clock_sync">Clock Sync</option>
                    <option value="load_balancing">Load Balancing</option>
                    <option value="replication">Replication</option>
                    <option value="read_write_lock">Locks</option>
                    <option value="mutual_exclusion">Mutex</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-gray-400 text-2xl">📋</span>
                    </div>
                    <p className="text-gray-400">No logs available</p>
                  </div>
                ) : (
                  logs
                    .filter(log => logFilter === 'all' || log.type === logFilter)
                    .map((log, index) => (
                      <div
                        key={log.logId || index}
                        className={`p-3 rounded-lg border text-sm ${getSeverityColor(log.severity)}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium">{log.type.replace('_', ' ').toUpperCase()}</span>
                          <span className="text-xs opacity-75">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-gray-300">{log.message}</p>
                        {log.userId && (
                          <p className="text-xs opacity-75 mt-1">User: {log.userId}</p>
                        )}
                      </div>
                    ))
                )}
              </div>
                </div>
              </div>
            )}
      </main>
    </div>
  );
};

export default AdminDashboard;
