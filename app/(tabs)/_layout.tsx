import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6C4DFF',
        tabBarInactiveTintColor: '#77779F',

        tabBarStyle: {
          backgroundColor: '#0B0B2F',
          borderTopColor: '#292956',
          borderTopWidth: 1,
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 0,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>🛡️</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>🔍</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>📋</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>👤</Text>
          ),
        }}
      />
    </Tabs>
  );
}
