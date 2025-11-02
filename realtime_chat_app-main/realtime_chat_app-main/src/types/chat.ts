export interface Message {
  id: number;
  username: string;
  message: string;
  timestamp: Date;
  readBy: string[];
}

export interface User {
  username: string;
  online: boolean;
}

export interface RoomData {
  messages: Message[];
  users: string[];
}
