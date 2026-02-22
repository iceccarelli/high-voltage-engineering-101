import React, { useState, useEffect } from 'react';
import { ScrollView, Text, View, StyleSheet, Dimensions, Platform } from 'react-native';

// Conditional import: use "victory" for web, "victory-native" for mobile.
const Victory = Platform.OS === 'web' ? require('victory') : require('victory-native');
const { VictoryChart, VictoryLine, VictoryAxis } = Victory;

const screenWidth = Dimensions.get('window').width;

// Custom AWS-Inspired Theme for VictoryChart
const customTheme = {
  axis: {
    style: {
      tickLabels: { fill: '#666666', fontSize: 12, padding: 5 },
      axisLabel: { fill: '#666666', fontSize: 14, padding: 30 },
      grid: { stroke: '#e6e6e6' },
      axis: { stroke: '#cccccc', strokeWidth: 1 },
    },
  },
  line: {
    style: {
      data: { strokeWidth: 2 },
    },
  },
};

// Initial generated data (by Vincenzo Grimaldi)
const initialLoadDataBus5 = [
  { x: 0, y: 115 }, { x: 1, y: 117 }, { x: 2, y: 119 }, { x: 3, y: 122 },
  { x: 4, y: 126 }, { x: 5, y: 130 }, { x: 6, y: 132 }, { x: 7, y: 133 },
  { x: 8, y: 132 }, { x: 9, y: 128 }, { x: 10, y: 125 }, { x: 11, y: 120 },
  { x: 12, y: 115 }, { x: 13, y: 113 }, { x: 14, y: 116 }, { x: 15, y: 120 },
  { x: 16, y: 124 }, { x: 17, y: 129 }, { x: 18, y: 133 }, { x: 19, y: 135 },
  { x: 20, y: 132 }, { x: 21, y: 128 }, { x: 22, y: 123 }, { x: 23, y: 118 },
];
const initialLoadDataBus6 = [
  { x: 0, y: 90 }, { x: 1, y: 92 }, { x: 2, y: 94 }, { x: 3, y: 97 },
  { x: 4, y: 100 }, { x: 5, y: 104 }, { x: 6, y: 107 }, { x: 7, y: 108 },
  { x: 8, y: 106 }, { x: 9, y: 102 }, { x: 10, y: 99 }, { x: 11, y: 96 },
  { x: 12, y: 94 }, { x: 13, y: 93 }, { x: 14, y: 97 }, { x: 15, y: 100 },
  { x: 16, y: 103 }, { x: 17, y: 105 }, { x: 18, y: 108 }, { x: 19, y: 110 },
  { x: 20, y: 107 }, { x: 21, y: 103 }, { x: 22, y: 98 }, { x: 23, y: 95 },
];
// For the Regression Residual chart, start with no data.
const initialResidualNormal = [];
const initialResidualAttack = [];

const initialRLData = [
  { x: 0, y: -580 }, { x: 10, y: -400 }, { x: 20, y: -350 }, { x: 30, y: -320 },
  { x: 40, y: -280 }, { x: 50, y: -200 }, { x: 60, y: -180 }, { x: 70, y: -140 },
  { x: 80, y: -110 }, { x: 90, y: -90 }, { x: 100, y: -80 }, { x: 110, y: -70 },
  { x: 120, y: -65 }, { x: 130, y: -50 }, { x: 140, y: -40 }, { x: 150, y: -30 },
  { x: 160, y: -25 }, { x: 170, y: -20 }, { x: 180, y: -10 }, { x: 190, y: -5 },
  { x: 200, y: -2 },
];
const initialFaultCurrentData = [
  { x: 0.1, y: 10 }, { x: 0.2, y: 5 }, { x: 0.3, y: 3.33 }, { x: 0.4, y: 2.5 },
  { x: 0.5, y: 2 }, { x: 0.6, y: 1.67 }, { x: 0.7, y: 1.43 }, { x: 0.8, y: 1.25 },
  { x: 0.9, y: 1.11 }, { x: 1.0, y: 1 },
];
const initialTapRewardData = [
  { x: 0.90, y: -0.0100 }, { x: 0.92, y: -0.0064 }, { x: 0.94, y: -0.0036 },
  { x: 0.96, y: -0.0016 }, { x: 0.98, y: -0.0004 }, { x: 1.00, y: 0.0000 },
  { x: 1.02, y: -0.0004 }, { x: 1.04, y: -0.0016 }, { x: 1.06, y: -0.0036 },
  { x: 1.08, y: -0.0064 }, { x: 1.10, y: -0.0100 },
];

