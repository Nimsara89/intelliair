import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { database } from '@/firebase/firebase';
import { ref, onValue } from 'firebase/database';
import { router } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

const LogsScreen = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const logsRef = ref(database, 'sensorData');
    onValue(logsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const formattedLogs = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setLogs(formattedLogs);
      }
    });
  }, []);

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={styles.backButtonText}>Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title">Data Logs</ThemedText>
      </ThemedView>

      {logs.map(log => (
        <View key={log.id} style={styles.logItem}>
          <Text style={styles.logTimestamp}>{new Date(log.timestamp).toLocaleString()}</Text>
          <Text>AQI: {log.aqi}</Text>
          <Text>eCO2: {log.eco2} ppm</Text>
          <Text>TVOC: {log.tvoc} ppb</Text>
          <Text>Temperature: {log.temperature} °C</Text>
          <Text>Humidity: {log.humidity} %</Text>
          <Text>Occupancy: {log.occupancy}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 20,
  },
  backButtonText: {
    fontSize: 18,
    color: '#007bff',
  },
  logItem: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 5,
    marginHorizontal: 10,
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  logTimestamp: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default LogsScreen;
