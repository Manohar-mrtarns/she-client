import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import api from '../utils/api';
import { LayoutGrid, Users, DoorOpen, CheckCircle, AlertCircle } from 'lucide-react';

const ArrangeSeatsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchRooms();
    fetchUnassignedStudents();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.rooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const fetchUnassignedStudents = async () => {
    try {
      const response = await api.get('/students/unassigned');
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleStudentToggle = (studentId) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s._id));
    }
  };

  const handleAllocate = async () => {
    if (!selectedRoom) {
      setMessage({ type: 'error', text: 'Please select a room' });
      return;
    }

    if (selectedStudents.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one student' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await api.post('/rooms/allocate', {
        roomId: selectedRoom,
        studentIds: selectedStudents
      });

      setMessage({ type: 'success', text: response.data.message });
      setSelectedStudents([]);
      setSelectedRoom('');
      fetchUnassignedStudents();
      fetchRooms();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to allocate seats'
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedRoomData = rooms.find(r => r._id === selectedRoom);
  const availableSeats = selectedRoomData ? selectedRoomData.capacity - (selectedRoomData.students?.length || 0) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Arrange Seats</h1>
          <p className="text-gray-600">Allocate students to exam rooms automatically</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card title={`Unassigned Students (${students.length})`}>
              {students.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No unassigned students</p>
                </div>
              ) : (
                <>
                  <div className="mb-4 flex justify-between items-center">
                    <button
                      onClick={handleSelectAll}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
                    </button>
                    <span className="text-sm text-gray-600">
                      {selectedStudents.length} selected
                    </span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            <input
                              type="checkbox"
                              checked={selectedStudents.length === students.length}
                              onChange={handleSelectAll}
                              className="rounded"
                            />
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {students.map((student) => (
                          <tr
                            key={student._id}
                            className={`hover:bg-gray-50 cursor-pointer ${
                              selectedStudents.includes(student._id) ? 'bg-blue-50' : ''
                            }`}
                            onClick={() => handleStudentToggle(student._id)}
                          >
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={selectedStudents.includes(student._id)}
                                onChange={() => handleStudentToggle(student._id)}
                                className="rounded"
                              />
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-800">{student.rollNumber}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{student.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{student.class}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{student.examName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </Card>
          </div>

          <div>
            <Card title="Allocation Settings">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Room
                  </label>
                  <select
                    value={selectedRoom}
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Choose a room...</option>
                    {rooms.map((room) => (
                      <option key={room._id} value={room._id}>
                        {room.roomNumber} - {room.roomName} ({room.capacity - (room.students?.length || 0)} seats available)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedRoomData && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Room:</span>
                      <span className="font-medium">{selectedRoomData.roomNumber}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Layout:</span>
                      <span className="font-medium">{selectedRoomData.rows} × {selectedRoomData.columns}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total Capacity:</span>
                      <span className="font-medium">{selectedRoomData.capacity}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Occupied:</span>
                      <span className="font-medium">{selectedRoomData.students?.length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Available:</span>
                      <span className="font-medium text-green-600">{availableSeats}</span>
                    </div>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <LayoutGrid className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800 mb-1">Auto Allocation</p>
                      <p className="text-xs text-blue-700">
                        Students will be automatically assigned to seats in row-column order
                      </p>
                    </div>
                  </div>
                </div>

                {message && (
                  <div className={`p-4 rounded-lg ${
                    message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className="flex items-start space-x-3">
                      {message.type === 'success' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                      )}
                      <p className={`text-sm ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                        {message.text}
                      </p>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleAllocate}
                  disabled={loading || !selectedRoom || selectedStudents.length === 0}
                  icon={LayoutGrid}
                  className="w-full"
                >
                  {loading ? 'Allocating...' : `Allocate ${selectedStudents.length} Students`}
                </Button>

                {selectedStudents.length > availableSeats && selectedRoom && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs text-red-800">
                      ⚠ Warning: Selected students ({selectedStudents.length}) exceed available seats ({availableSeats})
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArrangeSeatsPage;
