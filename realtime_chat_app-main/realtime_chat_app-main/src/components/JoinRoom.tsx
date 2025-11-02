import { useState } from 'react';
import { Users, Hash } from 'lucide-react';

interface JoinRoomProps {
  onJoin: (username: string, roomName: string) => void;
}

const AVAILABLE_ROOMS = ['General', 'Random', 'Tech', 'Gaming', 'Music'];

export function JoinRoom({ onJoin }: JoinRoomProps) {
  const [username, setUsername] = useState('');
  const [roomName, setRoomName] = useState('General');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && roomName.trim()) {
      onJoin(username.trim(), roomName.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-blue-500 p-3 rounded-full">
            <Users className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">
          Real-Time Chat
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Join a room to start chatting
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                maxLength={20}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="room" className="block text-sm font-medium text-gray-700 mb-2">
              Select Room
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                id="room"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition appearance-none bg-white"
              >
                {AVAILABLE_ROOMS.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Join Room
          </button>
        </form>
      </div>
    </div>
  );
}
