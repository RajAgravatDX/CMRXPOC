import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';

const NOTIFICATIONS = [
  {id: '1', title: 'Welcome!', body: 'Thanks for joining the app.', color: '#FF6B6B', time: '2m ago', icon: '🎉'},
  {id: '2', title: 'New follower', body: 'Alex started following you.', color: '#4ECDC4', time: '15m ago', icon: '👤'},
  {id: '3', title: 'Payment received', body: 'You received $42.00 from Jordan.', color: '#45B7D1', time: '1h ago', icon: '💰'},
  {id: '4', title: 'Update available', body: 'Version 2.4 is ready to install.', color: '#96CEB4', time: '2h ago', icon: '🔄'},
  {id: '5', title: 'Reminder', body: 'Team meeting starts in 30 minutes.', color: '#FFEAA7', time: '3h ago', icon: '⏰'},
  {id: '6', title: 'New message', body: 'Sam: Hey, are you free tonight?', color: '#DDA0DD', time: '4h ago', icon: '💬'},
  {id: '7', title: 'Goal reached!', body: 'You hit your daily step goal of 10k.', color: '#FF8C42', time: '5h ago', icon: '🏆'},
  {id: '8', title: 'Security alert', body: 'New login detected from MacBook Pro.', color: '#6C5CE7', time: '6h ago', icon: '🔒'},
  {id: '9', title: 'Flash sale', body: '50% off on premium for the next 24h.', color: '#E17055', time: '8h ago', icon: '🔥'},
  {id: '10', title: 'Friend joined', body: 'Taylor just signed up. Say hi!', color: '#00B894', time: '1d ago', icon: '👋'},
  {id: '11', title: 'Backup complete', body: 'Your data has been backed up.', color: '#0984E3', time: '1d ago', icon: '☁️'},
  {id: '12', title: 'Review request', body: 'How was your experience yesterday?', color: '#FDCB6E', time: '2d ago', icon: '⭐'},
  {id: '13', title: 'Welcome!', body: 'Thanks for joining the app.', color: '#FF6B6B', time: '2m ago', icon: '🎉'},
  {id: '14', title: 'New follower', body: 'Alex started following you.', color: '#4ECDC4', time: '15m ago', icon: '👤'},
  {id: '15', title: 'Payment received', body: 'You received $42.00 from Jordan.', color: '#45B7D1', time: '1h ago', icon: '💰'},
  {id: '16', title: 'Update available', body: 'Version 2.4 is ready to install.', color: '#96CEB4', time: '2h ago', icon: '🔄'},
  {id: '17', title: 'Reminder', body: 'Team meeting starts in 30 minutes.', color: '#FFEAA7', time: '3h ago', icon: '⏰'},
  {id: '18', title: 'New message', body: 'Sam: Hey, are you free tonight?', color: '#DDA0DD', time: '4h ago', icon: '💬'},
];

export default function NotificationsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Notifications</Text>
      <FlatList
        data={NOTIFICATIONS}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({item}) => (
          <View style={[styles.card, {backgroundColor: item.color}]}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>{item.icon}</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardTime}>{item.time}</Text>
              </View>
              <Text style={styles.cardBody}>{item.body}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    height: 100,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  cardContent: {
    flex: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.85)',
  },
  cardTime: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(0,0,0,0.5)',
  },
  cardBody: {
    fontSize: 14,
    color: 'rgba(0,0,0,0.65)',
    lineHeight: 19,
  },
});
