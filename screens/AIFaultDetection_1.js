import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';

// Conditionally import Victory for cross-platform usage
const Victory = Platform.OS === 'web' ? require('victory') : require('victory-native');
const { VictoryChart, VictoryLine, VictoryTheme, VictoryAxis } = Victory;

// Responsive chart width
const screenWidth = Dimensions.get('window').width;

// AWS-inspired color palette
const COLORS = {
  primary: '#FF9900',      // Amazon Orange
  secondary: '#0073bb',    // AWS Blue
  background: '#F5F7FA',   // Light background
  card: '#FFFFFF',         // Card background
  textPrimary: '#333333',
  textSecondary: '#666666',
  error: '#FF3B30',
  success: '#34C759',
};

// -------------------------
// MOCK Authentication (simulate Keycloak/OIDC)
// -------------------------
async function mockKeycloakLogin(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (username === 'admin' && password === 'password') {
        resolve({ token: 'MOCK_KEYCLOAK_JWT_TOKEN' });
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 1000);
  });
}

// -------------------------
// Realistic Sensor Data Generation using Random Walk
// -------------------------
function generateRealisticSensorData(lastVoltage, lastCurrent) {
  // Voltage: simulate small fluctuations and occasional spikes/drops
  const deltaVoltage = (Math.random() - 0.5) * 20; // Change by ±10V
  let newVoltage = lastVoltage + deltaVoltage;
  if (Math.random() < 0.05) {
    newVoltage += Math.random() < 0.5 ? 100 : -100; // occasional spike/drop
  }
  newVoltage = Math.min(Math.max(newVoltage, 350), 800);

  // Current: simulate slight fluctuations with occasional surges/drops
  const deltaCurrent = (Math.random() - 0.5) * 10; // Change by ±5A
  let newCurrent = lastCurrent + deltaCurrent;
  if (Math.random() < 0.05) {
    newCurrent += Math.random() < 0.5 ? 20 : -20;
  }
  newCurrent = Math.min(Math.max(newCurrent, 10), 120);

  // Temperature: derived roughly from voltage (scaled to 20-80°C) with slight noise
  const temperature = 20 + ((newVoltage - 350) / 450) * 60 + (Math.random() - 0.5) * 5;

  // Circuit breaker: normally ON but may trip if voltage/current exceeds thresholds
  let circuitBreakerStatus = 'ON';
  if (newVoltage > 750 || newCurrent > 110) {
    circuitBreakerStatus = Math.random() < 0.5 ? 'OFF' : 'ON';
  } else {
    circuitBreakerStatus = Math.random() < 0.90 ? 'ON' : 'OFF';
  }

  return {
    timestamp: new Date().toISOString(),
    voltage: parseFloat(newVoltage.toFixed(1)),
    current: parseFloat(newCurrent.toFixed(1)),
    temperature: parseFloat(temperature.toFixed(1)),
    circuitBreakerStatus,
  };
}

