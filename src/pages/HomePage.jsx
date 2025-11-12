import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Users, DoorOpen, QrCode, CheckCircle } from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: Users,
      title: 'Student Management',
      description: 'Upload and manage student data via Excel files',
      color: 'blue'
    },
    {
      icon: DoorOpen,
      title: 'Room Creation',
      description: 'Create exam rooms with custom seating capacity',
      color: 'green'
    },
    {
      icon: QrCode,
      title: 'QR Code Generation',
      description: 'Automatic QR code generation for each student',
      color: 'purple'
    },
    {
      icon: CheckCircle,
      title: 'Smart Verification',
      description: 'Real-time student verification via QR scanning',
      color: 'orange'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="inline-block w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-6">
            <span className="text-white font-bold text-4xl">SE</span>
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Smart Exam Hall Seating System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Automated seating allocation and verification system for examination halls
          </p>
          
          {!user ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/login"
                className="inline-flex items-center space-x-2 px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-lg font-medium shadow-lg"
              >
                <span>Login</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center space-x-2 px-8 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition text-lg font-medium shadow-lg"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ) : (
            <Link
              to={user.role === 'admin' ? '/admin/dashboard' : user.role === 'teacher' ? '/teacher/scanner' : '/student/dashboard'}
              className="inline-flex items-center space-x-2 px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-lg font-medium shadow-lg"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition">
              <div className={`w-12 h-12 bg-${feature.color}-100 rounded-lg flex items-center justify-center mb-4`}>
                <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 font-bold text-2xl">1</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Upload Students</h3>
              <p className="text-sm text-gray-600">
                Admin uploads student data via Excel file with exam details
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold text-2xl">2</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Allocate Seats</h3>
              <p className="text-sm text-gray-600">
                System automatically assigns seats and generates QR codes
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 font-bold text-2xl">3</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Verify Entry</h3>
              <p className="text-sm text-gray-600">
                Invigilators scan QR codes to verify students at exam hall
              </p>
            </div>
          </div>
        </div>

        {/* User Roles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
            <h3 className="text-xl font-bold mb-2">Admin</h3>
            <p className="text-blue-100 text-sm mb-4">
              Manage students, create rooms, and allocate seats
            </p>
            <ul className="text-sm space-y-2 text-blue-100">
              <li>• Upload student data</li>
              <li>• Create exam rooms</li>
              <li>• Auto seat allocation</li>
              <li>• View statistics</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
            <h3 className="text-xl font-bold mb-2">Teacher/Invigilator</h3>
            <p className="text-green-100 text-sm mb-4">
              Verify students using QR code scanner
            </p>
            <ul className="text-sm space-y-2 text-green-100">
              <li>• Scan QR codes</li>
              <li>• Verify student entry</li>
              <li>• Real-time validation</li>
              <li>• Track verification</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
            <h3 className="text-xl font-bold mb-2">Student</h3>
            <p className="text-purple-100 text-sm mb-4">
              View seat allocation and download admit card
            </p>
            <ul className="text-sm space-y-2 text-purple-100">
              <li>• View seat details</li>
              <li>• Download admit card</li>
              <li>• QR code access</li>
              <li>• Exam information</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-800 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400">
            © 2024 Smart Exam Hall Seating System. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
