import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBluetooth } from '../contexts/BluetoothContext';
import { Ionicons } from '@expo/vector-icons';

export default function SetupScreen() {
  const router = useRouter();
  const { userProfile, setUserProfile, isInitialized, startScanning } = useBluetooth();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
    }
  }, [userProfile]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    setIsLoading(true);

    const profile = {
      id: userProfile?.id || `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: name.trim(),
    };

    await setUserProfile(profile);

    // Start scanning automatically
    await startScanning();

    setIsLoading(false);

    // Navigate to peers screen
    router.replace('/peers');
  };

  const handleSkipToDemo = () => {
    // For testing purposes
    router.push('/peers');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E40AF" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Ionicons name="bluetooth" size={80} color="#60A5FA" />
          <Text style={styles.title}>Bluetooth Mesh</Text>
          <Text style={styles.subtitle}>Offline Peer-to-Peer Messaging</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Your Display Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
            maxLength={30}
          />
          <Text style={styles.hint}>
            This name will be visible to nearby devices
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#60A5FA" />
          <Text style={styles.infoText}>
            This app uses Bluetooth to discover and message nearby devices without
            internet. Make sure Bluetooth and Location permissions are enabled.
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Ionicons
              name={isInitialized ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={isInitialized ? '#10B981' : '#EF4444'}
            />
            <Text style={styles.statusText}>
              Bluetooth: {isInitialized ? 'Ready' : 'Not Ready'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Initializing...' : 'Start Messaging'}
          </Text>
        </TouchableOpacity>

        {__DEV__ && (
          <TouchableOpacity style={styles.debugButton} onPress={handleSkipToDemo}>
            <Text style={styles.debugButtonText}>Skip to Demo (Dev)</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F1F5F9',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F1F5F9',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#334155',
  },
  hint: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#BFDBFE',
    marginLeft: 12,
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    color: '#F1F5F9',
    marginLeft: 12,
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#475569',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  debugButton: {
    marginTop: 16,
    padding: 12,
    alignItems: 'center',
  },
  debugButtonText: {
    fontSize: 14,
    color: '#64748B',
  },
});
