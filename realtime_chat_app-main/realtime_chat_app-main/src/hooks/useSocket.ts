import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message } from '../types/chat';

export function useSocket(serverUrl: string) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    socketRef.current = io(serverUrl);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to WebSocket server');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket server');
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [serverUrl]);

  const joinRoom = (roomName: string, username: string) => {
    socketRef.current?.emit('join_room', { roomName, username });
  };

  const leaveRoom = (roomName: string, username: string) => {
    socketRef.current?.emit('leave_room', { roomName, username });
  };

  const sendMessage = (roomName: string, username: string, message: string) => {
    socketRef.current?.emit('send_message', { roomName, username, message });
  };

  const sendTyping = (roomName: string, username: string, isTyping: boolean) => {
    socketRef.current?.emit('typing', { roomName, username, isTyping });
  };

  const markMessageRead = (roomName: string, username: string, messageId: number) => {
    socketRef.current?.emit('mark_read', { roomName, username, messageId });
  };

  const onRoomHistory = (callback: (data: { messages: Message[], users: string[] }) => void) => {
    socketRef.current?.on('room_history', callback);
    return () => {
      socketRef.current?.off('room_history', callback);
    };
  };

  const onNewMessage = (callback: (message: Message) => void) => {
    socketRef.current?.on('new_message', callback);
    return () => {
      socketRef.current?.off('new_message', callback);
    };
  };

  const onTypingUpdate = (callback: (data: { typingUsers: string[] }) => void) => {
    socketRef.current?.on('typing_update', callback);
    return () => {
      socketRef.current?.off('typing_update', callback);
    };
  };

  const onUserJoined = (callback: (data: { username: string, users: string[] }) => void) => {
    socketRef.current?.on('user_joined', callback);
    return () => {
      socketRef.current?.off('user_joined', callback);
    };
  };

  const onUserLeft = (callback: (data: { username: string, users: string[] }) => void) => {
    socketRef.current?.on('user_left', callback);
    return () => {
      socketRef.current?.off('user_left', callback);
    };
  };

  const onPresenceUpdate = (callback: (data: { username: string, online: boolean }) => void) => {
    socketRef.current?.on('presence_update', callback);
    return () => {
      socketRef.current?.off('presence_update', callback);
    };
  };

  const onReadReceipt = (callback: (data: { messageId: number, username: string, readBy: string[] }) => void) => {
    socketRef.current?.on('read_receipt', callback);
    return () => {
      socketRef.current?.off('read_receipt', callback);
    };
  };

  return {
    isConnected,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    markMessageRead,
    onRoomHistory,
    onNewMessage,
    onTypingUpdate,
    onUserJoined,
    onUserLeft,
    onPresenceUpdate,
    onReadReceipt
  };
}
