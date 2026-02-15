import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0d1b2a' },
        headerTintColor: '#f1c40f',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: '#0d1b2a' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Duck Dealer', headerShown: false }} />
      <Stack.Screen name="game/[id]" options={{ title: 'Duck Dealer', headerBackTitle: 'Lobby' }} />
    </Stack>
  );
}
