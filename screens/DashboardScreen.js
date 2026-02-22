import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from './styles'; // Importing styles from the centralized stylesheet

const DashboardScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Your Dashboard!</Text>

      {/* Device Management Section */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>BasicCryptoCharts10</Text>
        <Text style={styles.cardDescription}>BasicCryptoCharts10.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('BasicCryptoCharts10')}
        >
          <Text style={styles.cardButtonText}>Go to BasicCryptoCharts10</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phasor Diagram</Text>
        <Text style={styles.cardDescription}>Frequency Diagram Diviation</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('Phasor_Diagram')}
        >
          <Text style={styles.cardButtonText}>Phasor Diagram</Text>
        </TouchableOpacity>
      </View>


      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phasor Display</Text>
        <Text style={styles.cardDescription}>Phasor Visualization</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('Phasor_Display_Screen')}
        >
          <Text style={styles.cardButtonText}>Phasor Display</Text>
        </TouchableOpacity>
      </View>



      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>AI Fault Detection</Text>
        <Text style={styles.cardDescription}>Monitor real-time anomalies and advanced data.</Text>
        <TouchableOpacity
          style={styles.cardButton}
          onPress={() => navigation.navigate('AIFaultDetection_1')}
        >
          <Text style={styles.cardButtonText}>Go to AI Fault Detection</Text>
        </TouchableOpacity>
      </View>


      {/* Data Visualization Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>Data Visualization</Text>
        <Text style={styles.cardDescription}>View real-time data visualizations of your devices.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('DataVisualization')}
        >
          <Text style={styles.cardButtonText}>Go to Data Visualization</Text>
        </TouchableOpacity>
      </View>
      {/* Data Visualization Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>UML</Text>
        <Text style={styles.cardDescription}>View UML visualizations of your devices.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('PowerGridUML')}
        >
          <Text style={styles.cardButtonText}>Go to UML Visualization</Text>
        </TouchableOpacity>
      </View>

      {/* Real-Time Monitoring Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>Real-Time Monitoring</Text>
        <Text style={styles.cardDescription}>Monitor the status and performance of your devices in real-time.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('RealTimeDashboard')}
        >
          <Text style={styles.cardButtonText}>Go to Real-Time Monitoring</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>Notifications</Text>
        <Text style={styles.cardDescription}>Check system alerts and notifications related to your devices.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('Notifications')}
        >
          <Text style={styles.cardButtonText}>View Notifications</Text>
        </TouchableOpacity>
      </View>

      {/* User Profile Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>User Profile</Text>
        <Text style={styles.cardDescription}>View and update your account details and settings.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('UserProfile')}
        >
          <Text style={styles.cardButtonText}>Go to Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Settings Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>Settings</Text>
        <Text style={styles.cardDescription}>Configure app-wide settings like thresholds and notifications.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.cardButtonText}>Go to Settings</Text>
        </TouchableOpacity>
      </View>

      {/* New Graph Visualization Section */}
      <View style={[styles.card, styles.cardMargin]}>
        <Text style={styles.cardTitle}>Graph Visualization</Text>
        <Text style={styles.cardDescription}>Visualize all components and their relationships in a graph.</Text>
        <TouchableOpacity 
          style={styles.cardButton} 
          onPress={() => navigation.navigate('GraphVisualization')}
        >
          <Text style={styles.cardButtonText}>Go to Graph Visualization</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default DashboardScreen;
