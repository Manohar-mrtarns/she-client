import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import api from '../utils/api';
import { DoorOpen, Grid3x3, Calendar, BookOpen, Trash2 } from 'lucide-react';

const CreateRoomPage = () => {
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomName: '',
    rows: '',
    columns: '',
    examName: '',
    examDate: ''
  });
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.rooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await api.post('/rooms', formData);
      setMessage({ type: 'success', text: response.data.message });
      setFormData({
        roomNumber: '',
        roomName: '',
        rows: '',
        columns: '',
        examName: '',
        examDate: ''
      });
      fetchRooms();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to create room'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this room? All seat allocations will be removed.')) {
      return;
    }

    try {
      await api.delete(`/rooms/${id}`);
      setMessage({ type: 'success', text: 'Room deleted successfully' });
      fetchRooms();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete room'
      });
    }
  };

  const capacity = formData.rows && formData.columns ? parseInt(formData.rows) * parseInt(formData.columns) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Exam Room</h1>
          <p className="text-gray-600">Set up new exam hall rooms with seating capacity</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <Card title="Room Details">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Room Number"
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    placeholder="e.g., R101"
                    required
                    icon={DoorOpen}
                  />
                  <Input
                    label="Room Name"
                    type="text"
                    name="roomName"
                    value={formData.roomName}
                    onChange={handleChange}
                    placeholder="e.g., Main Hall"
                    required
                    icon={DoorOpen}
                  />
                  <Input
                    label="Number of Rows"
                    type="number"
                    name="rows"
                    value={formData.rows}
                    onChange={handleChange}
                    placeholder="e.g., 5"
                    required
                    icon={Grid3x3}
                  />
                  <Input
                    label="Number of Columns"
                    type="number"
                    name="columns"
                    value={formData.columns}
                    onChange={handleChange}
                    placeholder="e.g., 6"
                    required
                    icon={Grid3x3}
                  />
                  <Input
                    label="Exam Name"
                    type="text"
                    name="examName"
                    value={formData.examName}
                    onChange={handleChange}
                    placeholder="e.g., Final Exam 2024"
                    required
                    icon={BookOpen}
                  />
                  <Input
                    label="Exam Date"
                    type="text"
                    name="examDate"
                    value={formData.examDate}
                    onChange={handleChange}
                    placeholder="e.g., 15-12-2024"
                    required
                    icon={Calendar}
                  />
                </div>

                {capacity > 0 && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 font-medium">
                      Total Capacity: <span className="text-2xl">{capacity}</span> seats
                    </p>
                  </div>
                )}

                {message && (
                  <div className={`mt-4 p-4 rounded-lg ${
                    message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}>
                    <p className={`${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                      {message.text}
                    </p>
                  </div>
                )}

                <div className="mt-6">
                  <Button
                    type="submit"
                    disabled={loading}
                    icon={DoorOpen}
                    className="w-full"
                  >
                    {loading ? 'Creating...' : 'Create Room'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          <div>
            <Card title="Room Layout Preview">
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Visual representation of the room layout:
                </p>
                {formData.rows && formData.columns ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid gap-1" style={{
                      gridTemplateColumns: `repeat(${formData.columns}, minmax(0, 1fr))`
                    }}>
                      {Array.from({ length: parseInt(formData.rows) * parseInt(formData.columns) }).map((_, index) => (
                        <div
                          key={index}
                          className="aspect-square bg-blue-100 border border-blue-300 rounded flex items-center justify-center text-xs text-blue-700"
                        >
                          {index + 1}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-100 p-8 rounded-lg text-center text-gray-500">
                    Enter rows and columns to preview
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Rooms List */}
        <Card title={`Existing Rooms (${rooms.length})`}>
          {rooms.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No rooms created yet
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div key={room._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{room.roomNumber}</h3>
                      <p className="text-sm text-gray-600">{room.roomName}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(room._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Layout:</span>
                      <span className="font-medium">{room.rows} × {room.columns}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Capacity:</span>
                      <span className="font-medium">{room.capacity} seats</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Occupied:</span>
                      <span className="font-medium">{room.students?.length || 0} students</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Exam:</span>
                      <span className="font-medium text-xs">{room.examName}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(room.students?.length || 0) / room.capacity * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 text-center">
                      {((room.students?.length || 0) / room.capacity * 100).toFixed(0)}% filled
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default CreateRoomPage;
