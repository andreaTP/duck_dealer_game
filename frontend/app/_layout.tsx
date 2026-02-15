import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#e0e0e0',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: '#16213e' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Duck Dealer' }} />
      <Stack.Screen name="game/[id]" options={{ title: 'Game', headerBackTitle: 'Lobby' }} />
    </Stack>
  );
}
