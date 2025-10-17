import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBluetooth } from '../contexts/BluetoothContext';
import { Ionicons } from '@expo/vector-icons';
import { Peer } from '../types';

export default function PeersScreen() {
  const router = useRouter();
  const { peers, isScanning, startScanning, stopScanning, refreshPeers, userProfile } =
    useBluetooth();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!isScanning) {
      startScanning();
    }
    // Refresh peer list every 2 seconds
    const interval = setInterval(() => {
      refreshPeers();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await startScanning();
    refreshPeers();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handlePeerPress = (peer: Peer) => {
    router.push({
      pathname: '/chat/[peerId]',
      params: { peerId: peer.id, peerName: peer.name },
    });
  };

  const handleBroadcastPress = () => {
    router.push({
      pathname: '/chat/[peerId]',
      params: { peerId: 'broadcast', peerName: 'Public Broadcast' },
    });
  };

  const handleSettingsPress = () => {
    router.push('/');
  };

  const renderPeer = ({ item }: { item: Peer }) => {
    const timeSince = Math.floor((Date.now() - item.lastSeen) / 1000);
    const lastSeenText =
      timeSince < 5 ? 'Just now' : timeSince < 60 ? `${timeSince}s ago` : `${Math.floor(timeSince / 60)}m ago`;

    const signalStrength = item.rssi ? Math.min(Math.max((item.rssi + 100) / 50, 0), 1) : 0;
    const signalColor = signalStrength > 0.6 ? '#10B981' : signalStrength > 0.3 ? '#F59E0B' : '#EF4444';

    return (
      <TouchableOpacity style={styles.peerCard} onPress={() => handlePeerPress(item)}>
        <View style={styles.peerAvatar}>
          <Ionicons name="person" size={24} color="#60A5FA" />
        </View>
        <View style={styles.peerInfo}>
          <Text style={styles.peerName}>{item.name}</Text>
          <Text style={styles.peerStatus}>{lastSeenText}</Text>
        </View>
        <View style={styles.signalContainer}>
          <Ionicons name="radio" size={20} color={signalColor} />
          <Text style={[styles.signalText, { color: signalColor }]}>
            {Math.round(signalStrength * 100)}%
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E40AF" />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="bluetooth" size={28} color="#60A5FA" />
          <Text style={styles.headerTitle}>Nearby Peers</Text>
        </View>
        <TouchableOpacity onPress={handleSettingsPress}>
          <Ionicons name="settings-outline" size={28} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {userProfile && (
        <View style={styles.profileCard}>
          <Ionicons name="person-circle" size={40} color="#2563EB" />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userProfile.name}</Text>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: isScanning ? '#10B981' : '#EF4444' }]} />
              <Text style={styles.statusText}>
                {isScanning ? 'Scanning...' : 'Not scanning'}
              </Text>
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.broadcastButton} onPress={handleBroadcastPress}>
        <Ionicons name="megaphone" size={24} color="#FFFFFF" />
        <Text style={styles.broadcastText}>Public Broadcast</Text>
        <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={styles.listHeader}>
        <Text style={styles.listHeaderText}>
          {peers.length} {peers.length === 1 ? 'Peer' : 'Peers'} Found
        </Text>
      </View>

      {peers.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="search" size={64} color="#475569" />
          <Text style={styles.emptyStateTitle}>No peers found</Text>
          <Text style={styles.emptyStateText}>
            Make sure other devices are running the app with Bluetooth enabled
          </Text>
        </View>
      ) : (
        <FlatList
          data={peers}
          renderItem={renderPeer}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#60A5FA" />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1E293B',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F1F5F9',
    marginLeft: 12,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F1F5F9',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  broadcastButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#7C3AED',
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },
  broadcastText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  listHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  listHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  listContent: {
    paddingHorizontal: 16,
  },
  peerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  peerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  peerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  peerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F1F5F9',
  },
  peerStatus: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 4,
  },
  signalContainer: {
    alignItems: 'center',
  },
  signalText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F1F5F9',
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
});
