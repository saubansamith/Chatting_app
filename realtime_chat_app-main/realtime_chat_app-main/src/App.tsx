import { useState } from 'react';
import { JoinRoom } from './components/JoinRoom';
import { ChatRoom } from './components/ChatRoom';

function App() {
  const [isJoined, setIsJoined] = useState(false);
  const [username, setUsername] = useState('');
  const [roomName, setRoomName] = useState('');

  const handleJoin = (user: string, room: string) => {
    setUsername(user);
    setRoomName(room);
    setIsJoined(true);
  };

  const handleLeave = () => {
    setIsJoined(false);
    setUsername('');
    setRoomName('');
  };

  return (
    <>
      {!isJoined ? (
        <JoinRoom onJoin={handleJoin} />
      ) : (
        <ChatRoom username={username} roomName={roomName} onLeave={handleLeave} />
      )}
    </>
  );
}

export default App;
