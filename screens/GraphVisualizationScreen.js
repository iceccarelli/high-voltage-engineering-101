import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const GraphVisualizationScreen = () => {
  const nodes = [
    { id: 'DKRS', label: 'DKRS (Data & Knowledge)', category: 'Server', attributes: 'Attributes: Reasoner, Inference' },
    { id: 'FiWare', label: 'FiWare Platform', category: 'Platform', attributes: 'Attributes: API, Platform Management' },
    { id: 'Keycloak', label: 'Keycloak Server (Authentication)', category: 'Server', attributes: 'Attributes: Auth APIs, Identity' },
    { id: 'QuantumLeap', label: 'Quantum Leap (Data Storage)', category: 'Server', attributes: 'Attributes: Time Series Data, Storage' },
    { id: 'Postman', label: 'Postman (API Testing)', category: 'Tool', attributes: 'Attributes: REST API Testing' },
    { id: 'Grafana', label: 'Grafana (Visualization)', category: 'Tool', attributes: 'Attributes: Data Visualization' },
    { id: 'DP', label: 'DP (Data Processor)', category: 'Server', attributes: 'Attributes: Data Processing, Management' },
    { id: 'UC', label: 'UC (Unified Control)', category: 'Server', attributes: 'Attributes: Control Systems' },
    { id: 'SM', label: 'SM (Security Module)', category: 'Server', attributes: 'Attributes: Security, Protection' },
    { id: 'IoT Devices', label: 'IoT Devices (Sensors)', category: 'Device', attributes: 'Attributes: Sensors, Devices' },
    { id: 'MQTT Broker', label: 'MQTT Broker (Messaging)', category: 'Server', attributes: 'Attributes: Data Exchange' },
    { id: 'CrateDB', label: 'CrateDB (Database)', category: 'Database', attributes: 'Attributes: SQL, NoSQL' },
    { id: 'Sensor Data', label: 'Sensor Data (Real-Time)', category: 'Data', attributes: 'Attributes: Real-Time Data, Sensor Values' },
    { id: 'Real-Time Data', label: 'Real-Time Data (Stream)', category: 'Data', attributes: 'Attributes: Streaming Data' },
    { id: 'Security Module', label: 'Security Module (Security)', category: 'Tool', attributes: 'Attributes: Security Monitoring' },
    { id: 'User Portal', label: 'User Portal (UI)', category: 'User', attributes: 'Attributes: UI, User Access' },
  ];

  const edges = [
    { from: 'DKRS', to: 'FiWare' },
    { from: 'FiWare', to: 'Keycloak' },
    { from: 'FiWare', to: 'QuantumLeap' },
    { from: 'QuantumLeap', to: 'Postman' },
    { from: 'Postman', to: 'Grafana' },
    { from: 'FiWare', to: 'CrateDB' },
    { from: 'FiWare', to: 'IoT Devices' },
    { from: 'FiWare', to: 'Sensor Data' },
    { from: 'IoT Devices', to: 'MQTT Broker' },
    { from: 'MQTT Broker', to: 'Real-Time Data' },
    { from: 'CrateDB', to: 'Real-Time Data' },
    { from: 'SM', to: 'Keycloak' },
    { from: 'SM', to: 'Security Module' },
    { from: 'User Portal', to: 'FiWare' },
    { from: 'Real-Time Data', to: 'User Portal' },
    { from: 'FiWare', to: 'UC' },
    { from: 'UC', to: 'DP' },
    { from: 'SM', to: 'UC' },
  ];

  const width = screenWidth - 40;
  const height = screenHeight - 100;
  const margin = 40;
  const radius = 30;

  const nodePositions = nodes.map((node, i) => ({
    id: node.id,
    x: margin + (i % 5) * 100, // Horizontal positioning
    y: margin + Math.floor(i / 5) * 100, // Vertical positioning
  }));

  const renderEdges = () => {
    return edges.map((edge, index) => {
      const fromNode = nodePositions.find((node) => node.id === edge.from);
      const toNode = nodePositions.find((node) => node.id === edge.to);

      return (
        <View
          key={index}
          style={{
            position: 'absolute',
            top: fromNode.y + radius / 2,
            left: fromNode.x + radius / 2,
            width: Math.abs(toNode.x - fromNode.x),
            height: Math.abs(toNode.y - fromNode.y),
            borderBottomWidth: 2,
            borderBottomColor: '#3498db',
            transform: [
              { rotate: `${Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x)}rad` },
            ],
          }}
        />
      );
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Graph Visualization of Components (UML)</Text>

      <View style={{ position: 'relative', width, height }}>
        {/* Render edges */}
        {renderEdges()}

        {/* Render nodes with their category and attributes */}
        {nodePositions.map((node, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.node,
              {
                top: node.y - radius,
                left: node.x - radius,
                position: 'absolute',
                backgroundColor:
                  nodes[index].category === 'Server'
                    ? '#3498db'
                    : nodes[index].category === 'Tool'
                    ? '#e74c3c'
                    : nodes[index].category === 'Device'
                    ? '#2ecc71'
                    : nodes[index].category === 'Database'
                    ? '#f39c12'
                    : '#95a5a6',
              },
            ]}
            onPress={() => alert(`Component: ${nodes[index].label}\n${nodes[index].attributes}`)} // For interaction and displaying attributes
          >
            <Text style={styles.nodeText}>{nodes[index].label}</Text>
            <Text style={styles.nodeAttributes}>{nodes[index].attributes}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f4f9',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  node: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  nodeText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 12,
  },
  nodeAttributes: {
    color: '#fff',
    fontSize: 10,
    textAlign: 'center',
  },
});

export default GraphVisualizationScreen;
