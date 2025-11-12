import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import api from '../utils/api';
import { QrCode, CheckCircle, XCircle, AlertCircle, RotateCcw } from 'lucide-react';

const ScannerPage = () => {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const scannerRef = useRef(null);
  const html5QrcodeScannerRef = useRef(null);

  useEffect(() => {
    fetchStats();
    fetchRooms();
  }, []);

  useEffect(() => {
    if (scanning && !html5QrcodeScannerRef.current) {
      html5QrcodeScannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        { 
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        false
      );

      html5QrcodeScannerRef.current.render(onScanSuccess, onScanError);
    }

    return () => {
      if (html5QrcodeScannerRef.current) {
        html5QrcodeScannerRef.current.clear().catch(err => console.error(err));
        html5QrcodeScannerRef.current = null;
      }
    };
  }, [scanning]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/verification/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.rooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const onScanSuccess = async (decodedText, decodedResult) => {
    if (!result) {
      try {
        const response = await api.post('/verification/verify', {
          qrData: decodedText,
          roomId: selectedRoom || null
        });

        setResult(response.data);
        setScanning(false);
        
        if (html5QrcodeScannerRef.current) {
          html5QrcodeScannerRef.current.clear();
          html5QrcodeScannerRef.current = null;
        }
        
        fetchStats();

        // Auto-reset after 5 seconds
        setTimeout(() => {
          setResult(null);
        }, 5000);
      } catch (error) {
        setResult({
          success: false,
          allowed: false,
          message: 'Verification failed',
          reason: error.response?.data?.message || 'Server error'
        });
        setScanning(false);
        
        if (html5QrcodeScannerRef.current) {
          html5QrcodeScannerRef.current.clear();
          html5QrcodeScannerRef.current = null;
        }

        setTimeout(() => {
          setResult(null);
        }, 5000);
      }
    }
  };

  const onScanError = (error) => {
    // Ignore scan errors (they happen continuously while scanning)
  };

  const resetScanner = () => {
    setResult(null);
    setScanning(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">QR Code Scanner</h1>
          <p className="text-gray-600">Scan student QR codes for verification</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Total Students</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Verified</p>
                <p className="text-3xl font-bold text-green-600">{stats.verified}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Pending</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Completion</p>
                <p className="text-3xl font-bold text-blue-600">{stats.percentage}%</p>
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card title="Scanner">
              <div className="space-y-6">
                {/* Room Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Room (Optional)
                  </label>
                  <select
                    value={selectedRoom}
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">All Rooms</option>
                    {rooms.map((room) => (
                      <option key={room._id} value={room._id}>
                        {room.roomNumber} - {room.roomName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Scanner Area */}
                <div className="relative">
                  {scanning && !result ? (
                    <div id="qr-reader" className="rounded-lg overflow-hidden"></div>
                  ) : (
                    <div className="bg-gray-100 rounded-lg p-12 text-center">
                      <QrCode className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-6">
                        {result ? 'Scan complete' : 'Click below to start scanning'}
                      </p>
                      <Button
                        onClick={() => setScanning(true)}
                        disabled={scanning}
                        icon={QrCode}
                      >
                        Start Scanning
                      </Button>
                    </div>
                  )}
                </div>

                {/* Result Display */}
                {result && (
                  <div className={`p-6 rounded-lg border-2 ${
                    result.allowed
                      ? 'bg-green-50 border-green-500'
                      : 'bg-red-50 border-red-500'
                  }`}>
                    <div className="flex items-center space-x-4 mb-4">
                      {result.allowed ? (
                        <CheckCircle className="w-16 h-16 text-green-600" />
                      ) : (
                        <XCircle className="w-16 h-16 text-red-600" />
                      )}
                      <div>
                        <h3 className={`text-2xl font-bold ${
                          result.allowed ? 'text-green-800' : 'text-red-800'
                        }`}>
                          {result.allowed ? '✅ ALLOWED' : '❌ NOT ALLOWED'}
                        </h3>
                        <p className={`text-lg ${
                          result.allowed ? 'text-green-700' : 'text-red-700'
                        }`}>
                          {result.message}
                        </p>
                      </div>
                    </div>

                    {result.student && (
                      <div className="bg-white rounded-lg p-4 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-gray-600">Roll Number:</span>
                            <p className="font-semibold">{result.student.rollNumber}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Name:</span>
                            <p className="font-semibold">{result.student.name}</p>
                          </div>
                          {result.student.class && (
                            <div>
                              <span className="text-gray-600">Class:</span>
                              <p className="font-semibold">{result.student.class}</p>
                            </div>
                          )}
                          {result.student.room && (
                            <div>
                              <span className="text-gray-600">Room:</span>
                              <p className="font-semibold">{result.student.room}</p>
                            </div>
                          )}
                          {result.student.seatPosition && (
                            <div className="col-span-2">
                              <span className="text-gray-600">Seat:</span>
                              <p className="font-semibold">{result.student.seatPosition}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {result.reason && !result.allowed && (
                      <div className="mt-4 bg-red-100 border border-red-300 rounded-lg p-3">
                        <p className="text-red-800 font-medium">
                          <AlertCircle className="w-4 h-4 inline mr-2" />
                          {result.reason}
                        </p>
                      </div>
                    )}

                    <Button
                      onClick={resetScanner}
                      icon={RotateCcw}
                      variant="secondary"
                      className="w-full mt-4"
                    >
                      Scan Next Student
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div>
            <Card title="Instructions">
              <div className="space-y-4 text-sm">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">1</span>
                  </div>
                  <p className="text-gray-700">
                    Click "Start Scanning" to activate the camera
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">2</span>
                  </div>
                  <p className="text-gray-700">
                    Ask the student to show their QR code admit card
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">3</span>
                  </div>
                  <p className="text-gray-700">
                    Hold the QR code in front of the camera
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">4</span>
                  </div>
                  <p className="text-gray-700">
                    System will automatically verify and show result
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 font-bold text-xs">5</span>
                  </div>
                  <p className="text-gray-700">
                    Allow entry only if status shows "✅ ALLOWED"
                  </p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800 font-medium mb-2">⚠ Important Notes:</p>
                <ul className="text-xs text-yellow-700 space-y-1 list-disc list-inside">
                  <li>Students can only be verified once</li>
                  <li>Wrong room students will be rejected</li>
                  <li>Ensure good lighting for scanning</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScannerPage;
