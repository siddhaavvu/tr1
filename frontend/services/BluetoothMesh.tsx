// BluetoothMesh Service - Handles BLE scanning, advertising, and mesh messaging
import { BleManager, Device, BleError, State } from 'react-native-ble-plx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import { Message, Peer, MessagePacket } from '../types';

const INITIAL_TTL = 3; // Maximum hops for message relay
const MESSAGE_CACHE_SIZE = 100; // Store last 100 message IDs to prevent duplicates
const SCAN_INTERVAL = 5000; // Scan every 5 seconds
const SERVICE_UUID = '0000180A-0000-1000-8000-00805F9B34FB'; // Device Information Service

class BluetoothMeshService {
  private bleManager: BleManager;
  private isScanning: boolean = false;
  private isAdvertising: boolean = false;
  private seenMessageIds: Set<string> = new Set();
  private discoveredPeers: Map<string, Peer> = new Map();
  private onPeerDiscovered?: (peer: Peer) => void;
  private onMessageReceived?: (message: Message) => void;
  private userId: string = '';
  private userName: string = '';

  constructor() {
    this.bleManager = new BleManager();
    this.loadUserProfile();
  }

  async loadUserProfile() {
    try {
      const profile = await AsyncStorage.getItem('userProfile');
      if (profile) {
        const { id, name } = JSON.parse(profile);
        this.userId = id;
        this.userName = name;
      }
    } catch (error) {
      console.log('Error loading user profile:', error);
    }
  }

  setUserId(id: string) {
    this.userId = id;
  }

  setUserName(name: string) {
    this.userName = name;
  }

  setPeerDiscoveryCallback(callback: (peer: Peer) => void) {
    this.onPeerDiscovered = callback;
  }

  setMessageReceivedCallback(callback: (message: Message) => void) {
    this.onMessageReceived = callback;
  }

