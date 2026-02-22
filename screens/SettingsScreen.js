import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, Picker } from 'react-native';
import styles from './styles'; // Assuming centralized styles are used

const SettingsScreen = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [voltageThreshold, setVoltageThreshold] = useState('220V');
  const [currentThreshold, setCurrentThreshold] = useState('10A');
  const [temperatureThreshold, setTemperatureThreshold] = useState('75°C');
  const [autoShutdownEnabled, setAutoShutdownEnabled] = useState(false);
  const [shutdownThreshold, setShutdownThreshold] = useState('50A');
  const [remoteControlAccess, setRemoteControlAccess] = useState(false);
  const [userAccessLevel, setUserAccessLevel] = useState('Admin');

  const handleSaveSettings = () => {
    // Save settings functionality
    alert('Settings saved!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* Enable Notifications */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enable Notifications</Text>
        <Switch 
          value={notificationsEnabled} 
          onValueChange={() => setNotificationsEnabled(!notificationsEnabled)} 
        />
      </View>

      {/* Enable Alerts */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enable Alerts</Text>
        <Switch 
          value={alertsEnabled} 
          onValueChange={() => setAlertsEnabled(!alertsEnabled)} 
        />
      </View>

      {/* Voltage Threshold Alert */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Set Voltage Threshold</Text>
        <Picker
          selectedValue={voltageThreshold}
          style={styles.input}
          onValueChange={(itemValue) => setVoltageThreshold(itemValue)}>
          <Picker.Item label="220V" value="220V" />
          <Picker.Item label="440V" value="440V" />
          <Picker.Item label="110V" value="110V" />
          <Picker.Item label="480V" value="480V" />
        </Picker>
      </View>

      {/* Current Threshold Alert */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Set Current Threshold</Text>
        <Picker
          selectedValue={currentThreshold}
          style={styles.input}
          onValueChange={(itemValue) => setCurrentThreshold(itemValue)}>
          <Picker.Item label="5A" value="5A" />
          <Picker.Item label="10A" value="10A" />
          <Picker.Item label="15A" value="15A" />
          <Picker.Item label="20A" value="20A" />
        </Picker>
      </View>

      {/* Temperature Threshold Alert */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Set Temperature Threshold</Text>
        <Picker
          selectedValue={temperatureThreshold}
          style={styles.input}
          onValueChange={(itemValue) => setTemperatureThreshold(itemValue)}>
          <Picker.Item label="60°C" value="60°C" />
          <Picker.Item label="75°C" value="75°C" />
          <Picker.Item label="85°C" value="85°C" />
          <Picker.Item label="100°C" value="100°C" />
        </Picker>
      </View>

      {/* Auto Shutdown */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enable Auto Shutdown on Overload</Text>
        <Switch 
          value={autoShutdownEnabled} 
          onValueChange={() => setAutoShutdownEnabled(!autoShutdownEnabled)} 
        />
      </View>
      <Picker
        selectedValue={shutdownThreshold}
        style={styles.input}
        onValueChange={(itemValue) => setShutdownThreshold(itemValue)}>
        <Picker.Item label="50A" value="50A" />
        <Picker.Item label="100A" value="100A" />
        <Picker.Item label="150A" value="150A" />
        <Picker.Item label="200A" value="200A" />
      </Picker>

      {/* Remote Control Access */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enable Remote Control Access</Text>
        <Switch 
          value={remoteControlAccess} 
          onValueChange={() => setRemoteControlAccess(!remoteControlAccess)} 
        />
      </View>

      {/* User Access Level */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Set User Access Level</Text>
        <Picker
          selectedValue={userAccessLevel}
          style={styles.input}
          onValueChange={(itemValue) => setUserAccessLevel(itemValue)}>
          <Picker.Item label="Admin" value="Admin" />
          <Picker.Item label="Operator" value="Operator" />
          <Picker.Item label="Viewer" value="Viewer" />
        </Picker>
      </View>

      {/* Save Settings Button */}
      <TouchableOpacity 
        style={styles.button} 
        onPress={handleSaveSettings}
      >
        <Text style={styles.buttonText}>Save Settings</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SettingsScreen;
