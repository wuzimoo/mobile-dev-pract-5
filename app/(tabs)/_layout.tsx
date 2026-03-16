import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#007AFF',
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Головна — BOLOHAN',
        }}
      />
      <Tabs.Screen
        name="sandbox"
        options={{
          title: 'Пісочниця — BOLOHAN',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Профіль — BOLOHAN',
        }}
      />
      <Tabs.Screen
        name="practical5"
        options={{
          title: 'Практична 5 — BOLOHAN',
        }}
      />
    </Tabs>
  );
}
