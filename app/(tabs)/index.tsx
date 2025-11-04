import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Switch, TouchableOpacity } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { database } from '@/firebase/firebase';
import { ref, onValue, set, query, orderByKey, limitToLast } from 'firebase/database';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Slider from '@react-native-community/slider';

const InfoCard = ({ iconName, title, value, unit, warning }) => (
  <View style={[styles.card, warning ? styles.cardWarning : {}]}>
    <MaterialCommunityIcons name={iconName} size={40} color={warning ? '#121212' : '#FFFFFF'} />
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardValue}>{value} {unit}</Text>
  </View>
);

export default function DashboardScreen() {
  const [timestamp, setTimestamp] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [occupancy, setOccupancy] = useState(0);
  const [aqi, setAqi] = useState(0);
  const [eco2, setEco2] = useState(0);
  const [tvoc, setTvoc] = useState(0);
  const [fanSpeed, setFanSpeed] = useState(0);
  const [manualFanControl, setManualFanControl] = useState(false);
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);

  useEffect(() => {
    const sensorDataRef = ref(database, 'sensorData');
    const lastRecordQuery = query(sensorDataRef, orderByKey(), limitToLast(1));
    onValue(lastRecordQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const lastRecordKey = Object.keys(data)[0];
        const lastRecord = data[lastRecordKey];
        
        const date = new Date(lastRecord.timestamp);
        setTimestamp(lastRecord.timestamp);
        setLastUpdated(date.toLocaleString());
        setOccupancy(lastRecord.occupancy);
        setAqi(lastRecord.aqi);
        setEco2(lastRecord.eco2);
        setTvoc(lastRecord.tvoc);
        setTemperature(lastRecord.temperature);
        setHumidity(lastRecord.humidity);
        if (!manualFanControl) {
          setFanSpeed(lastRecord.fanSpeed);
        }
      }
    });
  }, [manualFanControl]);

  const handleFanSpeedChange = (value) => {
    if (manualFanControl) {
      setFanSpeed(value);
      set(ref(database, 'sensor/fanSpeed'), value);
    }
  };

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
        <InfoCard iconName="clock-outline" title="Last Updated" value={lastUpdated} />
        <InfoCard iconName="account-group" title="Occupancy" value={occupancy} />
        <InfoCard iconName="air-filter" title="AQI" value={aqi} warning={aqi > 150} />
        <InfoCard iconName="molecule-co2" title="eCO2" value={eco2} unit="ppm" />
        <InfoCard iconName="chemical-weapon" title="TVOC" value={tvoc} unit="ppb" />
        <InfoCard iconName="fan" title="Fan Speed" value={fanSpeed} unit="%" />
        <InfoCard iconName="thermometer" title="Temperature" value={temperature} unit="°C" />
        <InfoCard iconName="water-percent" title="Humidity" value={humidity} unit="%" />
      </View>

      <ThemedView style={styles.controlContainer}>
        <ThemedText type="subtitle" style={{color: '#FFFFFF'}}>Manual Fan Control</ThemedText>
        <Switch value={manualFanControl} onValueChange={setManualFanControl} />
        {manualFanControl && (
          <View style={styles.sliderContainer}>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              step={25}
              value={fanSpeed}
              onValueChange={handleFanSpeedChange}
              minimumTrackTintColor="#00A8FF"
              maximumTrackTintColor="#333"
              thumbTintColor="#00A8FF"
            />
            <View style={styles.tickContainer}>
              <Text style={styles.tickLabel}>0%</Text>
              <Text style={styles.tickLabel}>25%</Text>
              <Text style={styles.tickLabel}>50%</Text>
              <Text style={styles.tickLabel}>75%</Text>
              <Text style={styles.tickLabel}>100%</Text>
            </View>
          </View>
        )}
      </ThemedView>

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
    width: '23%',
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
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#FFFFFF'
  },
  cardValue: {
    fontSize: 28,
    marginTop: 5,
    color: '#FFFFFF'
  },
  controlContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    marginTop: 10,
    borderRadius: 15,
    marginHorizontal: 10
  },
  sliderContainer: {
    width: '90%',
    marginTop: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  tickContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  tickLabel: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  logButton: {
    backgroundColor: '#00A8FF',
    padding: 15,
    borderRadius: 10,
    margin: 20,
    alignItems: 'center',
  },
  logButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});