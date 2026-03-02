import React, { useState, useRef, useEffect } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import apiService from '../services/apiService';

const ChatBot = ({ onClose }) => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your HMS AI Assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!inputText.trim()) return;
    const userMessage = {
      id: messages.length + 1,
      text: inputText,
      sender: 'user'
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);
    try {
      const response = await apiService.chatWithBot(inputText);
      const data = response.data;
      const botMessage = {
        id: messages.length + 2,
        text: data.response || 'I am not sure how to answer that right now.',
        sender: 'bot'
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      setError('Unable to reach AI Assistant. Please try again later.');
      const fallbackBotMessage = {
        id: messages.length + 2,
        text: 'Sorry, the AI Assistant service is currently unavailable.',
        sender: 'bot'
      };
      setMessages(prev => [...prev, fallbackBotMessage]);
    }
    setLoading(false);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header d-flex justify-content-between align-items-center">
        <span>🤖 HMS AI Assistant</span>
        <Button variant="link" className="text-white p-0" onClick={onClose}>
          ✕
        </Button>
      </div>
      <div className="chatbot-messages">
        {messages.map(message => (
          <div
            key={message.id}
            className={`message ${message.sender}`}
          >
            {message.text}
          </div>
        ))}
        {loading && (
          <div className="message bot">
            <div className="spinner-border spinner-border-sm me-2" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            Typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chatbot-input">
        <Form onSubmit={handleSubmit}>
          <div className="d-flex">
            <Form.Control
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Type your message..."
              disabled={loading}
            />
            <Button type="submit" variant="primary" className="ms-2" disabled={loading}>
              Send
            </Button>
          </div>
        </Form>
        {error && <Alert variant="danger" className="mt-2">{error}</Alert>}
        <div className="mt-2">
          <small className="text-muted">
            Try asking about: appointments, payments, doctors, medical records, emergency, hours
          </small>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;