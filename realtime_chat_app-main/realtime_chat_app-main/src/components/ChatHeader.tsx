import { Hash, LogOut, Users, Circle } from 'lucide-react';

interface ChatHeaderProps {
  roomName: string;
  username: string;
  onlineUsers: string[];
  userPresence: Map<string, boolean>;
  onLeave: () => void;
}

export function ChatHeader({ roomName, username, onlineUsers, userPresence, onLeave }: ChatHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-lg">
            <Hash className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{roomName}</h2>
            <p className="text-sm text-gray-500">
              {onlineUsers.length} {onlineUsers.length === 1 ? 'member' : 'members'} online
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition">
              <Users className="w-5 h-5 text-gray-600" />
            </button>
            <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                Online Users
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {onlineUsers.map((user) => (
                  <div key={user} className="flex items-center gap-2">
                    <Circle
                      className={`w-2 h-2 ${
                        userPresence.get(user) !== false ? 'fill-green-500 text-green-500' : 'fill-gray-400 text-gray-400'
                      }`}
                    />
                    <span className="text-sm text-gray-700">
                      {user}
                      {user === username && ' (you)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={onLeave}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Leave</span>
          </button>
        </div>
      </div>
    </div>
  );
}
