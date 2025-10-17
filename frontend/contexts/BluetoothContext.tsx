// Bluetooth Context - Provides Bluetooth state to the entire app
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Peer, Message, UserProfile } from '../types';
import BluetoothMeshService from '../services/BluetoothMesh';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BluetoothContextType {
  isInitialized: boolean;
  isScanning: boolean;
  peers: Peer[];
  messages: Message[];
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => Promise<void>;
  startScanning: () => Promise<void>;
  stopScanning: () => void;
  sendMessage: (recipientId: string, content: string) => Promise<boolean>;
  getMessagesForPeer: (peerId: string) => Promise<Message[]>;
  refreshPeers: () => void;
}

const BluetoothContext = createContext<BluetoothContextType | undefined>(undefined);

export const BluetoothProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [peers, setPeers] = useState<Peer[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userProfile, setUserProfileState] = useState<UserProfile | null>(null);

  useEffect(() => {
    initializeBluetooth();
    loadUserProfile();
    loadMessages();

    // Set up callbacks
    BluetoothMeshService.setPeerDiscoveryCallback((peer) => {
      setPeers((prevPeers) => {
        const index = prevPeers.findIndex((p) => p.id === peer.id);
        if (index >= 0) {
          const updated = [...prevPeers];
          updated[index] = peer;
          return updated;
        }
        return [...prevPeers, peer];
      });
    });

    BluetoothMeshService.setMessageReceivedCallback((message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      BluetoothMeshService.destroy();
    };
  }, []);

  const initializeBluetooth = async () => {
    const initialized = await BluetoothMeshService.initialize();
    setIsInitialized(initialized);
  };

  const loadUserProfile = async () => {
    try {
      const profileJson = await AsyncStorage.getItem('userProfile');
      if (profileJson) {
        const profile = JSON.parse(profileJson);
        setUserProfileState(profile);
        BluetoothMeshService.setUserId(profile.id);
        BluetoothMeshService.setUserName(profile.name);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  };

  const loadMessages = async () => {
    const loadedMessages = await BluetoothMeshService.getMessages();
    setMessages(loadedMessages);
  };

  const setUserProfile = async (profile: UserProfile) => {
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
      setUserProfileState(profile);
      BluetoothMeshService.setUserId(profile.id);
      BluetoothMeshService.setUserName(profile.name);
    } catch (error) {
      console.error('Failed to save user profile:', error);
    }
  };

  const startScanning = async () => {
    if (!isInitialized) {
      await initializeBluetooth();
    }
    await BluetoothMeshService.startScanning();
    setIsScanning(true);
  };

  const stopScanning = () => {
    BluetoothMeshService.stopScanning();
    setIsScanning(false);
  };

  const sendMessage = async (recipientId: string, content: string) => {
    const success = await BluetoothMeshService.sendMessage(recipientId, content);
    if (success) {
      await loadMessages();
    }
    return success;
  };

  const getMessagesForPeer = async (peerId: string) => {
    return await BluetoothMeshService.getMessagesForPeer(peerId);
  };

  const refreshPeers = () => {
    const discoveredPeers = BluetoothMeshService.getDiscoveredPeers();
    setPeers(discoveredPeers);
  };

  return (
    <BluetoothContext.Provider
      value={{
        isInitialized,
        isScanning,
        peers,
        messages,
        userProfile,
        setUserProfile,
        startScanning,
        stopScanning,
        sendMessage,
        getMessagesForPeer,
        refreshPeers,
      }}
    >
      {children}
    </BluetoothContext.Provider>
  );
};

export const useBluetooth = () => {
  const context = useContext(BluetoothContext);
  if (!context) {
    throw new Error('useBluetooth must be used within BluetoothProvider');
  }
  return context;
};
