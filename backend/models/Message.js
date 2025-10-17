// Message model - adapted for Supabase database
const supabase = require('../config/supabase');

class Message {
  constructor(messageData) {
    this._id = messageData.id || messageData._id;
    this.senderId = messageData.sender_id || messageData.senderId;
    this.receiverId = messageData.receiver_id || messageData.receiverId;
    this.content = messageData.content;
    this.gifUrl = messageData.gif_url || messageData.gifUrl || null;
    this.read = messageData.read || false;
    this.createdAt = messageData.created_at || messageData.createdAt || new Date();
  }

  // Save message to Supabase
  async save() {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([
          {
            sender_id: this.senderId,
            receiver_id: this.receiverId,
            content: this.content,
            gif_url: this.gifUrl,
            read: this.read,
            created_at: this.createdAt
          }
        ])
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        this._id = data[0].id;
        return this;
      } else {
        throw new Error('Failed to send message');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all messages between two users
  static async findConversation(senderId, receiverId) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users!messages_sender_id_fkey(username),
          receiver:users!messages_receiver_id_fkey(username)
        `)
        .or(`and(sender_id.eq.${senderId},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${senderId})`)
        .order('created_at', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        return data.map(msg => new Message(msg));
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to find unread messages for a user
  static async findUnreadMessages(userId) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users!messages_sender_id_fkey(username)
        `)
        .eq('receiver_id', userId)
        .eq('read', false)
        .order('created_at', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        return data.map(msg => new Message(msg));
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to mark messages as read
  static async markAsRead(messageIds) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .update({ read: true })
        .in('id', messageIds);

      if (error) {
        throw new Error(error.message);
      }

      return { updatedCount: data ? data.length : 0 };
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all conversations for a user
  static async findUserConversations(userId) {
    try {
      // Get all messages where user is either sender or receiver
      const { data: messages, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users!messages_sender_id_fkey(username),
          receiver:users!messages_receiver_id_fkey(username)
        `)
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      // Get unique conversation partners
      const conversationPartners = new Set();
      messages.forEach(msg => {
        if (msg.sender_id !== userId) {
          conversationPartners.add(msg.sender_id);
        }
        if (msg.receiver_id !== userId) {
          conversationPartners.add(msg.receiver_id);
        }
      });

      // Create conversation objects with latest message
      const conversations = [];
      for (const partnerId of conversationPartners) {
        // Get messages between user and partner
        const partnerMessages = messages.filter(msg => 
          (msg.sender_id === userId && msg.receiver_id === partnerId) ||
          (msg.sender_id === partnerId && msg.receiver_id === userId)
        );
        
        if (partnerMessages.length > 0) {
          const latestMessage = partnerMessages[0]; // Already ordered by created_at DESC
          
          // Get unread count
          const unreadCount = partnerMessages.filter(msg => 
            msg.receiver_id === userId && !msg.read
          ).length;
          
          // Get partner info
          const partner = partnerMessages.find(msg => 
            msg.sender_id === partnerId || msg.receiver_id === partnerId
          );
          
          const partnerInfo = partner.sender_id === partnerId ? 
            { id: partner.sender_id, username: partner.sender.username } :
            { id: partner.receiver_id, username: partner.receiver.username };
          
          conversations.push({
            partnerId: partnerInfo.id,
            partnerUsername: partnerInfo.username,
            latestMessage: new Message(latestMessage),
            unreadCount
          });
        }
      }
      
      return conversations.sort((a, b) => 
        new Date(b.latestMessage.createdAt) - new Date(a.latestMessage.createdAt)
      );
    } catch (error) {
      throw error;
    }
  }

  // Static method to delete a message
  static async deleteById(id) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return new Message(data[0]);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Message;