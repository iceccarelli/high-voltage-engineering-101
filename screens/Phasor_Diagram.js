/***************************************************************
 *   PhasorMergedScreen.js
 *   Single-file solution that merges:
 *      - The real-time data generation & charts
 *      - The "System Status" button + snapshot modal
 ***************************************************************/

import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Dimensions,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { AnimatedCircularProgress } from "react-native-circular-progress";

// ==================== CONSTANTS & CONFIG ====================
const screenWidth = Dimensions.get("window").width;

// ChartKit appearance config
const chartConfig = {
  backgroundGradientFrom: "#0f0f0f",
  backgroundGradientTo: "#151515",
  color: (opacity = 1) => `rgba(0, 255, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  strokeWidth: 2,
  propsForDots: {
    r: "2",
    strokeWidth: "2",
    stroke: "#00bfff",
  },
};

// ==================== UTILITY FUNCTIONS ====================
// For frequency near 0 ±0.05
function getRandomValue(base = 0, variation = 0.05) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(4));
}
// For bus voltage ~235 ±2
function getRandomVoltage(base = 235, variation = 2) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}
// For eq. (7.1) load
function getRandomLoadValue(baseLoad = 200, amplitude = 10) {
  const min = baseLoad - amplitude;
  const max = baseLoad + amplitude;
  return parseFloat((Math.random() * (max - min) + min).toFixed(1));
}
// For eq. (7.1) fault
function getRandomFaultCurrent(base = 5, variation = 2) {
  return parseFloat((Math.random() * variation + base).toFixed(2));
}
// eq. (7.2) polynomial
function getRandomPolyOutput(step) {
  const noise = Math.random() * 2 - 1; // ±1
  return 0.1 * step * step - 2 * step + 10 + noise;
}
// eq. (7.3) RL reward
function getRandomRLReward(prevReward = 0) {
  const drift = (Math.random() * 2 - 1) * 5;
  let newReward = prevReward + drift;
  return Math.max(-200, Math.min(200, newReward));
}
// freq dev → gauge fill
function mapDeviationToGauge(val) {
  // Range -0.05..+0.05 → 0..100
  return ((val + 0.05) / 0.1) * 100;
}



/***************************************************************
 *  EquationInsightsButton: Enhanced Amazon-Style Popup
 *  Copy this block and paste below SystemStatusButton() in PhasorMergedScreen.js
 ***************************************************************/

function EquationInsightsButton({
  loadProfileData,
  faultCurrentData,
  polyRegressionData,
  rlRewardData,
  frequencyDevData,
  voltageData,
}) {
  const [showModal, setShowModal] = useState(false);
  const [snapshotData, setSnapshotData] = useState([]);

  // Explanation for equations 7.1 - 7.5
  const equationExplanations = {
    "7.1": "Equation 7.1 models electrical load profiles and short-circuit fault currents. Load values fluctuate based on demand variations, while fault currents indicate potential system disruptions.",
    "7.2": "Equation 7.2 applies polynomial regression to predict trends in electrical signals over time, helping optimize power distribution and detect anomalies.",
    "7.3": "Equation 7.3 uses reinforcement learning (RL) reward functions to evaluate and adapt power grid stability based on real-time system feedback.",
    "7.4": "Equation 7.4 assesses frequency deviation, a key indicator of system balance. Large deviations signal potential instability, requiring adjustments.",
    "7.5": "Equation 7.5 measures voltage variations at different nodes, identifying transmission efficiency and areas of potential power loss.",
  };

  // Collects equation data for the snapshot
  const takeDataSnapshot = () => {
    const snapshot = [
      {
        equation: "7.1",
        name: "Load & Fault Current",
        value: `${loadProfileData[loadProfileData.length - 1]?.toFixed(2)} kW / ${faultCurrentData[faultCurrentData.length - 1]?.toFixed(2)} A`,
        explanation: equationExplanations["7.1"],
      },
      {
        equation: "7.2",
        name: "Polynomial Regression",
        value: polyRegressionData[polyRegressionData.length - 1]?.toFixed(2),
        explanation: equationExplanations["7.2"],
      },
      {
        equation: "7.3",
        name: "Reinforcement Learning Reward",
        value: rlRewardData[rlRewardData.length - 1]?.toFixed(2),
        explanation: equationExplanations["7.3"],
      },
      {
        equation: "7.4",
        name: "Frequency Deviation",
        value: frequencyDevData[frequencyDevData.length - 1]?.toFixed(4),
        explanation: equationExplanations["7.4"],
      },
      {
        equation: "7.5",
        name: "Voltage Variation",
        value: `${voltageData[voltageData.length - 1]?.toFixed(2)} kV`,
        explanation: equationExplanations["7.5"],
      },
    ];

    setSnapshotData(snapshot);
    setShowModal(true);
  };

  return (
    <>
      {/* The button to open the equation insights modal */}
      <TouchableOpacity style={styles.insightsButton} onPress={takeDataSnapshot}>
        <Text style={styles.insightsButtonText}>
          <Text style={{ color: "#FFD700" }}>∑</Text> Equation Insights
        </Text>
      </TouchableOpacity>

      {/* The popup modal showing the equation insights */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOuter}>
          <View style={styles.modalInner}>
            <Text style={styles.modalTitle}>Understanding Equation Data</Text>
            <Text style={styles.modalSubtitle}>
              Real-time generated values & explanations
            </Text>

            <ScrollView style={styles.equationScroll}>
              {snapshotData.map((item, idx) => (
                <View key={idx} style={styles.equationCard}>
                  <Text style={styles.equationHeader}>
                    Equation {item.equation}: {item.name}
                  </Text>
                  <Text style={styles.equationValue}>{item.value}</Text>
                  <Text style={styles.equationExplanation}>{item.explanation}</Text>
                </View>
              ))}
            </ScrollView>

            {/* "Close" Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.closeButtonText}>Close Insights</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}




// -----------------------------------------------------------
// 1) SystemStatusButton: The button + snapshot modal
//    Receives data arrays from the parent as props.
// -----------------------------------------------------------
function SystemStatusButton({
  generatorFreqData,
  transformerFreqData,
  transmissionFreqData,
  loadFreqData,
  generatorVoltageData,
  transformerVoltageData,
  transmissionVoltageData,
  loadVoltageData,
}) {
  const [showModal, setShowModal] = useState(false);
  const [snapshotData, setSnapshotData] = useState([]);

  // Build a single snapshot array from the data arrays
  const takeDataSnapshot = () => {
    const snapshot = [];

    // Example for "Generator" arrays
    for (let i = 0; i < generatorFreqData.length; i++) {
      snapshot.push({
        index: i,
        freq: generatorFreqData[i]?.toFixed(4) ?? "N/A",
        volt: generatorVoltageData[i]?.toFixed(2) ?? "N/A",
        category: "Generator",
      });
    }
    // Transformer
    for (let i = 0; i < transformerFreqData.length; i++) {
      snapshot.push({
        index: i,
        freq: transformerFreqData[i]?.toFixed(4) ?? "N/A",
        volt: transformerVoltageData[i]?.toFixed(2) ?? "N/A",
        category: "Transformer",
      });
    }
    // Transmission
    for (let i = 0; i < transmissionFreqData.length; i++) {
      snapshot.push({
        index: i,
        freq: transmissionFreqData[i]?.toFixed(4) ?? "N/A",
        volt: transmissionVoltageData[i]?.toFixed(2) ?? "N/A",
        category: "Transmission",
      });
    }
    // Load
    for (let i = 0; i < loadFreqData.length; i++) {
      snapshot.push({
        index: i,
        freq: loadFreqData[i]?.toFixed(4) ?? "N/A",
        volt: loadVoltageData[i]?.toFixed(2) ?? "N/A",
        category: "Load",
      });
    }

    setSnapshotData(snapshot);
    setShowModal(true);
  };

  return (
    <>
      {/* The button to open the snapshot modal */}
      <TouchableOpacity style={styles.statusButton} onPress={takeDataSnapshot}>
        <Text style={styles.statusButtonText}>
          <Text style={{ color: "#00FF00" }}>●</Text> System Status: Online
        </Text>
      </TouchableOpacity>

      {/* The popup modal showing the data snapshot */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOuter}>
          <View style={styles.modalInner}>
            <Text style={styles.modalTitle}>Live System Status Snapshot</Text>
            <Text style={styles.modalSubtitle}>
              (Showing combined frequency & voltage data)
            </Text>

            <ScrollView style={styles.tableScroll}>
              {/* Table Header */}
              <View style={styles.tableHeader}>
                <Text style={[styles.tableCell, styles.headerCell]}>#</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Type</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Freq (Hz)</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Volt (kV)</Text>
              </View>

              {/* Table Rows */}
              {snapshotData.map((item, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{item.index}</Text>
                  <Text style={[styles.tableCell, { color: "#ffcc00" }]}>
                    {item.category}
                  </Text>
                  <Text style={styles.tableCell}>{item.freq}</Text>
                  <Text style={styles.tableCell}>{item.volt}</Text>
                </View>
              ))}
            </ScrollView>

            {/* "Close" Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.closeButtonText}>Close Snapshot</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// -----------------------------------------------------------
// 2) PhasorMergedScreen: main parent that owns data & charts
// -----------------------------------------------------------
export default function PhasorMergedScreen() {
  // ---------- STATES for "Phasor Diagram" code ----------
  const [generatorFreqData, setGeneratorFreqData] = useState([]);
  const [transformerFreqData, setTransformerFreqData] = useState([]);
  const [transmissionFreqData, setTransmissionFreqData] = useState([]);
  const [loadFreqData, setLoadFreqData] = useState([]);

  const [generatorVoltageData, setGeneratorVoltageData] = useState([]);
  const [transformerVoltageData, setTransformerVoltageData] = useState([]);
  const [transmissionVoltageData, setTransmissionVoltageData] = useState([]);
  const [loadVoltageData, setLoadVoltageData] = useState([]);

  // ---------- STATES for Extended AI scenario code ----------
  const [loadProfileData, setLoadProfileData] = useState([]);
  const [faultCurrentData, setFaultCurrentData] = useState([]);
  const [polyRegressionData, setPolyRegressionData] = useState([]);
  const [rlRewardData, setRLRewardData] = useState([]);
  const [frequencyDevData, setFrequencyDevData] = useState([]);
  const [voltageData, setVoltageData] = useState([]);

  // For the chart kit labels
  const [timeLabels, setTimeLabels] = useState([]);

  // Keep track of time steps
  const timeRef = useRef(0);

  // ---------- Data generation loop ----------
  useEffect(() => {
    let lastReward = 0;
    const intervalId = setInterval(() => {
      timeRef.current += 1;
      const label = `${timeRef.current}s`;

      // 1) Original "Phasor" data
      const newGenFreq = getRandomValue(0, 0.05);
      const newTransFreq = getRandomValue(0, 0.05);
      const newTransmFreq = getRandomValue(0, 0.05);
      const newLoadFreq = getRandomValue(0, 0.05);

      const newGenVolt = getRandomVoltage(235, 2);
      const newTranVolt = getRandomVoltage(220, 2);
      const newTransmVolt = getRandomVoltage(210, 2);
      const newLoadVolt = getRandomVoltage(200, 2);

      setGeneratorFreqData((prev) => [...prev.slice(-19), newGenFreq]);
      setTransformerFreqData((prev) => [...prev.slice(-19), newTransFreq]);
      setTransmissionFreqData((prev) => [...prev.slice(-19), newTransmFreq]);
      setLoadFreqData((prev) => [...prev.slice(-19), newLoadFreq]);

      setGeneratorVoltageData((prev) => [...prev.slice(-19), newGenVolt]);
      setTransformerVoltageData((prev) => [...prev.slice(-19), newTranVolt]);
      setTransmissionVoltageData((prev) => [...prev.slice(-19), newTransmVolt]);
      setLoadVoltageData((prev) => [...prev.slice(-19), newLoadVolt]);

      // 2) Extended AI data
      const loadVal = getRandomLoadValue(200, 10);
      const faultVal = getRandomFaultCurrent(5, 2);
      const polyVal = getRandomPolyOutput(timeRef.current);
      lastReward = getRandomRLReward(lastReward);
      const freqDev = getRandomValue(0, 0.05);
      const voltVal = getRandomVoltage(235, 2);

      setLoadProfileData((prev) => [...prev.slice(-19), loadVal]);
      setFaultCurrentData((prev) => [...prev.slice(-19), faultVal]);
      setPolyRegressionData((prev) => [...prev.slice(-19), polyVal]);
      setRLRewardData((prev) => [...prev.slice(-19), lastReward]);
      setFrequencyDevData((prev) => [...prev.slice(-19), freqDev]);
      setVoltageData((prev) => [...prev.slice(-19), voltVal]);

      setTimeLabels((prev) => [...prev.slice(-19), label]);
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // Helper for chart data
  const makeChartData = (dataArr) => ({
    labels: timeLabels,
    datasets: [
      {
        data: dataArr.length ? dataArr : [0],
      },
    ],
  });

  // ---------- Render Original "Phasor" Charts ----------
  const renderOriginalCharts = () => (
    <View style={{ width: "100%" }}>
      <Text style={styles.sectionTitle}>Live Synchrophasor Data Visualization</Text>
      <Text style={styles.sectionSubtitle}>
        Voltage & Frequency Deviation ( -0.05 Hz to +0.05 Hz )
      </Text>

      {/* Generator Row */}
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Voltage at Generator</Text>
          <LineChart
            data={makeChartData(generatorVoltageData)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
          />
          <Text style={styles.labelSmall}>~235 ± 2 kV Range</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.chartTitle}>Generator Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              generatorFreqData.length
                ? mapDeviationToGauge(
                    generatorFreqData[generatorFreqData.length - 1]
                  )
                : 50
            }
            tintColor="#00e0ff"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freqDev =
                generatorFreqData[generatorFreqData.length - 1] || 0;
              return (
                <Text style={styles.gaugeText}>{freqDev.toFixed(4)} Hz</Text>
              );
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>Deviation ± 0.05 Hz</Text>
        </View>
      </View>

      {/* Transformer Row */}
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transformer Bus 2 Voltage</Text>
          <LineChart
            data={makeChartData(transformerVoltageData)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
          />
          <Text style={styles.labelSmall}>~220 ± 2 kV Range</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transformer Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              transformerFreqData.length
                ? mapDeviationToGauge(
                    transformerFreqData[transformerFreqData.length - 1]
                  )
                : 50
            }
            tintColor="#00ff50"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freqDev =
                transformerFreqData[transformerFreqData.length - 1] || 0;
              return (
                <Text style={styles.gaugeText}>{freqDev.toFixed(4)} Hz</Text>
              );
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>Deviation ± 0.05 Hz</Text>
        </View>
      </View>

      {/* Transmission Row */}
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transmission: 100km Distance</Text>
          <LineChart
            data={makeChartData(transmissionVoltageData)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
          />
          <Text style={styles.labelSmall}>~210 ± 2 kV Range</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transmission Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              transmissionFreqData.length
                ? mapDeviationToGauge(
                    transmissionFreqData[transmissionFreqData.length - 1]
                  )
                : 50
            }
            tintColor="#ffff00"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freqDev =
                transmissionFreqData[transmissionFreqData.length - 1] || 0;
              return (
                <Text style={styles.gaugeText}>{freqDev.toFixed(4)} Hz</Text>
              );
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>Deviation ± 0.05 Hz</Text>
        </View>
      </View>

      {/* Industrial Load Row */}
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Load after Bus 5</Text>
          <LineChart
            data={makeChartData(loadVoltageData)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
          />
          <Text style={styles.labelSmall}>~200 ± 2 kV Range</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.chartTitle}>Load Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              loadFreqData.length
                ? mapDeviationToGauge(
                    loadFreqData[loadFreqData.length - 1]
                  )
                : 50
            }
            tintColor="#ff00ff"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freqDev = loadFreqData[loadFreqData.length - 1] || 0;
              return (
                <Text style={styles.gaugeText}>{freqDev.toFixed(4)} Hz</Text>
              );
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>Deviation ± 0.05 Hz</Text>
        </View>
      </View>
    </View>
  );

  // ------------------ Render Extended AI Charts ------------------
  const renderExtendedCharts = () => (
    <View style={{ width: "100%", marginTop: 40 }}>
      <Text style={styles.mergeTitle}>Extended AI Modeling Charts</Text>
      <Text style={styles.mergeSubtitle}>
        eq. (7.1) Load / Fault, eq. (7.2) Polynomial, eq. (7.3) RL Reward
      </Text>

      {/* eq. (7.1) Load Profile */}
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Load Profile (Eq. 7.1)</Text>
        <LineChart
          data={makeChartData(loadProfileData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>

      {/* eq. (7.1) Fault Current */}
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Short-Circuit Fault Current (Eq. 7.1)</Text>
        <LineChart
          data={makeChartData(faultCurrentData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>

      {/* eq. (7.2) Polynomial Regression */}
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Polynomial Regression (Eq. 7.2)</Text>
        <LineChart
          data={makeChartData(polyRegressionData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>

      {/* eq. (7.3) RL Reward */}
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>RL Reward (Eq. 7.3)</Text>
        <LineChart
          data={makeChartData(rlRewardData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>

      {/* Additional Frequency Dev & Voltage Variation */}
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Frequency Deviation</Text>
        <LineChart
          data={makeChartData(frequencyDevData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>

      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Bus Voltage Variation</Text>
        <LineChart
          data={makeChartData(voltageData)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
        />
      </View>
    </View>
  );

  // ===================== RENDER =====================
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/** 
       * The "System Status" button that references *this* component's data arrays 
       * and shows a snapshot in a popup 
       */}
       <EquationInsightsButton
  loadProfileData={loadProfileData}
  faultCurrentData={faultCurrentData}
  polyRegressionData={polyRegressionData}
  rlRewardData={rlRewardData}
  frequencyDevData={frequencyDevData}
  voltageData={voltageData}
/>

      <SystemStatusButton
        generatorFreqData={generatorFreqData}
        transformerFreqData={transformerFreqData}
        transmissionFreqData={transmissionFreqData}
        loadFreqData={loadFreqData}
        generatorVoltageData={generatorVoltageData}
        transformerVoltageData={transformerVoltageData}
        transmissionVoltageData={transmissionVoltageData}
        loadVoltageData={loadVoltageData}
      />

      {renderOriginalCharts()}
      {renderExtendedCharts()}

      {/* Footer or Summary */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2025 HV Analytics Inc.</Text>
      </View>
    </ScrollView>
  );
}

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1c1c1e",
  },
  scrollContent: {
    paddingVertical: 20,
    alignItems: "center",
  },
  sectionTitle: {
    marginTop: 10,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 6,
  },
  sectionSubtitle: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20,
    color: "#cccccc",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 25,
    alignItems: "center",
    flexWrap: "wrap",
    width: screenWidth,
  },
  card: {
    width: screenWidth * 0.45,
    backgroundColor: "#2c2c2e",
    borderRadius: 10,
    padding: 10,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
    alignItems: "center",
  },
  chartTitle: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  chartStyle: {
    borderRadius: 8,
  },
  labelSmall: {
    marginTop: 4,
    fontSize: 12,
    color: "#aaaaaa",
  },
  gaugeText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  mergeTitle: {
    marginTop: 35,
    fontSize: 22,
    color: "#ffffff",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  mergeSubtitle: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20,
    color: "#cccccc",
  },
  cardFull: {
    width: screenWidth * 0.95,
    backgroundColor: "#2c2c2e",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
    alignItems: "center",
  },
  footer: {
    marginTop: 20,
    marginBottom: 10,
  },
  footerText: {
    color: "#888",
    fontSize: 12,
    textAlign: "center",
  },

  // --- SystemStatusButton + Modal Styles ---
  statusButton: {
    backgroundColor: "#333333",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderColor: "#888",
    borderWidth: 1,
    alignSelf: "center",
  },
  statusButtonText: {
    color: "#00e0ff",
    fontSize: 14,
    fontWeight: "bold",
  },
  modalOuter: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)", // Semi-transparent background
    justifyContent: "center",
    alignItems: "center",
  },
  modalInner: {
    width: "85%",
    backgroundColor: "#1e1e1e",
    borderRadius: 10,
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  tableScroll: {
    maxHeight: 300,
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2c2c2c",
    borderRadius: 6,
    marginBottom: 4,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#444",
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  tableCell: {
    flex: 1,
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
  },
  headerCell: {
    fontWeight: "bold",
    color: "#ffcc00",
  },
  closeButton: {
    backgroundColor: "#444444",
    padding: 10,
    borderRadius: 8,
    alignSelf: "center",
  },
  closeButtonText: {
    color: "#ffcc00",
    fontSize: 14,
    fontWeight: "bold",
  },
  // --- Equation Insights Button & Modal Styles ---
insightsButton: {
  backgroundColor: "#444",
  padding: 12,
  borderRadius: 8,
  marginBottom: 10,
  borderColor: "#FFD700",
  borderWidth: 1,
  alignSelf: "center",
},
insightsButtonText: {
  color: "#FFD700",
  fontSize: 14,
  fontWeight: "bold",
},
equationScroll: {
  maxHeight: 400,
  marginBottom: 16,
},
equationCard: {
  backgroundColor: "#2c2c2e",
  padding: 12,
  borderRadius: 8,
  marginBottom: 10,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.4,
  shadowRadius: 4,
  elevation: 6,
},
equationHeader: {
  fontSize: 16,
  fontWeight: "bold",
  color: "#FFD700",
  marginBottom: 5,
},
equationValue: {
  fontSize: 14,
  fontWeight: "bold",
  color: "#00E676",
  marginBottom: 3,
},
equationExplanation: {
  fontSize: 12,
  color: "#ddd",
},

});
