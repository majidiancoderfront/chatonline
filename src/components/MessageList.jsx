import React from 'react';
import './MessageList.css';

const MessageList = ({ messages }) => {
  if (messages.length === 0) {
    return (
      <div className="empty-messages">
        <p>📬 هنوز پیامی ارسال نشده است</p>
        <p className="empty-messages-subtitle">اولین پیام را ارسال کنید!</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message ${message.isOwn ? 'own-message' : 'other-message'} ${message.isSystem ? 'system-message' : ''}`}
        >
          <div className="message-content">
            {!message.isSystem && (
              <div className="message-header">
                <span className="message-user">{message.user}</span>
                <span className="message-time">{message.time}</span>
              </div>
            )}
            <div className="message-text">{message.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessageList;

