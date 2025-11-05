import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { database } from '@/firebase/firebase';
import { ref, onValue } from 'firebase/database';
import { Image } from 'expo-image';
import { router } from 'expo-router';

interface InfoCardProps {
  title: string;
  value: string | number;
  unit?: string;
  warning?: boolean;
}

const InfoCard: React.FC<InfoCardProps> = ({ title, value, unit, warning }) => (
  <View style={[styles.card, warning ? styles.cardWarning : {}]}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardValue}>{value} {unit}</Text>
  </View>
);

interface FirebaseSensorData {
  timestamp: string;
  occupancy: number;
  aqi: number;
  eco2: number;
  tvoc: number;
  temperature: number;
  humidity: number;
}

interface SensorData extends FirebaseSensorData {
  id: string;
}

export default function DashboardScreen() {
  const [lastUpdated, setLastUpdated] = useState('');
  const [occupancy, setOccupancy] = useState(0);
  const [aqi, setAqi] = useState(0);
  const [eco2, setEco2] = useState(0);
  const [tvoc, setTvoc] = useState(0);
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);

  useEffect(() => {
    const sensorDataRef = ref(database, 'sensorData');
    const unsubscribe = onValue(sensorDataRef, (snapshot) => {
      const data: Record<string, FirebaseSensorData> = snapshot.val();
      if (data) {
        const formattedData: SensorData[] = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        if (formattedData.length > 0) {
          const latestRecord = formattedData[0];
          const date = new Date(latestRecord.timestamp);
          setLastUpdated(date.toLocaleString());
          setOccupancy(latestRecord.occupancy);
          setAqi(latestRecord.aqi);
          setEco2(latestRecord.eco2);
          setTvoc(latestRecord.tvoc);
          setTemperature(latestRecord.temperature);
          setHumidity(latestRecord.humidity);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const navigateToLogs = () => {
    router.push('/logs');
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.header}>
        <Image source={require('@/assets/images/gemini.png')} style={styles.logo} />
        <Text style={styles.title}>IntelliAir</Text>
        <Text style={styles.subtitle}>Intelligent Air Quality Monitoring System</Text>
      </ThemedView>

      <View style={styles.grid}>
        <InfoCard title="Last Updated" value={lastUpdated} />
        <InfoCard title="Occupancy" value={occupancy} />
        <InfoCard title="AQI" value={aqi} warning={aqi > 150} />
        <InfoCard title="eCO2" value={eco2} unit="ppm" />
        <InfoCard title="TVOC" value={tvoc} unit="ppb" />
        <InfoCard title="Temperature" value={temperature} unit="°C" />
        <InfoCard title="Humidity" value={humidity} unit="%" />
      </View>

      <TouchableOpacity style={styles.logButton} onPress={navigateToLogs}>
        <Text style={styles.logButtonText}>View Logs</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 255, 255, 0.5)',
    textShadowOffset: {width: -2, height: 2},
    textShadowRadius: 10
  },
  subtitle: {
    fontSize: 18,
    color: '#B0B0B0',
    marginTop: 5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 10,
  },
  card: {
    width: '46%',
    padding: 15,
    marginVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  cardWarning: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF0000',
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#FFFFFF'
  },
  cardValue: {
    fontSize: 32,
    marginTop: 5,
    color: '#FFFFFF'
  },
  logButton: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    backgroundColor: '#00A8FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  logButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});