import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getExamForStudent, submitExam, getStudentMarks } from '../utils/api';

const StudentDashboard = ({ user, socket, onLogout, addToast }) => {
  const [stats, setStats] = useState({
    totalExams: 0,
    completedExams: 0,
    averageScore: 0,
    activeExams: 0
  });

  useEffect(() => {
    // Load student stats
    loadStudentStats();
  }, []);

  const loadStudentStats = async () => {
    try {
      // This would typically come from an API
      // For now, we'll use mock data
      setStats({
        totalExams: 5,
        completedExams: 3,
        averageScore: 85.5,
        activeExams: 2
      });
    } catch (error) {
      console.error('Failed to load student stats:', error);
    }
  };

  return (
    <div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Dashboard</h2>
          <p className="text-gray-600">Manage your exams, view results, and track your academic progress.</p>
        </div>


        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link to="/student/exams" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📚</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Available Exams</h3>
              <p className="text-gray-600 text-sm mb-4">Browse and join available exams</p>
              <div className="text-blue-600 font-medium group-hover:text-blue-700">View Exams →</div>
            </div>
          </Link>

          <Link to="/student/marks" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">View Marks</h3>
              <p className="text-gray-600 text-sm mb-4">Check your exam results and performance</p>
              <div className="text-green-600 font-medium group-hover:text-green-700">View Results →</div>
            </div>
          </Link>

          <Link to="/student/analytics" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📈</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance Analytics</h3>
              <p className="text-gray-600 text-sm mb-4">Track your academic progress over time</p>
              <div className="text-purple-600 font-medium group-hover:text-purple-700">View Analytics →</div>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="modern-card">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">🕒</span>
              </span>
              Recent Activity
            </h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✅</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Completed: Data Structures Exam</div>
                  <div className="text-sm text-gray-600">Score: 85/100 • 2 hours ago</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📝</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Started: Algorithms Exam</div>
                  <div className="text-sm text-gray-600">In progress • 1 day ago</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">⚠️</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Warning: Tab switching detected</div>
                  <div className="text-sm text-gray-600">During Database Systems exam • 3 days ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export default StudentDashboard;