const RealTimeDashboard = () => {
  // State variables for each dataset
  const [liveLoadDataBus5, setLiveLoadDataBus5] = useState(initialLoadDataBus5);
  const [liveLoadDataBus6, setLiveLoadDataBus6] = useState(initialLoadDataBus6);
  // For regression residuals, start with empty arrays to simulate live population.
  const [liveResidualNormal, setLiveResidualNormal] = useState(initialResidualNormal);
  const [liveResidualAttack, setLiveResidualAttack] = useState(initialResidualAttack);
  const [liveRLData, setLiveRLData] = useState(initialRLData);
  const [liveFaultCurrentData, setLiveFaultCurrentData] = useState(initialFaultCurrentData);
  const [liveTapRewardData, setLiveTapRewardData] = useState(initialTapRewardData);

  // Simulate live data updates every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      // Update load data: use continuous x-values (starting from 0)
      setLiveLoadDataBus5(prev => {
        const last = prev[prev.length - 1];
        const newX = last.x + 1;
        const newY = last.y + (Math.random() * 4 - 2);
        // Keep only the latest 24 points
        return [...prev.slice(1), { x: newX, y: Math.max(70, Math.min(newY, 140)) }];
      });
      setLiveLoadDataBus6(prev => {
        const last = prev[prev.length - 1];
        const newX = last.x + 1;
        const newY = last.y + (Math.random() * 4 - 2);
        return [...prev.slice(1), { x: newX, y: Math.max(90, Math.min(newY, 110)) }];
      });

      // Update regression residuals for Bus4 Voltage:
      // Only update if x is less than or equal to 60 (starting from empty)
      setLiveResidualNormal(prev => {
        const newX = prev.length > 0 ? prev[prev.length - 1].x + 5 : 0;
        if (newX > 60) return prev;
        const baseValue = prev.length > 0 ? prev[prev.length - 1].y : 0.004;
        const newY = baseValue + (Math.random() * 0.002 - 0.001);
        return [...prev, { x: newX, y: Math.max(0.003, Math.min(newY, 0.006)) }];
      });
      setLiveResidualAttack(prev => {
        const newX = prev.length > 0 ? prev[prev.length - 1].x + 5 : 0;
        if (newX > 60) return prev;
        const baseValue = prev.length > 0 ? prev[prev.length - 1].y : 0.005;
        const spike = (newX === 40 || newX === 45) ? Math.random() * 0.04 + 0.04 : (Math.random() * 0.002 - 0.001);
        const newY = baseValue + spike;
        return [...prev, { x: newX, y: Math.max(0.005, Math.min(newY, 0.05)) }];
      });

      // Update RL learning curve: increment x and improve reward gradually
      setLiveRLData(prev => {
        const last = prev[prev.length - 1];
        const newX = last.x + 10;
        const improvement = (Math.random() * 10) + 5;
        const newY = Math.min(0, last.y + improvement);
        return [...prev.slice(1), { x: newX, y: newY }];
      });

      // Update fault current data: simulate slight variation around the theoretical curve
      setLiveFaultCurrentData(prev => {
        const newData = prev.map(point => {
          const noise = Math.random() * 0.1 - 0.05;
          return { x: point.x, y: Math.max(0.9, point.y + noise) };
        });
        return newData;
      });

      // Update tap reward data: simulate small variations around the quadratic function
      setLiveTapRewardData(prev => {
        const newData = prev.map(point => {
          const noise = Math.random() * 0.001 - 0.0005;
          return { x: point.x, y: Math.min(0, point.y + noise) };
        });
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Dynamic domain for RL data remains as before; regression residual chart has fixed domain [0, 60].
  const rlDomain = {
    x: [liveRLData[0].x, liveRLData[liveRLData.length - 1].x],
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Experimental Results</Text>
      
      {/* Load Variation and Fault Scenarios */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Simulated 24-hour Load Variation</Text>
        <VictoryChart
          theme={customTheme}
          width={screenWidth * 0.9}
          height={250}
          domain={{ x: [liveLoadDataBus5[0].x, liveLoadDataBus5[liveLoadDataBus5.length - 1].x], y: [70, 140] }}
        >
          <VictoryAxis label="Time (hours)" />
          <VictoryAxis dependentAxis label="Load (MW)" />
          <VictoryLine
            data={liveLoadDataBus5}
            style={{ data: { stroke: '#FF9900' } }}
          />
          <VictoryLine
            data={liveLoadDataBus6}
            style={{ data: { stroke: '#0073BB', strokeDasharray: "4, 4" } }}
          />
        </VictoryChart>
        <Text style={styles.discussion}>
          Load profiles at Bus5 and Bus6 show peak demands of approximately 130--135 MW and 105--110 MW, respectively.
          Data generated by Vincenzo Grimaldi using a dedicated React Native server simulate realistic industrial and commercial consumption.
        </Text>
      </View>
      
      {/* Regression Residual and Fault Attacks (Live Data: starts empty and populates from x=0 to 60) */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Regression Residuals of Bus4 Voltage (p.u.)</Text>
        <VictoryChart
          theme={customTheme}
          width={screenWidth * 0.9}
          height={250}
          domain={{ x: [0, 60], y: [0, 0.06] }}
        >
          <VictoryAxis label="Time (minutes)" />
          <VictoryAxis dependentAxis label="Voltage Residual (p.u.)" />
          <VictoryLine
            data={liveResidualNormal}
            style={{ data: { stroke: '#FF9900' } }}
          />
          <VictoryLine
            data={liveResidualAttack}
            style={{ data: { stroke: '#0073BB', strokeDasharray: "4, 4" } }}
          />
        </VictoryChart>
        <Text style={styles.discussion}>
          A modest measurement shift can result in significant residuals (>$0.04$ p.u.), prompting immediate anomaly detection.
        </Text>
      </View>
      
      {/* RL Learning Curves */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Q-Learning Agent Performance</Text>
        <VictoryChart
          theme={customTheme}
          width={screenWidth * 0.9}
          height={250}
          domain={rlDomain}
        >
          <VictoryAxis label="Episode" />
          <VictoryAxis dependentAxis label="Cumulative Reward" />
          <VictoryLine
            data={liveRLData}
            style={{ data: { stroke: '#FF9900' } }}
          />
        </VictoryChart>
        <Text style={styles.discussion}>
          The RL agent initially incurs heavy penalties, but after around episode 100, it converges to near-optimal control.
        </Text>
      </View>
      
      {/* Fault Current Variation with Thevenin Impedance */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Fault Current vs. Thevenin Impedance</Text>
        <VictoryChart
          theme={customTheme}
          width={screenWidth * 0.9}
          height={250}
          domain={{ x: [0.1, 1.0], y: [1, 12] }}
        >
          <VictoryAxis label="Thevenin Impedance, Z_{th} (p.u.)" />
          <VictoryAxis dependentAxis label="Fault Current, I_{fault} (p.u.)" />
          <VictoryLine
            data={liveFaultCurrentData}
            style={{ data: { stroke: '#0073BB' } }}
          />
        </VictoryChart>
        <Text style={styles.discussion}>
          This chart demonstrates the hyperbolic relationship between Thevenin impedance and fault current (using I_fault = 1/Z_th). As impedance increases, fault current decreases significantly.
        </Text>
      </View>
      
      {/* Transformer Tap Control Reward Function */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Transformer Tap Control Reward Function</Text>
        <VictoryChart
          theme={customTheme}
          width={screenWidth * 0.9}
          height={250}
          domain={{ x: [0.9, 1.1], y: [-0.02, 0] }}
        >
          <VictoryAxis label="Bus Voltage, V (p.u.)" />
          <VictoryAxis dependentAxis label="Reward, r(t)" />
          <VictoryLine
            data={liveTapRewardData}
            style={{ data: { stroke: '#FF9900' } }}
          />
        </VictoryChart>
        <Text style={styles.discussion}>
          The quadratic penalty function, r(t) = -(V-1)^2, penalizes any deviation from the nominal voltage (1.0 p.u.), promoting stable voltage regulation.
        </Text>
      </View>
      
      <Text style={styles.footer}>
        Data generated by Vincenzo Grimaldi using a dedicated React Native server.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 16,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginVertical: 10,
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
    textAlign: 'center',
  },
  discussion: {
    fontSize: 14,
    color: '#666666',
    marginTop: 10,
    textAlign: 'center',
  },
  footer: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
    marginVertical: 20,
  },
});

export default RealTimeDashboard;
