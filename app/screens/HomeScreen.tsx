import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';

 const DATA = [
  {id: '1', label: 'Last Week', value: '6', accent: '#34C759'},
  {id: '2', label: 'Last Month', value: '28', accent: '#5AC8FA'},
  {id: '3', label: 'Current Streak', value: '9', accent: '#FFD60A'},
  {id: '4', label: 'Total Sessions', value: '142', accent: '#FF9F0A'},
  {id: '5', label: 'Avg Duration', value: '23m', accent: '#BF5AF2'},
  {id: '6', label: 'Best Day', value: 'Mon', accent: '#FF375F'},
  {id: '7', label: 'Goals Met', value: '85%', accent: '#34C759'},
  {id: '8', label: 'Points', value: '1.2k', accent: '#5AC8FA'},
  {id: '9', label: 'Level', value: '7', accent: '#FFD60A'},
  {id: '10', label: 'Rank', value: '#12', accent: '#FF9F0A'},
  {id: '11', label: 'Focus Time', value: '4h', accent: '#BF5AF2'},
  {id: '12', label: 'Completed', value: '36', accent: '#FF375F'},
  {id: '13', label: 'Pending', value: '5', accent: '#5AC8FA'},
  {id: '14', label: 'Favorites', value: '18', accent: '#34C759'},
  {id: '15', label: 'Badges', value: '11', accent: '#FFD60A'},
  {id: '16', label: 'Focus Time', value: '4h', accent: '#BF5AF2'},
  {id: '17', label: 'Completed', value: '36', accent: '#FF375F'},
  {id: '18', label: 'Pending', value: '5', accent: '#5AC8FA'},
  {id: '19', label: 'Favorites', value: '18', accent: '#34C759'},
  {id: '20', label: 'Badges', value: '11', accent: '#FFD60A'},
]

function StatCard({label, value, accent}: {label: string; value: string; accent: string}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <View style={styles.cardValueRow}>
        <Text style={styles.cardValue}>{value}</Text>
        <View style={[styles.dot, {backgroundColor: accent}]} />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <FlatList
        data={DATA}
        keyExtractor={item => item.id}
        numColumns={3}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Home</Text>
            <Text style={styles.subtitle}>Welcome back! Start exploring.</Text>
          </View>
        }
        renderItem={({item}) => (
          <StatCard label={item.label} value={item.value} accent={item.accent} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 70,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 130,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  card: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: 'rgb(39, 38, 38)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 0.5,
    borderColor: '',
    height: 150,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 8,
  },
  cardValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
