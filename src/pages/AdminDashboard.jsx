import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import api from '../utils/api';
import { Users, DoorOpen, Upload, LayoutGrid, QrCode, CheckCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRooms: 0,
    assignedStudents: 0,
    verifiedStudents: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [studentsRes, roomsRes, verificationRes] = await Promise.all([
        api.get('/students'),
        api.get('/rooms'),
        api.get('/verification/stats')
      ]);

      const assignedCount = studentsRes.data.students.filter(s => s.room).length;

      setStats({
        totalStudents: studentsRes.data.count,
        totalRooms: roomsRes.data.count,
        assignedStudents: assignedCount,
        verifiedStudents: verificationRes.data.stats.verified
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Upload Students',
      description: 'Upload student data via Excel file',
      icon: Upload,
      link: '/admin/upload-students',
      color: 'blue'
    },
    {
      title: 'Create Room',
      description: 'Create new exam hall room',
      icon: DoorOpen,
      link: '/admin/create-room',
      color: 'green'
    },
    {
      title: 'Arrange Seats',
      description: 'Allocate seats to students',
      icon: LayoutGrid,
      link: '/admin/arrange-seats',
      color: 'purple'
    },
    {
      title: 'View Rooms',
      description: 'Manage exam rooms',
      icon: DoorOpen,
      link: '/admin/rooms',
      color: 'orange'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage exam hall seating and student verification</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Students</p>
                <p className="text-3xl font-bold text-gray-800">
                  {loading ? '...' : stats.totalStudents}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Rooms</p>
                <p className="text-3xl font-bold text-gray-800">
                  {loading ? '...' : stats.totalRooms}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DoorOpen className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Assigned Students</p>
                <p className="text-3xl font-bold text-gray-800">
                  {loading ? '...' : stats.assignedStudents}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <LayoutGrid className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Verified Students</p>
                <p className="text-3xl font-bold text-gray-800">
                  {loading ? '...' : stats.verifiedStudents}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card title="Quick Actions">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className={`p-6 border-2 border-${action.color}-200 rounded-xl hover:border-${action.color}-400 hover:shadow-lg transition-all duration-200 bg-${action.color}-50 group`}
              >
                <div className={`w-12 h-12 bg-${action.color}-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <action.icon className={`w-6 h-6 text-${action.color}-600`} />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <div className="mt-8">
          <Card title="System Overview">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Student Management</span>
                </div>
                <Link to="/admin/upload-students" className="text-blue-600 hover:text-blue-700 font-medium">
                  Manage →
                </Link>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <DoorOpen className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Room Management</span>
                </div>
                <Link to="/admin/rooms" className="text-green-600 hover:text-green-700 font-medium">
                  Manage →
                </Link>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <LayoutGrid className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">Seat Allocation</span>
                </div>
                <Link to="/admin/arrange-seats" className="text-purple-600 hover:text-purple-700 font-medium">
                  Allocate →
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
