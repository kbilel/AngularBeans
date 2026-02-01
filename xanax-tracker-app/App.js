/**
 * Xanax Tracker - Suivi Sevrage Application
 * 
 * Main application entry point with navigation setup
 * Features:
 * - Daily dose tracking
 * - Calendar view with dose history
 * - Journal for daily notes
 * - Beck CBT thought record
 * - Data export/import
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform } from 'react-native';

// Context Provider
import { DataProvider } from './src/context/DataContext';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import NotesScreen from './src/screens/NotesScreen';
import BeckTableScreen from './src/screens/BeckTableScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Create bottom tab navigator
const Tab = createBottomTabNavigator();

/**
 * Main Navigation Component
 * Renders the bottom tab navigation with all screens
 */
const MainNavigation = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Accueil':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Calendrier':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'Journal':
              iconName = focused ? 'book' : 'book-outline';
              break;
            case 'TCC':
              iconName = focused ? 'brain' : 'bulb-outline';
              break;
            case 'Paramètres':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4A90D9',
        tabBarInactiveTintColor: '#718096',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Accueil" 
        component={HomeScreen}
        options={{ title: 'Accueil' }}
      />
      <Tab.Screen 
        name="Calendrier" 
        component={CalendarScreen}
        options={{ title: 'Calendrier' }}
      />
      <Tab.Screen 
        name="Journal" 
        component={NotesScreen}
        options={{ title: 'Journal' }}
      />
      <Tab.Screen 
        name="TCC" 
        component={BeckTableScreen}
        options={{ title: 'TCC' }}
      />
      <Tab.Screen 
        name="Paramètres" 
        component={SettingsScreen}
        options={{ title: 'Paramètres' }}
      />
    </Tab.Navigator>
  );
};

/**
 * App Component
 * Root component wrapping everything with providers
 */
export default function App() {
  return (
    <DataProvider>
      <View style={styles.container}>
        <StatusBar style="dark" />
        <NavigationContainer>
          <MainNavigation />
        </NavigationContainer>
      </View>
    </DataProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
});
