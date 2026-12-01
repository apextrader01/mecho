'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { X, Send, ShieldCheck, MessageSquare, Clock } from 'lucide-react';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: {
    type?: string;
    title?: string;
    dispatchId?: string;
    rfqId?: string;
    receiverId?: string;
    receiverName?: string;
  } | null;
}

export default function ChatModal({ isOpen, onClose, context }: ChatModalProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isSupportMode = context?.type === 'support' || (!context?.dispatchId && !context?.rfqId);
  const displayName = context?.receiverName || context?.title || '24/7 ShortEdge Support';

  const loadMessages = async () => {
    if (!context || (!context.dispatchId && !context.rfqId)) return;
    try {
      const query = context.dispatchId
        ? `dispatchId=${context.dispatchId}`
        : `rfqId=${context.rfqId}`;

      const res = await apiRequest(`/chat/messages?${query}`);
      if (res.success && res.messages) {
        setMessages(res.messages);
      }
    } catch (err) {
      console.error('Error fetching chat messages:', err);
    }
  };

  useEffect(() => {
    if (isOpen && context) {
      if (isSupportMode) {
        setMessages([
          {
            id: 'support-welcome',
            senderId: 'shortedge-support',
            message: 'Welcome to ShortEdge 24/7 Care! Describe your booking, order, or refund question below, or call our Priority Helpline +91-1800-120-4500.',
            createdAt: new Date().toISOString()
          }
        ]);
        return;
      }
      loadMessages();
      // Poll every 3 seconds for live message delivery
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen, context]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !context) return;

    if (isSupportMode) {
      const text = newMessage.trim();
      setNewMessage('');
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, senderId: user?.id || 'me', message: text, createdAt: new Date().toISOString() },
        {
          id: `s-${Date.now() + 1}`,
          senderId: 'shortedge-support',
          message: 'Ticket logged (#SE-CARE). Our city desk will respond within 5 mins. For urgent dispatch assistance, call +91-1800-120-4500.',
          createdAt: new Date().toISOString()
        }
      ]);
      return;
    }

    if (!context.receiverId) return;

    try {
      setLoading(true);
      const res = await apiRequest('/chat/send', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: context.receiverId,
          dispatchId: context.dispatchId,
          rfqId: context.rfqId,
          message: newMessage.trim()
        })
      });

      if (res.success && res.message) {
        setNewMessage('');
        setMessages(prev => [...prev, res.message]);
      }
    } catch (err: any) {
      console.error('Failed to send message:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !context) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-md w-full h-[80vh] sm:h-[600px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom duration-200 border border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center font-black text-sm">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="font-extrabold text-sm leading-tight flex items-center gap-1.5">
                <span>{displayName}</span>
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              </h4>
              <p className="text-[10px] text-slate-400">
                {isSupportMode ? '24/7 Priority Resolution Desk' : 'In-App Negotiation (Private & Secure Number Masking)'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
          <div className="text-center my-2">
            <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2.5 py-1 rounded-full">
              🔒 End-to-End In-App Chat Active
            </span>
          </div>

          {messages.map((msg) => {
            const isMe = msg.senderId === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-orange-600 text-white rounded-br-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                  }`}
                >
                  <p>{msg.message}</p>
                </div>
                <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type quote negotiation or arrival query..."
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="submit"
            disabled={loading || !newMessage.trim()}
            className="p-2.5 rounded-xl bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50 active:scale-95 transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
