const { v4: uuidv4 } = require('uuid');

class SystemLogs {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
    this.io = null;
  }

  initialize(io) {
    this.io = io;
    console.log('System logs initialized with WebSocket support');
  }

  addLog({ type, message, userId = null, examId = null, metadata = {}, severity = 'info' }) {
    const log = {
      logId: uuidv4(),
      type,
      message,
      userId,
      examId,
      metadata,
      severity,
      timestamp: new Date().toISOString(),
      createdAt: Date.now()
    };

    // Add to in-memory logs
    this.logs.unshift(log);
    
    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Broadcast to admin clients via WebSocket
    if (this.io) {
      this.io.to('admin').emit('system-log', log);
    }

    // Console output for development
    const logLevel = severity === 'error' || severity === 'critical' ? 'error' : 'log';
    console[logLevel](`[${type.toUpperCase()}] ${message}`, metadata);

    // Store in MongoDB if available (simplified - in production you'd want proper error handling)
    this.saveToDatabase(log).catch(err => {
      console.warn('Failed to save log to database:', err.message);
    });

    return log;
  }

  async saveToDatabase(log) {
    try {
      const SystemLog = require('../models/SystemLog');
      const dbLog = new SystemLog(log);
      await dbLog.save();
    } catch (error) {
      // Silently fail if MongoDB is not available
      // In production, you might want to use a fallback storage
    }
  }

  getLogs(filters = {}) {
    let filteredLogs = [...this.logs];

    // Filter by type
    if (filters.type && filters.type !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.type === filters.type);
    }

    // Filter by severity
    if (filters.severity && filters.severity !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.severity === filters.severity);
    }

    // Filter by user
    if (filters.userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === filters.userId);
    }

    // Filter by exam
    if (filters.examId) {
      filteredLogs = filteredLogs.filter(log => log.examId === filters.examId);
    }

    // Filter by time range
    if (filters.since) {
      const sinceTime = new Date(filters.since).getTime();
      filteredLogs = filteredLogs.filter(log => log.createdAt >= sinceTime);
    }

    // Limit results
    const limit = Math.min(filters.limit || 100, 500);
    return filteredLogs.slice(0, limit);
  }

  getLogsByType(type, limit = 50) {
    return this.logs
      .filter(log => log.type === type)
      .slice(0, limit);
  }

  getRecentLogs(limit = 50) {
    return this.logs.slice(0, limit);
  }

  getLogStats() {
    const recentLogs = this.logs.slice(0, 100); // Last 100 logs
    
    const stats = {
      total: this.logs.length,
      recent: recentLogs.length,
      byType: {},
      bySeverity: {},
      lastHour: 0
    };

    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    for (const log of recentLogs) {
      // Count by type
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
      
      // Count by severity
      stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
      
      // Count recent logs
      if (log.createdAt > oneHourAgo) {
        stats.lastHour++;
      }
    }

    return stats;
  }

  // Utility methods for specific log types
  logCheatingEvent(userId, examId, action, metadata = {}) {
    return this.addLog({
      type: 'cheating_detection',
      message: `Cheating event: ${action} for student ${userId}`,
      userId,
      examId,
      metadata: { action, ...metadata },
      severity: action.includes('terminate') ? 'critical' : 'warning'
    });
  }

  logClockSync(clientId, offset, metadata = {}) {
    return this.addLog({
      type: 'clock_sync',
      message: `Clock sync completed for client ${clientId}, offset: ${offset}ms`,
      metadata: { clientId, offset, ...metadata },
      severity: 'info'
    });
  }

  logLoadBalancing(action, server, metadata = {}) {
    return this.addLog({
      type: 'load_balancing',
      message: `Load balancing: ${action} on ${server}`,
      metadata: { action, server, ...metadata },
      severity: action.includes('activated') ? 'warning' : 'info'
    });
  }

  logReplication(action, chunkId, metadata = {}) {
    return this.addLog({
      type: 'replication',
      message: `Replication: ${action} for chunk ${chunkId}`,
      metadata: { action, chunkId, ...metadata },
      severity: action.includes('failed') ? 'error' : 'info'
    });
  }

  logMutualExclusion(userId, resource, action, metadata = {}) {
    return this.addLog({
      type: 'mutual_exclusion',
      message: `Mutual exclusion: ${action} for user ${userId} on ${resource}`,
      userId,
      metadata: { action, resource, ...metadata },
      severity: 'info'
    });
  }

  logReadWriteLock(userId, resource, lockType, action, metadata = {}) {
    return this.addLog({
      type: 'read_write_lock',
      message: `${lockType} lock ${action} for user ${userId} on ${resource}`,
      userId,
      metadata: { lockType, action, resource, ...metadata },
      severity: action.includes('conflict') ? 'warning' : 'info'
    });
  }

  logExamEvent(examId, action, userId = null, metadata = {}) {
    return this.addLog({
      type: 'exam_event',
      message: `Exam event: ${action} for exam ${examId}`,
      userId,
      examId,
      metadata: { action, ...metadata },
      severity: 'info'
    });
  }

  logSystemError(message, metadata = {}) {
    return this.addLog({
      type: 'system_error',
      message: `System error: ${message}`,
      metadata,
      severity: 'error'
    });
  }

  // Clear old logs (for maintenance)
  clearOldLogs(olderThanHours = 24) {
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);
    const originalLength = this.logs.length;
    this.logs = this.logs.filter(log => log.createdAt > cutoffTime);
    
    const removedCount = originalLength - this.logs.length;
    if (removedCount > 0) {
      console.log(`Cleared ${removedCount} old logs (older than ${olderThanHours} hours)`);
    }
    
    return removedCount;
  }
}

module.exports = new SystemLogs();