// -------------------------
// Sensor Data Stream Hook with Realistic Data
// -------------------------
function useRealisticSensorStream() {
  const [sensorData, setSensorData] = useState([]);
  const lastSensorRef = useRef({ voltage: 600, current: 50 }); // starting mid-values

  useEffect(() => {
    const initialData = generateRealisticSensorData(lastSensorRef.current.voltage, lastSensorRef.current.current);
    lastSensorRef.current = { voltage: initialData.voltage, current: initialData.current };
    setSensorData([initialData]);

    const interval = setInterval(() => {
      const newData = generateRealisticSensorData(lastSensorRef.current.voltage, lastSensorRef.current.current);
      lastSensorRef.current = { voltage: newData.voltage, current: newData.current };
      setSensorData(prev => [...prev, newData].slice(-30));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return sensorData;
}

// -------------------------
// Fault Metrics Calculation using adapted equations
// (Adapted from equation (1) and (4)-(5) in :contentReference[oaicite:0]{index=0})
// -------------------------

// Compute fault reward for voltage (Equation adapted from a reward function)
// Nominal voltage is set to 600V with a tolerance of ±20V.
function computeFaultReward(voltage) {
  const nominal = 600;
  if (Math.abs(voltage - nominal) < 20) {
    return 1;  // Ideal operating condition
  } else if (voltage > nominal + 20) {
    return -1; // Overvoltage fault
  } else {
    return 0;  // Slight undervoltage or non-critical deviation
  }
}

// Compute attention score based on similarity between current reading and its neighbors
// (Adapted from equations (4) and (5))
function computeAttentionScore(currentReading, neighborReadings) {
  // Represent each reading as a vector: [voltage, current, temperature]
  const vector = (reading) => [reading.voltage, reading.current, reading.temperature];
  const dot = (a, b) => a.reduce((sum, ai, idx) => sum + ai * b[idx], 0);
  const norm = a => Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const cosineSimilarity = (a, b) => dot(a, b) / (norm(a) * norm(b) + 1e-6);

  const currentVec = vector(currentReading);
  if (neighborReadings.length === 0) return 1; // No neighbors; assume perfect similarity

  // Compute cosine similarities and apply softmax to get weights
  const similarities = neighborReadings.map(neighbor => cosineSimilarity(currentVec, vector(neighbor)));
  const expSims = similarities.map(s => Math.exp(s));
  const sumExp = expSims.reduce((a, b) => a + b, 0);
  const alphas = expSims.map(e => e / sumExp);

  // Weighted average of the neighbor norms as the attention score
  const weightedNorm = neighborReadings.reduce((acc, neighbor, idx) => {
    return acc + alphas[idx] * norm(vector(neighbor));
  }, 0);
  return weightedNorm;
}

// Compute both fault reward and attention score for a given data point.
// We use the previous 5 sensor readings (if available) as neighbors.
function computeFaultMetrics(dataPoint, sensorData) {
  const neighbors = sensorData.slice(-6, -1); // Get up to 5 previous readings
  const faultReward = computeFaultReward(dataPoint.voltage);
  const attentionScore = computeAttentionScore(dataPoint, neighbors);
  return { faultReward, attentionScore };
}

// -------------------------
// MAIN COMPONENT: HVFaultDetection
// -------------------------
export default function HVFaultDetection() {
  // --- Authentication States ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');

  // --- Real-Time Sensor Data ---
  const sensorData = useRealisticSensorStream();

  // --- Fault Metrics Data for Charting ---
  const [faultRewardData, setFaultRewardData] = useState([]);
  const [attentionData, setAttentionData] = useState([]);

  // Compute time domain for charts using the first and last sensor readings
  const timeDomain =
    sensorData.length > 0
      ? {
          x: [
            new Date(sensorData[0].timestamp),
            new Date(sensorData[sensorData.length - 1].timestamp),
          ],
        }
      : {};

  // --- Handle login ---
  const handleLogin = async () => {
    setLoadingAuth(true);
    try {
      const creds = await mockKeycloakLogin(username, password);
      setAuthToken(creds.token);
      setIsLoggedIn(true);
    } catch (err) {
      Alert.alert('Login Failed', err.message);
    } finally {
      setLoadingAuth(false);
    }
  };

  // --- Update Fault Metrics when sensorData updates ---
  useEffect(() => {
    if (sensorData.length === 0) return;
    const latestPoint = sensorData[sensorData.length - 1];
    const metrics = computeFaultMetrics(latestPoint, sensorData);
    setFaultRewardData(prev => [...prev, { x: new Date(latestPoint.timestamp), y: metrics.faultReward }].slice(-30));
    setAttentionData(prev => [...prev, { x: new Date(latestPoint.timestamp), y: metrics.attentionScore }].slice(-30));
  }, [sensorData]);

  // --- Render Login Screen if not authenticated ---
  if (!isLoggedIn) {
    return (
      <View style={styles.loginContainer}>
        <Text style={styles.title}>HV Engineering Portal</Text>
        <Text style={styles.subtitle}>Sign in to access real-time fault analytics</Text>
        <TextInput
          style={styles.input}
          placeholder="Username"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />
        {loadingAuth ? (
          <ActivityIndicator size="large" color={COLORS.secondary} />
        ) : (
          <Button title="Login" color={COLORS.primary} onPress={handleLogin} />
        )}
      </View>
    );
  }

  // --- Main Visualization Screen ---
  return (
    <ScrollView contentContainerStyle={styles.mainContainer}>
      <Text style={styles.title}>HV Fault Detection & Analytics</Text>
      <Text style={styles.authToken}>
        Auth Token: {authToken ? `${authToken.slice(0, 12)}...` : 'N/A'}
      </Text>

      {/* Live Sensor Data Section */}
      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Live Sensor Data (Last 30 readings)</Text>

        {/* Voltage Chart */}
        <Text style={styles.chartLabel}>Voltage Trends (V)</Text>
        <VictoryChart
          width={screenWidth * 0.9}
          theme={VictoryTheme.material}
          scale={{ x: 'time' }}
          domain={timeDomain}
        >
          <VictoryAxis
            label="Time"
            tickFormat={(t) => new Date(t).toLocaleTimeString()}
            style={{ axisLabel: { padding: 30, fill: COLORS.textSecondary } }}
          />
          <VictoryAxis
            dependentAxis
            label="Voltage (V)"
            style={{ axisLabel: { padding: 40, fill: COLORS.textSecondary } }}
          />
          <VictoryLine
            animate={{ duration: 500, easing: 'linear' }}
            data={sensorData.map(item => ({ x: new Date(item.timestamp), y: item.voltage }))}
            style={{ data: { stroke: COLORS.primary, strokeWidth: 2 } }}
          />
        </VictoryChart>

        {/* Current Chart */}
        <Text style={styles.chartLabel}>Current Trends (A)</Text>
        <VictoryChart
          width={screenWidth * 0.9}
          theme={VictoryTheme.material}
          scale={{ x: 'time' }}
          domain={timeDomain}
        >
          <VictoryAxis
            label="Time"
            tickFormat={(t) => new Date(t).toLocaleTimeString()}
            style={{ axisLabel: { padding: 30, fill: COLORS.textSecondary } }}
          />
          <VictoryAxis
            dependentAxis
            label="Current (A)"
            style={{ axisLabel: { padding: 35, fill: COLORS.textSecondary } }}
          />
          <VictoryLine
            animate={{ duration: 500, easing: 'linear' }}
            data={sensorData.map(item => ({ x: new Date(item.timestamp), y: item.current }))}
            style={{ data: { stroke: COLORS.secondary, strokeWidth: 2 } }}
          />
        </VictoryChart>

        {/* Temperature Chart */}
        <Text style={styles.chartLabel}>Temperature Trends (°C)</Text>
        <VictoryChart
          width={screenWidth * 0.9}
          theme={VictoryTheme.material}
          scale={{ x: 'time' }}
          domain={timeDomain}
        >
          <VictoryAxis
            label="Time"
            tickFormat={(t) => new Date(t).toLocaleTimeString()}
            style={{ axisLabel: { padding: 30, fill: COLORS.textSecondary } }}
          />
          <VictoryAxis
            dependentAxis
            label="Temp (°C)"
            style={{ axisLabel: { padding: 35, fill: COLORS.textSecondary } }}
          />
          <VictoryLine
            animate={{ duration: 500, easing: 'linear' }}
            data={sensorData.map(item => ({ x: new Date(item.timestamp), y: item.temperature }))}
            style={{ data: { stroke: COLORS.error, strokeWidth: 2 } }}
          />
        </VictoryChart>
      </View>

      {/* Fault Metrics Charts Section */}
      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Fault Metrics</Text>

        {/* Fault Reward Chart */}
        <Text style={styles.chartLabel}>Voltage Fault Reward</Text>
        <VictoryChart
          width={screenWidth * 0.9}
          theme={VictoryTheme.material}
          scale={{ x: 'time' }}
          domain={timeDomain}
        >
          <VictoryAxis
            label="Time"
            tickFormat={(t) => new Date(t).toLocaleTimeString()}
            style={{ axisLabel: { padding: 30, fill: COLORS.textSecondary } }}
          />
          <VictoryAxis
            dependentAxis
            label="Fault Reward"
            style={{ axisLabel: { padding: 40, fill: COLORS.textSecondary } }}
          />
          <VictoryLine
            animate={{ duration: 500, easing: 'linear' }}
            data={faultRewardData}
            style={{ data: { stroke: COLORS.success, strokeWidth: 2 } }}
          />
        </VictoryChart>

        {/* Attention Score Chart */}
        <Text style={styles.chartLabel}>Attention Score (Consistency)</Text>
        <VictoryChart
          width={screenWidth * 0.9}
          theme={VictoryTheme.material}
          scale={{ x: 'time' }}
          domain={timeDomain}
        >
          <VictoryAxis
            label="Time"
            tickFormat={(t) => new Date(t).toLocaleTimeString()}
            style={{ axisLabel: { padding: 30, fill: COLORS.textSecondary } }}
          />
          <VictoryAxis
            dependentAxis
            label="Attention Score"
            style={{ axisLabel: { padding: 40, fill: COLORS.textSecondary } }}
          />
          <VictoryLine
            animate={{ duration: 500, easing: 'linear' }}
            data={attentionData}
            style={{ data: { stroke: COLORS.error, strokeWidth: 2 } }}
          />
        </VictoryChart>
      </View>

      {/* Recent Measurements List */}
      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Recent Measurements</Text>
        <FlatList
          style={styles.dataList}
          data={sensorData.slice().reverse()}
          keyExtractor={(item, index) => item.timestamp + index}
          renderItem={({ item }) => (
            <Text style={styles.listItem}>
              {item.timestamp.slice(11, 19)} | V: {item.voltage} V | A: {item.current} A | Temp: {item.temperature} °C | CB: {item.circuitBreakerStatus}
            </Text>
          )}
        />
      </View>

      {/* Detected Anomalies (Legacy) Section with Explanation */}
      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Detected Anomalies (Legacy)</Text>
        <Text style={styles.explanationText}>
          The legacy anomaly detection system relies on simple threshold-based logic—
          for example, voltage readings within ±20V of a nominal 600V are considered normal (truthy),
          while readings outside this range are flagged as faults (falsy). This binary (truthy/falsy)
          approach can lead to false positives or negatives because it does not capture complex patterns or
          contextual variations. Potential solutions include using machine learning models that learn from
          historical sensor data or reinforcement learning techniques that optimize detection policies through
          reward signals. These advanced methods can adapt to varying conditions and improve fault detection accuracy.
        </Text>
        {faultRewardData.length === 0 ? (
          <Text style={styles.listItem}>No fault metrics available yet.</Text>
        ) : (
          <FlatList
            style={styles.dataList}
            data={faultRewardData.slice().reverse()}
            keyExtractor={(item, index) => `fault-${index}`}
            renderItem={({ item }) => (
              <View style={styles.anomalyItem}>
                <Text style={styles.anomalyTitle}>Time: {new Date(item.x).toLocaleTimeString()}</Text>
                <Text style={styles.anomalyDetail}>Fault Reward: {item.y}</Text>
              </View>
            )}
          />
        )}
      </View>

      {/* Fault Scenario Summary */}
      <TouchableOpacity
        style={styles.faultBox}
        onPress={() => Alert.alert('Fault Scenario', 'Fault metrics are computed using adapted reward and attention equations (see :contentReference[oaicite:1]{index=1}).')}
      >
        <Text style={styles.faultText}>Current Fault Scenario: Check Fault Metrics Charts</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// -------------------------
// STYLES
// -------------------------
const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  mainContainer: {
    flexGrow: 1,
    padding: 16,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    padding: 16,
    marginVertical: 10,
    width: '95%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginVertical: 10,
    textAlign: 'center',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  authToken: {
    fontSize: 14,
    marginBottom: 5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.textPrimary,
  },
  explanationText: {
    fontSize: 14,
    marginBottom: 10,
    color: COLORS.textSecondary,
  },
  chartLabel: {
    fontSize: 15,
    marginTop: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  dataList: {
    maxHeight: 200,
  },
  listItem: {
    fontSize: 14,
    paddingVertical: 4,
    color: COLORS.textPrimary,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
  },
  input: {
    width: '80%',
    fontSize: 16,
    borderColor: COLORS.textSecondary,
    borderWidth: 1,
    borderRadius: 6,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    backgroundColor: COLORS.card,
  },
  anomalyItem: {
    backgroundColor: '#ffe6e6',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  anomalyTitle: {
    fontWeight: '700',
    marginBottom: 2,
    fontSize: 15,
    color: COLORS.error,
  },
  anomalyDetail: {
    fontSize: 14,
    marginBottom: 2,
    color: COLORS.textSecondary,
  },
  faultBox: {
    backgroundColor: '#FFF4D6',
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
    width: '95%',
    alignItems: 'center',
  },
  faultText: {
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 16,
    color: COLORS.primary,
  },
});

export { mockKeycloakLogin, useRealisticSensorStream, computeFaultMetrics };
