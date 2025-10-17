// Type definitions for Bluetooth Mesh App

export interface Peer {
  id: string;
  name: string;
  rssi?: number;
  lastSeen: number;
  isConnected?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string; // 'broadcast' for public messages
  content: string;
  timestamp: number;
  ttl: number;
  hops: number;
}

export interface UserProfile {
  id: string;
  name: string;
}

export interface MessagePacket {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  content: string;
  timestamp: number;
  ttl: number;
  hops: number;
}
