import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";

// Dynamically require Victory components based on the platform
const Victory = Platform.OS === "web" ? require("victory") : require("victory-native");
const {
  VictoryChart,
  VictoryPolarAxis,
  VictoryLine,
  VictoryScatter,
  VictoryAxis,
  VictoryLegend,
  VictoryGroup,
  VictoryBar,
} = Victory;

import Svg from "react-native-svg";

export default function DeviceManagementScreen() {
  const screenWidth = Dimensions.get("window").width;
  const chartHeight = 220;

  // Four methods + their target detection rates
  const targets = {
    Regression: 85,
    NeuralNet: 80,
    "RL-Policy": 60,
    Hybrid: 90,
  };

  // Literature benchmarks (none for Regression)
  const references = {
    NeuralNet: 93,
    "RL-Policy": 75,
    Hybrid: 98,
  };

  // 1) Amplitude: the live detection "radius"
  const [results, setResults] = useState({
    Regression: 0,
    NeuralNet: 0,
    "RL-Policy": 0,
    Hybrid: 0,
  });

  // 2) Angle: for the phasor rotation (0..360°)
  const [angles, setAngles] = useState({
    Regression: 0,
    NeuralNet: 0,
    "RL-Policy": 0,
    Hybrid: 0,
  });

  // For each method, store an array of (t, amplitude) to display in the cartesian (amplitude/time) chart
  const [waveforms, setWaveforms] = useState({
    Regression: [],
    NeuralNet: [],
    "RL-Policy": [],
    Hybrid: [],
  });

  // Simulate data over time (t from 0..10).
  // Each step, increment time by 0.5. Angle = 36 * t => 0..360 by the time t=10.
  useEffect(() => {
    let t = 0;
    const interval = setInterval(() => {
      t += 0.5; // increments in steps of 0.5
      const regressionVal = 0.5 * t * t + 3.5 * t; // f(x)=0.5x²+3.5x
      const neuralVal = 80 * (1 - Math.exp(-0.5 * t)); // f(x)=80(1-e^{-0.5x})
      const rlVal = 60 * (1 - Math.exp(-0.5 * t)); // f(x)=60(1-e^{-0.5x})
      const hybridVal = 90 * (1 - Math.exp(-0.5 * t)); // f(x)=90(1-e^{-0.5x})

      // Update amplitude results (capped by targets)
      setResults({
        Regression: Math.min(regressionVal, targets.Regression),
        NeuralNet: Math.min(neuralVal, targets.NeuralNet),
        "RL-Policy": Math.min(rlVal, targets["RL-Policy"]),
        Hybrid: Math.min(hybridVal, targets.Hybrid),
      });

      // Compute angles => rotate each method's phasor from 0..360
      const angleDegrees = (36 * t) % 360; // ensures it doesn't exceed 360
      setAngles({
        Regression: angleDegrees,
        NeuralNet: angleDegrees,
        "RL-Policy": angleDegrees,
        Hybrid: angleDegrees,
      });

      // Append new data points for waveforms
      setWaveforms((prev) => ({
        Regression: [...prev.Regression, { x: t, y: regressionVal }],
        NeuralNet: [...prev.NeuralNet, { x: t, y: neuralVal }],
        "RL-Policy": [...prev["RL-Policy"], { x: t, y: rlVal }],
        Hybrid: [...prev.Hybrid, { x: t, y: hybridVal }],
      }));

      if (t >= 10) {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  /********************************************************
   *                Overall Grouped Bar Chart
   ********************************************************/
  const overallResultData = [
    { x: "Regression", y: results.Regression },
    { x: "NeuralNet", y: results.NeuralNet },
    { x: "RL-Policy", y: results["RL-Policy"] },
    { x: "Hybrid", y: results.Hybrid },
  ];
  const overallReferenceData = [
    { x: "Regression", y: 0, dummy: true },
    { x: "NeuralNet", y: references.NeuralNet },
    { x: "RL-Policy", y: references["RL-Policy"] },
    { x: "Hybrid", y: references.Hybrid },
  ];

  /********************************************************
   *            Phasor Chart: rotating angle
   *  X = angle in degrees, Y = amplitude
   ********************************************************/
  const PhasorChart = ({ method }) => {
    const amplitude = results[method];     // radius
    const angle = angles[method];          // rotation angle

    // The line from (angle=angle, y=0) to (angle=angle+delta, y=amplitude).
    // We add +0.1 to angle to avoid identical x-values in VictoryLine.
    // This ensures the line is drawn properly.
    const phasorData = [
      { x: angle, y: 0 },
      { x: angle + 0.1, y: amplitude },
    ];

    // Target marker (green)
    const targetData = [
      { x: angle, y: targets[method] },
    ];

    // If we have a reference (blue), place it at the same angle.
    let refData = [];
    if (references[method] !== undefined) {
      refData = [{ x: angle, y: references[method] }];
    }

    return (
      <Svg width={screenWidth * 0.45} height={chartHeight}>
        <VictoryChart
          polar
          standalone={false}
          domain={{ x: [0, 360], y: [0, 100] }}
          width={screenWidth * 0.45}
          height={chartHeight}
          padding={{ top: 30, bottom: 30, left: 30, right: 30 }}
        >
          <VictoryPolarAxis
            dependentAxis
            tickFormat={(t) => `${t}%`}
            style={{ tickLabels: { fontSize: 9 } }}
          />
          <VictoryPolarAxis
            style={{ tickLabels: { fontSize: 9 } }}
          />
          {/* Live rotating phasor (red) */}
          <VictoryLine
            data={phasorData}
            x="x"
            y="y"
            style={{ data: { stroke: "red", strokeWidth: 3 } }}
          />
          {/* Target marker (green) */}
          <VictoryScatter
            data={targetData}
            x="x"
            y="y"
            size={4}
            style={{ data: { fill: "green" } }}
          />
          {/* Reference (blue) if applicable */}
          {refData.length > 0 && (
            <VictoryScatter
              data={refData}
              x="x"
              y="y"
              size={4}
              style={{ data: { fill: "blue" } }}
            />
          )}
        </VictoryChart>
      </Svg>
    );
  };

  /********************************************************
   *      Amplitude / Time chart (cartesian line)
   ********************************************************/
  const AmplitudeChart = ({ method }) => {
    const data = waveforms[method] || [];
    return (
      <Svg width={screenWidth * 0.45} height={chartHeight}>
        <VictoryChart
          standalone={false}
          width={screenWidth * 0.45}
          height={chartHeight}
          domain={{ x: [0, 10], y: [0, 100] }}
          padding={{ top: 30, bottom: 30, left: 40, right: 30 }}
        >
          <VictoryAxis
            label="Time"
            style={{
              axisLabel: { padding: 25, fontSize: 10 },
              tickLabels: { fontSize: 9 },
            }}
          />
          <VictoryAxis
            dependentAxis
            label="Amplitude"
            style={{
              axisLabel: { padding: 30, fontSize: 10 },
              tickLabels: { fontSize: 9 },
            }}
          />
          <VictoryLine
            data={data}
            x="x"
            y="y"
            style={{ data: { stroke: "#333", strokeWidth: 2 } }}
          />
        </VictoryChart>
      </Svg>
    );
  };

  /********************************************************
   *   A row with: Phasor on the left, Amplitude on the right
   ********************************************************/
  const PhasorAmplitudeRow = ({
    method,
    title,
    equation,
  }) => {
    return (
      <>
        <Text style={styles.subheader}>{title}</Text>
        <View style={styles.phasorRow}>
          <PhasorChart method={method} />
          <AmplitudeChart method={method} />
        </View>
        <Text style={styles.equation}>{equation}</Text>
      </>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>
        Comparative Anomaly Detection Methods
      </Text>
      <Text style={styles.description}>
        This screen shows a rotating phasor representation for each anomaly detection method (left)
        along with an amplitude/time graph (right). The phasor vector (red) rotates 360° over the
        simulation time (0–10s), while the radius grows based on the method’s equation.
      </Text>

      {/* Overall Grouped Bar Chart */}
      <Text style={styles.chartTitle}>Overall Detection Rates</Text>
      <Svg width={screenWidth} height={320}>
        <VictoryChart
          standalone={false}
          width={screenWidth}
          height={320}
          domain={{ y: [0, 100] }}
          padding={{ top: 50, bottom: 50, left: 50, right: 50 }}
        >
          <VictoryAxis
            tickValues={["Regression", "NeuralNet", "RL-Policy", "Hybrid"]}
            style={{ tickLabels: { fontSize: 12, padding: 5 } }}
          />
          <VictoryAxis
            dependentAxis
            tickFormat={(t) => `${t}%`}
            style={{ tickLabels: { fontSize: 12, padding: 5 } }}
          />
          <VictoryGroup offset={20} colorScale={["red", "blue"]}>
            <VictoryBar data={overallResultData} x="x" y="y" />
            <VictoryBar
              data={overallReferenceData}
              x="x"
              y="y"
              style={{
                data: {
                  fill: ({ datum }) => (datum.dummy ? "transparent" : undefined),
                },
              }}
            />
          </VictoryGroup>
          <VictoryLegend
            x={screenWidth - 250}
            y={20}
            orientation="horizontal"
            gutter={20}
            data={[
              { name: "Results (Live)", symbol: { fill: "red" } },
              { name: "Benchmark", symbol: { fill: "blue" } },
            ]}
            style={{ labels: { fontSize: 12 } }}
          />
        </VictoryChart>
      </Svg>
      <Text style={styles.description}>
        The bar chart compares the real-time detection levels (red) against
        literature benchmarks (blue) for each method.
      </Text>

      {/* 1) Polynomial Regression */}
      <PhasorAmplitudeRow
        method="Regression"
        title="Rotating Phasor: Polynomial Regression (Regression)"
        equation="f(x)=0.5x²+3.5x (for x ∈ [0..10], f(10)=85)"
      />

      {/* 2) Deep Neural Network */}
      <PhasorAmplitudeRow
        method="NeuralNet"
        title="Rotating Phasor: Deep Neural Network (NeuralNet)"
        equation="f(x)=80(1−e^(-0.5x))"
      />

      {/* 3) Reinforcement Learning Policy */}
      <PhasorAmplitudeRow
        method="RL-Policy"
        title="Rotating Phasor: Reinforcement Learning Policy (RL-Policy)"
        equation="f(x)=60(1−e^(-0.5x))"
      />

      {/* 4) Hybrid Approach */}
      <PhasorAmplitudeRow
        method="Hybrid"
        title="Rotating Phasor: Hybrid Approach (Hybrid)"
        equation="f(x)=90(1−e^(-0.5x))"
      />

      <Text style={styles.description}>
        Each row showcases the rotating phasor (polar) on the left, with the amplitude/time chart on
        the right. The red vector rotates fully from 0° to 360° during the simulation, while its length
        (radius) grows based on the detection equation. The green and blue markers represent the target
        and literature reference values, respectively.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
    padding: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
    marginBottom: 16,
    textAlign: "center",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginVertical: 16,
    color: "#333",
  },
  subheader: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222",
    marginTop: 14,
    marginBottom: 4,
    textAlign: "center",
  },
  phasorRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 12,
  },
  equation: {
    fontSize: 14,
    color: "#444",
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: 20,
  },
});
