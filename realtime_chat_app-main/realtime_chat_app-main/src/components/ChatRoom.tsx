import { useEffect, useState, useCallback } from 'react';
import { useSocket } from '../hooks/useSocket';
import { Message } from '../types/chat';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { Loader2, WifiOff } from 'lucide-react';

interface ChatRoomProps {
  username: string;
  roomName: string;
  onLeave: () => void;
}

export function ChatRoom({ username, roomName, onLeave }: ChatRoomProps) {
  const socket = useSocket('http://localhost:3001');
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [userPresence, setUserPresence] = useState<Map<string, boolean>>(new Map());
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    if (socket.isConnected && !isJoined) {
      socket.joinRoom(roomName, username);
      setIsJoined(true);
    }
  }, [socket.isConnected, roomName, username, isJoined, socket]);

  useEffect(() => {
    const unsubHistory = socket.onRoomHistory((data) => {
      setMessages(data.messages);
      setOnlineUsers(data.users);
      const presenceMap = new Map<string, boolean>();
      data.users.forEach(user => presenceMap.set(user, true));
      setUserPresence(presenceMap);
    });

    const unsubNewMessage = socket.onNewMessage((message) => {
      setMessages((prev) => [...prev, message]);
    });

    const unsubTyping = socket.onTypingUpdate((data) => {
      setTypingUsers(data.typingUsers.filter(user => user !== username));
    });

    const unsubUserJoined = socket.onUserJoined((data) => {
      setOnlineUsers(data.users);
    });

    const unsubUserLeft = socket.onUserLeft((data) => {
      setOnlineUsers(data.users);
    });

    const unsubPresence = socket.onPresenceUpdate((data) => {
      setUserPresence((prev) => new Map(prev).set(data.username, data.online));
    });

    const unsubReadReceipt = socket.onReadReceipt((data) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.messageId
            ? { ...msg, readBy: data.readBy }
            : msg
        )
      );
    });

    return () => {
      unsubHistory();
      unsubNewMessage();
      unsubTyping();
      unsubUserJoined();
      unsubUserLeft();
      unsubPresence();
      unsubReadReceipt();
    };
  }, [socket, username]);

  const handleSendMessage = useCallback((message: string) => {
    socket.sendMessage(roomName, username, message);
  }, [socket, roomName, username]);

  const handleTyping = useCallback((isTyping: boolean) => {
    socket.sendTyping(roomName, username, isTyping);
  }, [socket, roomName, username]);

  const handleMessageVisible = useCallback((messageId: number) => {
    const message = messages.find(m => m.id === messageId);
    if (message && !message.readBy.includes(username) && message.username !== username) {
      socket.markMessageRead(roomName, username, messageId);
    }
  }, [socket, roomName, username, messages]);

  const handleLeave = () => {
    socket.leaveRoom(roomName, username);
    onLeave();
  };

  if (!socket.isConnected) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <WifiOff className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">Connecting to server...</p>
          <Loader2 className="w-6 h-6 text-blue-500 animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <ChatHeader
        roomName={roomName}
        username={username}
        onlineUsers={onlineUsers}
        userPresence={userPresence}
        onLeave={handleLeave}
      />

      <MessageList
        messages={messages}
        currentUsername={username}
        onMessageVisible={handleMessageVisible}
      />

      <MessageInput
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        typingUsers={typingUsers}
      />
    </div>
  );
}