  // Request Bluetooth permissions for Android
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 31) {
          // Android 12+
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);

          return (
            granted['android.permission.BLUETOOTH_SCAN'] === 'granted' &&
            granted['android.permission.BLUETOOTH_CONNECT'] === 'granted' &&
            granted['android.permission.ACCESS_FINE_LOCATION'] === 'granted'
          );
        } else {
          // Android 11 and below
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ]);

          return (
            granted['android.permission.ACCESS_FINE_LOCATION'] === 'granted' ||
            granted['android.permission.ACCESS_COARSE_LOCATION'] === 'granted'
          );
        }
      } catch (error) {
        console.error('Permission request error:', error);
        return false;
      }
    }
    return true;
  }

  // Initialize BLE and check Bluetooth state
  async initialize(): Promise<boolean> {
    try {
      const hasPermissions = await this.requestPermissions();
      if (!hasPermissions) {
        Alert.alert(
          'Permissions Required',
          'Bluetooth and Location permissions are required for this app to work.'
        );
        return false;
      }

      const state = await this.bleManager.state();
      console.log('Bluetooth state:', state);

      if (state !== State.PoweredOn) {
        Alert.alert(
          'Bluetooth Off',
          'Please enable Bluetooth to use this app.'
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Bluetooth initialization error:', error);
      return false;
    }
  }

  // Start scanning for nearby BLE devices
  async startScanning() {
    if (this.isScanning) {
      console.log('Already scanning');
      return;
    }

    try {
      this.isScanning = true;
      console.log('Starting BLE scan...');

      this.bleManager.startDeviceScan(
        null,
        { allowDuplicates: true },
        (error: BleError | null, device: Device | null) => {
          if (error) {
            console.error('Scan error:', error);
            this.isScanning = false;
            return;
          }

          if (device && device.name) {
            // Check if device name starts with 'BTMesh:' (our convention)
            if (device.name.startsWith('BTMesh:')) {
              const peerName = device.name.substring(7); // Remove 'BTMesh:' prefix
              const peer: Peer = {
                id: device.id,
                name: peerName,
                rssi: device.rssi || -100,
                lastSeen: Date.now(),
                isConnected: false,
              };

              this.discoveredPeers.set(device.id, peer);
              if (this.onPeerDiscovered) {
                this.onPeerDiscovered(peer);
              }

              console.log(`Discovered peer: ${peerName} (${device.id})`);

              // Try to connect and read messages
              this.connectAndReadMessages(device);
            }
          }
        }
      );
    } catch (error) {
      console.error('Failed to start scanning:', error);
      this.isScanning = false;
    }
  }

  // Stop scanning
  stopScanning() {
    if (this.isScanning) {
      this.bleManager.stopDeviceScan();
      this.isScanning = false;
      console.log('Stopped BLE scan');
    }
  }

  // Connect to a device and read messages (simplified for school project)
  async connectAndReadMessages(device: Device) {
    try {
      // In a full implementation, we would:
      // 1. Connect to the device
      // 2. Discover services and characteristics
      // 3. Read/write message data
      // 4. Handle disconnection
      
      // For this school project prototype, we simulate message exchange
      // through the device name and manufacturer data
      console.log(`Would connect to ${device.name} for message exchange`);
      
      // NOTE: Full BLE characteristic read/write would be implemented here
      // This is a simplified version demonstrating the mesh concept
    } catch (error) {
      console.error('Connection error:', error);
    }
  }

  // Start advertising (BLE peripheral mode)
  // NOTE: BLE peripheral mode is not fully supported on all Android devices
  async startAdvertising(userName: string): Promise<boolean> {
    try {
      // BLE advertising requires native module implementation
      // react-native-ble-plx primarily supports central mode
      // For peripheral mode, we would need additional native code
      
      console.log('Advertising mode requested');
      console.log('NOTE: BLE advertising (peripheral mode) requires additional native implementation');
      console.log('Fallback: Using Bluetooth Classic or BLE GATT server (implementation pending)');
      
      // This is where we would:
      // 1. Configure BLE advertising data with device name "BTMesh:" + userName
      // 2. Set up GATT server with custom service/characteristics for messaging
      // 3. Handle incoming connections and message reads/writes
      
      this.isAdvertising = true;
      return true;
    } catch (error) {
      console.error('Advertising error:', error);
      return false;
    }
  }

  stopAdvertising() {
    this.isAdvertising = false;
    console.log('Stopped advertising');
  }

  // Send a message (broadcast or direct)
  async sendMessage(
    recipientId: string,
    content: string
  ): Promise<boolean> {
    try {
      const messageId = this.generateMessageId();
      const message: Message = {
        id: messageId,
        senderId: this.userId,
        senderName: this.userName,
        recipientId,
        content,
        timestamp: Date.now(),
        ttl: INITIAL_TTL,
        hops: 0,
      };

      // Add to seen messages to prevent relay loop
      this.seenMessageIds.add(messageId);
      this.pruneMessageCache();

      // Store message locally
      await this.storeMessage(message);

      // In full implementation:
      // 1. Convert message to BLE packet
      // 2. If broadcast, send to all connected peers
      // 3. If direct, send to specific peer
      // 4. Connected peers would relay the message

      console.log(`Message sent: ${content.substring(0, 20)}... to ${recipientId}`);
      
      // Simulate message delivery for demo
      if (this.onMessageReceived) {
        this.onMessageReceived(message);
      }

      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  }

  // Relay a received message (flood algorithm with TTL)
  async relayMessage(message: Message) {
    // Check if we've seen this message before
    if (this.seenMessageIds.has(message.id)) {
      console.log(`Already seen message ${message.id}, not relaying`);
      return;
    }

    // Check TTL
    if (message.ttl <= 0) {
      console.log(`Message ${message.id} TTL expired, not relaying`);
      return;
    }

    // Add to seen messages
    this.seenMessageIds.add(message.id);
    this.pruneMessageCache();

    // Decrement TTL and increment hops
    const relayedMessage: Message = {
      ...message,
      ttl: message.ttl - 1,
      hops: message.hops + 1,
    };

    // Store message locally if it's for us or broadcast
    if (
      message.recipientId === this.userId ||
      message.recipientId === 'broadcast'
    ) {
      await this.storeMessage(relayedMessage);
      if (this.onMessageReceived) {
        this.onMessageReceived(relayedMessage);
      }
    }

    // Relay to connected peers (full implementation would send via BLE)
    console.log(
      `Relaying message ${message.id} (TTL: ${relayedMessage.ttl}, Hops: ${relayedMessage.hops})`
    );

    // In full implementation: broadcast to all connected peers
  }

  // Store message in AsyncStorage
  private async storeMessage(message: Message) {
    try {
      const messagesJson = await AsyncStorage.getItem('messages');
      const messages: Message[] = messagesJson ? JSON.parse(messagesJson) : [];
      messages.push(message);
      await AsyncStorage.setItem('messages', JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to store message:', error);
    }
  }

  // Get all messages
  async getMessages(): Promise<Message[]> {
    try {
      const messagesJson = await AsyncStorage.getItem('messages');
      return messagesJson ? JSON.parse(messagesJson) : [];
    } catch (error) {
      console.error('Failed to get messages:', error);
      return [];
    }
  }

  // Get messages for a specific peer or broadcast
  async getMessagesForPeer(peerId: string): Promise<Message[]> {
    const allMessages = await this.getMessages();
    return allMessages.filter(
      (msg) =>
        (msg.senderId === peerId && msg.recipientId === this.userId) ||
        (msg.senderId === this.userId && msg.recipientId === peerId) ||
        msg.recipientId === 'broadcast'
    );
  }

  // Get discovered peers
  getDiscoveredPeers(): Peer[] {
    return Array.from(this.discoveredPeers.values());
  }

  // Generate unique message ID
  private generateMessageId(): string {
    return `${this.userId}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  // Prune old message IDs from cache
  private pruneMessageCache() {
    if (this.seenMessageIds.size > MESSAGE_CACHE_SIZE) {
      const idsArray = Array.from(this.seenMessageIds);
      this.seenMessageIds = new Set(idsArray.slice(-MESSAGE_CACHE_SIZE));
    }
  }

  // Cleanup
  destroy() {
    this.stopScanning();
    this.stopAdvertising();
    this.bleManager.destroy();
  }
}

export default new BluetoothMeshService();
