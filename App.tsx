/**
 * @format
 */

import React from 'react';
import {StatusBar, StyleSheet, useColorScheme, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import HomeScreen from './app/screens/HomeScreen';
import SettingsScreen from './app/screens/SettingsScreen';
import NotificationsScreen from './app/screens/NotificationsScreen';
import AccountScreen from './app/screens/AccountScreen';
import GlassTabBar from './app/components/GlassTabBar';

const Tab = createBottomTabNavigator();

const renderTabBar = (props: React.ComponentProps<typeof GlassTabBar>) => (
  <GlassTabBar {...props} />
);

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <View style={styles.root}>
      <SafeAreaProvider>
        <StatusBar
          barStyle={isDarkMode ? 'light-content' : 'dark-content'}
          translucent
          backgroundColor="transparent"
        />
        <NavigationContainer>
          <Tab.Navigator
            tabBar={renderTabBar}
            screenOptions={{
              headerShown: false,
              sceneStyle: {backgroundColor: 'transparent'},
            }}>
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Settings" component={SettingsScreen} />
            <Tab.Screen name="Notifications" component={NotificationsScreen} />
            <Tab.Screen name="Account" component={AccountScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
    // backgroundColor: '#fff',
  },
});

export default App;
