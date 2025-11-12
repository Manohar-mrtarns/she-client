import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import { Download, MapPin, Calendar, User, BookOpen, CheckCircle, XCircle } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);

  useEffect(() => {
    if (user) {
      setStudent(user);
    }
  }, [user]);

  const downloadAdmitCard = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 800;
    canvas.height = 1000;
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Header
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, canvas.width, 120);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EXAM ADMIT CARD', canvas.width / 2, 50);
    ctx.font = '18px Arial';
    ctx.fillText('Smart Exam Hall Seating System', canvas.width / 2, 85);
    
    // Student Details
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('Student Information', 50, 170);
    
    ctx.font = '18px Arial';
    const details = [
      `Name: ${student?.name || 'N/A'}`,
      `Roll Number: ${student?.rollNumber || 'N/A'}`,
      `Class: ${student?.class || 'N/A'}`,
      `Exam: ${student?.examName || 'N/A'}`,
      `Date: ${student?.examDate || 'N/A'}`,
      '',
      'Seat Allocation:',
      `Room: ${student?.room?.roomNumber || 'Not Assigned'}`,
      `Row: ${student?.seatPosition?.row || 'N/A'}`,
      `Column: ${student?.seatPosition?.column || 'N/A'}`
    ];
    
    let yPos = 210;
    details.forEach(detail => {
      ctx.fillText(detail, 50, yPos);
      yPos += 35;
    });
    
    // QR Code
    if (student?.qrCode) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Scan QR Code for Verification', canvas.width / 2, 650);
        
        const qrSize = 250;
        const qrX = (canvas.width - qrSize) / 2;
        ctx.drawImage(img, qrX, 680, qrSize, qrSize);
        
        // Download
        const link = document.createElement('a');
        link.download = `admit-card-${student.rollNumber}.png`;
        link.href = canvas.toDataURL();
        link.click();
      };
      img.src = student.qrCode;
    } else {
      const link = document.createElement('a');
      link.download = `admit-card-${student.rollNumber}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  if (!student) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Student Dashboard</h1>
          <p className="text-gray-600">View your exam seat allocation and download admit card</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student Info Card */}
          <Card title="Personal Information">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-semibold text-gray-800">{student.name}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">Roll Number</p>
                  <p className="font-semibold text-gray-800">{student.rollNumber}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">Class</p>
                  <p className="font-semibold text-gray-800">{student.class}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Exam Info Card */}
          <Card title="Exam Information">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <BookOpen className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Exam Name</p>
                  <p className="font-semibold text-gray-800">{student.examName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Exam Date</p>
                  <p className="font-semibold text-gray-800">{student.examDate}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {student.isVerified ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-gray-400" />
                )}
                <div>
                  <p className="text-sm text-gray-500">Verification Status</p>
                  <p className={`font-semibold ${student.isVerified ? 'text-green-600' : 'text-gray-600'}`}>
                    {student.isVerified ? 'Verified' : 'Not Verified'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Seat Allocation Card */}
          <Card title="Seat Allocation">
            {student.room && student.seatPosition?.row && student.seatPosition?.column ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-sm text-gray-500">Room Number</p>
                    <p className="font-semibold text-gray-800 text-xl">{student.room.roomNumber}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Row</p>
                    <p className="font-bold text-2xl text-blue-600">{student.seatPosition.row}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Column</p>
                    <p className="font-bold text-2xl text-blue-600">{student.seatPosition.column}</p>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                  <p className="text-green-800 font-medium">
                    ✓ Your seat has been allocated successfully!
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800">
                  ⚠ Seat not allocated yet. Please contact the administrator.
                </p>
              </div>
            )}
          </Card>

          {/* QR Code Card */}
          <Card title="QR Code for Verification">
            {student.qrCode ? (
              <div className="flex flex-col items-center">
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200 mb-4">
                  <img 
                    src={student.qrCode} 
                    alt="Student QR Code" 
                    className="w-64 h-64"
                  />
                </div>
                <p className="text-sm text-gray-600 text-center mb-4">
                  Show this QR code to the invigilator for verification
                </p>
                <Button
                  onClick={downloadAdmitCard}
                  icon={Download}
                  className="w-full"
                >
                  Download Admit Card
                </Button>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                <p className="text-gray-600">
                  QR Code will be generated after seat allocation
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
