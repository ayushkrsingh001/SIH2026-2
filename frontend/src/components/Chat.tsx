import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

export const Chat = ({ reportId, farmerId, vetId }: { reportId: string, farmerId: string, vetId: string }) => {
  const { user } = useAuth();
  const [conversation, setConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchOrCreateConversation = async () => {
      // Find conversation
      let { data: convs, error: fetchError } = await supabase
        .from('conversations')
        .select('*')
        .eq('report_id', reportId)
        .limit(1);

      let conv = convs?.[0];

      if (!conv && user?.id === vetId) {
        // Vet can create it if it doesn't exist
        const { data: newConv, error: insertError } = await supabase
          .from('conversations')
          .insert([{ report_id: reportId, farmer_id: farmerId, vet_id: vetId }])
          .select().single();
          
        if (insertError) {
          console.error("Conversation insert error:", insertError);
        }
        conv = newConv;
      }

      if (conv) {
        setConversation(conv);
        // Fetch messages
        const { data: msgs } = await supabase
          .from('messages')
          .select('*, sender:profiles!messages_sender_id_fkey(full_name, role)')
          .eq('conversation_id', conv.id)
          .order('created_at', { ascending: true });
          
        if (msgs) setMessages(msgs);
      }
    };

    fetchOrCreateConversation();
  }, [reportId, farmerId, vetId, user]);

  useEffect(() => {
    if (!conversation) return;

    const channel = supabase
      .channel(`chat:${conversation.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversation.id}` }, async (payload) => {
        // Fetch sender details for the new message
        const { data: senderData } = await supabase
          .from('profiles')
          .select('full_name, role')
          .eq('id', payload.new.sender_id)
          .single();
          
        const completeMessage = { ...payload.new, sender: senderData };
        setMessages((prev) => [...prev, completeMessage]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversation || !user) return;

    const text = newMessage;
    setNewMessage(''); // optimistic clear

    try {
      const { error } = await supabase.from('messages').insert([{
        conversation_id: conversation.id,
        sender_id: user.id,
        message: text
      }]);
      
      if (error) {
        console.error("Message insert error:", error);
        alert(`Failed to send message: ${error.message}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to send message');
    }
  };

  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-500">
        <span className="material-symbols-outlined text-4xl mb-2 text-gray-400">forum</span>
        <p>Chat will be available once the veterinarian initiates contact.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-primary/5 border-b border-primary/10 p-4 font-bold text-primary flex items-center gap-2">
        <span className="material-symbols-outlined">chat</span>
        Case Communication
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-gray-50/50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 text-sm mt-10">No messages yet. Send a message to start.</div>
        ) : (
          messages.map(msg => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[85%] ${isMe ? 'self-end' : 'self-start'}`}>
                <span className="text-[10px] text-gray-500 font-bold mb-1 ml-1">{isMe ? 'You' : msg.sender?.full_name}</span>
                <div className={`px-4 py-2 rounded-2xl ${isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'}`}>
                  {msg.message}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 mr-1">{new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 bg-white border-t border-gray-200">
        <form onSubmit={sendMessage} className="flex gap-2">
          <Input 
            value={newMessage} 
            onChange={(e) => setNewMessage(e.target.value)} 
            placeholder="Type your message..." 
            className="flex-1"
          />
          <Button type="submit" disabled={!newMessage.trim()} className="bg-primary hover:bg-primary/90 text-white p-2 w-12 rounded-lg flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined">send</span>
          </Button>
        </form>
      </div>
    </div>
  );
};
