import React from 'react';
import { useNavigate } from 'react-router-dom';

interface DirectChatCardProps {
  personaName: string;
  persona: string;
}

const DirectChatCard: React.FC<DirectChatCardProps> = ({ personaName, persona }) => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto mt-8 text-center">
      <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
        <div className="text-lg font-semibold mb-2">Direct {personaName} Assistant</div>
        <div className="text-gray-600 mb-4">
          Start chatting immediately with our general {personaName} AI Assistant
        </div>
        <button 
          className="bg-black text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-800 transition" 
          onClick={() => navigate(`/dra-chat/${persona}/direct`)}
        >
          Start Chat
        </button>
      </div>
    </div>
  );
};

export default DirectChatCard;