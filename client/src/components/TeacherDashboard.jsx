import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createExam, startExam, getExamResults, releaseMarks } from '../utils/api';

const TeacherDashboard = ({ user, socket, onLogout, addToast }) => {
  const [stats, setStats] = useState({
    totalExams: 0,
    activeExams: 0,
    totalStudents: 0,
    averageScore: 0
  });

  useEffect(() => {
    // Load teacher stats
    loadTeacherStats();
  }, []);

  const loadTeacherStats = async () => {
    try {
      // This would typically come from an API
      // For now, we'll use mock data
      setStats({
        totalExams: 8,
        activeExams: 2,
        totalStudents: 45,
        averageScore: 78.5
      });
    } catch (error) {
      console.error('Failed to load teacher stats:', error);
    }
  };

  return (
            <div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Teaching Dashboard</h2>
          <p className="text-gray-600">Create exams, monitor students, and manage grades efficiently.</p>
        </div>


        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link to="/teacher/create" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📝</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Exam</h3>
              <p className="text-gray-600 text-sm mb-4">Design and create new exams with questions</p>
              <div className="text-blue-600 font-medium group-hover:text-blue-700">Create Now →</div>
            </div>
          </Link>

          <Link to="/teacher/exams" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Live Monitor</h3>
              <p className="text-gray-600 text-sm mb-4">Start an exam from Manage Exams to monitor</p>
              <div className="text-green-600 font-medium group-hover:text-green-700">Go to Manage Exams →</div>
                </div>
          </Link>

          <Link to="/teacher/results" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📈</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">View Results</h3>
              <p className="text-gray-600 text-sm mb-4">Analyze exam results and performance</p>
              <div className="text-purple-600 font-medium group-hover:text-purple-700">View Results →</div>
                </div>
          </Link>

          <Link to="/teacher/exams" className="modern-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📚</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage Exams</h3>
              <p className="text-gray-600 text-sm mb-4">View, edit, and organize all your exams</p>
              <div className="text-indigo-600 font-medium group-hover:text-indigo-700">Manage Exams →</div>
            </div>
          </Link>
                  </div>

        {/* Additional Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Removed Analytics and Grade Management cards per requirement */}
                </div>

        {/* Recent Activity */}
        <div className="modern-card">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-3">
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
                  <div className="font-medium text-gray-900">Exam "Data Structures" completed</div>
                  <div className="text-sm text-gray-600">25 students participated • 2 hours ago</div>
            </div>
          </div>
              
              <div className="flex items-center space-x-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📝</span>
                    </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">New exam "Algorithms" created</div>
                  <div className="text-sm text-gray-600">30 questions • 1 day ago</div>
                  </div>
                </div>

              <div className="flex items-center space-x-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">⚠️</span>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Warning issued to student during exam</div>
                  <div className="text-sm text-gray-600">Tab switching detected • 2 days ago</div>
                          </div>
                        </div>
                  </div>
                </div>
          </div>
    </div>
  );
};

export default TeacherDashboard;
