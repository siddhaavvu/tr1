import React from 'react';
import { Stack } from 'expo-router';
import { BluetoothProvider } from '../contexts/BluetoothContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BluetoothProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="peers" />
          <Stack.Screen name="chat/[peerId]" />
        </Stack>
      </BluetoothProvider>
    </GestureHandlerRootView>
  );
}
