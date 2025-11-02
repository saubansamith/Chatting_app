import { useEffect, useRef } from 'react';
import { Message } from '../types/chat';
import { CheckCheck, Check } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
  currentUsername: string;
  onMessageVisible: (messageId: number) => void;
}

export function MessageList({ messages, currentUsername, onMessageVisible }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = Number(entry.target.getAttribute('data-message-id'));
            if (messageId) {
              onMessageVisible(messageId);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    return () => {
      observerRef.current?.disconnect();
    };
  }, [onMessageVisible]);

  useEffect(() => {
    const messageElements = document.querySelectorAll('[data-message-id]');
    messageElements.forEach((el) => {
      observerRef.current?.observe(el);
    });

    return () => {
      messageElements.forEach((el) => {
        observerRef.current?.unobserve(el);
      });
    };
  }, [messages]);

  const formatTime = (date: Date) => {
    const messageDate = new Date(date);
    return messageDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date: Date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  let lastDate = '';

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-400 text-sm">No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((msg, index) => {
          const messageDate = formatDate(msg.timestamp);
          const showDateSeparator = messageDate !== lastDate;
          lastDate = messageDate;

          const isOwnMessage = msg.username === currentUsername;
          const isRead = msg.readBy.length > 1;
          const readCount = msg.readBy.filter(u => u !== msg.username).length;

          return (
            <div key={msg.id}>
              {showDateSeparator && (
                <div className="flex items-center justify-center my-4">
                  <div className="bg-gray-200 px-3 py-1 rounded-full">
                    <span className="text-xs text-gray-600 font-medium">{messageDate}</span>
                  </div>
                </div>
              )}

              <div
                data-message-id={msg.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                  {!isOwnMessage && (
                    <p className="text-xs font-semibold text-gray-600 mb-1 px-1">
                      {msg.username}
                    </p>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-2 ${
                      isOwnMessage
                        ? 'bg-blue-500 text-white rounded-br-md'
                        : 'bg-white text-gray-800 rounded-bl-md border border-gray-200'
                    }`}
                  >
                    <p className="text-sm break-words whitespace-pre-wrap">{msg.message}</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span
                        className={`text-xs ${
                          isOwnMessage ? 'text-blue-100' : 'text-gray-400'
                        }`}
                      >
                        {formatTime(msg.timestamp)}
                      </span>
                      {isOwnMessage && (
                        <div className="ml-1">
                          {isRead ? (
                            <CheckCheck className="w-3 h-3 text-blue-100" />
                          ) : (
                            <Check className="w-3 h-3 text-blue-100" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {isOwnMessage && readCount > 0 && (
                    <p className="text-xs text-gray-400 mt-1 px-1 text-right">
                      Read by {readCount}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
