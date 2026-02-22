import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
} from "react-native";
import Svg, { Rect, Line, Circle, Text as SvgText, G } from "react-native-svg";

const { width: screenWidth } = Dimensions.get("window");

// ----- Scaling & Offset for Coordinate Transformation ----- //
const scale = 80;
const offsetX = 180; // Adjusted so that negative coordinates shift into view
const offsetY = 150;
const mapCoords = (xLatex, yLatex) => ({
  x: xLatex * scale + offsetX,
  y: (6 - yLatex) * scale + offsetY,
});

// ------------------ Data Arrays using LaTeX Coordinates ------------------ //

// Buses
const buses = [
  { id: "bus1", name: "Bus 1\n230 kV\nSCC: 10 kA", ...mapCoords(0, 6), width: 80, height: 80 },
  { id: "bus2", name: "Bus 2\n230 kV\nSCC: 12 kA", ...mapCoords(4, 6), width: 80, height: 80 },
  { id: "bus3", name: "Bus 3\n230 kV\nSCC: 11 kA", ...mapCoords(8, 6), width: 80, height: 80 },
  { id: "bus4", name: "Bus 4\n115 kV\nSCC: 8 kA", ...mapCoords(0, 3), width: 80, height: 80 },
  { id: "bus5", name: "Bus 5\n115 kV\nSCC: 9 kA", ...mapCoords(4, 3), width: 80, height: 80 },
  { id: "bus6", name: "Bus 6\n115 kV\nSCC: 7 kA", ...mapCoords(8, 3), width: 80, height: 80 },
  { id: "bus7", name: "Bus 7\n69 kV\nSCC: 6 kA", ...mapCoords(0, 0), width: 80, height: 80 },
  { id: "bus8", name: "Bus 8\n69 kV\nSCC: 7 kA", ...mapCoords(4, 0), width: 80, height: 80 },
  { id: "bus9", name: "Bus 9\n69 kV\nSCC: 6 kA", ...mapCoords(8, 0), width: 80, height: 80 },
];

// Generators
const generators = [
  { id: "gen1", name: "G1\n200 MVA", cx: -2 * scale + offsetX, cy: (6 - 6) * scale + offsetY, power: "200 MVA" },
  { id: "gen2", name: "G2\n150 MVA", cx: 4 * scale + offsetX, cy: (6 - 7.5) * scale + offsetY, power: "150 MVA" },
  { id: "gen3", name: "G3\n100 MVA", cx: 10 * scale + offsetX, cy: (6 - 6) * scale + offsetY, power: "100 MVA" },
];

// Loads
const loads = [
  { id: "load1", name: "Load 1\n80 MW\n40 MVar", ...mapCoords(-1.5, 0), width: 30, height: 60 },
  { id: "load2", name: "Load 2\n100 MW\n50 MVar", ...mapCoords(4, -1.5), width: 30, height: 60 },
  { id: "load3", name: "Load 3\n120 MW\n60 MVar", ...mapCoords(9.5, 0), width: 30, height: 60 },
];

// Transformers
const transformers = [
  { id: "tf1", label: "T1\n150 MVA", ...mapCoords(2, 4.5), width: 60, height: 80 },
  { id: "tf2", label: "T2\n120 MVA", ...mapCoords(6, 4.5), width: 60, height: 80 },
  { id: "tf3", label: "T3\n90 MVA", ...mapCoords(2, 1.5), width: 60, height: 80 },
  { id: "tf4", label: "T4\n100 MVA", ...mapCoords(6, 1.5), width: 60, height: 80 },
];

// ----------------- Lookup Maps for Connections ----------------- //
const busesMap = {};
buses.forEach(bus => { busesMap[bus.id] = bus; });
const generatorsMap = {};
generators.forEach(gen => { generatorsMap[gen.id] = gen; });
const transformersMap = {};
transformers.forEach(tf => { transformersMap[tf.id] = tf; });
const loadsMap = {};
loads.forEach(load => { loadsMap[load.id] = load; });

// ----------------- Animated FadeIn Component ----------------- //
const AnimatedG = Animated.createAnimatedComponent(G);
const FadeIn = ({ delay = 0, children }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      delay,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, delay]);
  return <AnimatedG style={{ opacity: fadeAnim }}>{children}</AnimatedG>;
};

// ----------------- Node Components ----------------- //
const BusComponent = ({ bus }) => (
  <G>
    <Rect x={bus.x} y={bus.y} width={bus.width} height={bus.height} rx={5} ry={5} fill="#ADD8E6" stroke="#0000FF" strokeWidth={1} />
    <SvgText x={bus.x + bus.width / 2} y={bus.y + 14} fill="#000" fontSize="10" fontWeight="bold" textAnchor="middle">
      {bus.name.split("\n")[0]}
    </SvgText>
    <SvgText x={bus.x + bus.width / 2} y={bus.y + 28} fill="#000" fontSize="9" textAnchor="middle">
      {bus.name.split("\n")[1]}
    </SvgText>
    <SvgText x={bus.x + bus.width / 2} y={bus.y + 42} fill="#000" fontSize="9" textAnchor="middle">
      {bus.name.split("\n")[2]}
    </SvgText>
  </G>
);

const GeneratorComponent = ({ gen }) => (
  <G>
    <Circle cx={gen.cx} cy={gen.cy} r={15} fill="#FF6347" stroke="#B22222" strokeWidth={1} />
    <SvgText x={gen.cx} y={gen.cy + 4} fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">
      {gen.name.split("\n")[0]}
    </SvgText>
    <SvgText x={gen.cx} y={gen.cy + 16} fill="#000" fontSize="8" textAnchor="middle">
      {gen.power}
    </SvgText>
  </G>
);

const LoadComponent = ({ load }) => (
  <G>
    <Rect x={load.x} y={load.y} width={load.width} height={load.height} fill="#FFFFE0" stroke="#FFA500" strokeWidth={1} />
    <SvgText x={load.x + load.width / 2} y={load.y + 14} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle">
      {load.name.split("\n")[0]}
    </SvgText>
    <SvgText x={load.x + load.width / 2} y={load.y + 26} fill="#000" fontSize="8" textAnchor="middle">
      {load.name.split("\n")[1]}
    </SvgText>
    <SvgText x={load.x + load.width / 2} y={load.y + 38} fill="#000" fontSize="8" textAnchor="middle">
      {load.name.split("\n")[2]}
    </SvgText>
  </G>
);

const TransformerComponent = ({ tf }) => (
  <G>
    <Rect x={tf.x} y={tf.y} width={tf.width} height={tf.height} rx={5} ry={5} fill="#90EE90" stroke="#008000" strokeWidth={1} />
    <SvgText x={tf.x + tf.width / 2} y={tf.y + tf.height / 2 + 10} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle">
      {tf.label.split("\n")[0]}
    </SvgText>
    <SvgText x={tf.x + tf.width / 2} y={tf.y + tf.height / 2 + 22} fill="#000" fontSize="9" textAnchor="middle">
      {tf.label.split("\n")[1]}
    </SvgText>
  </G>
);

// ----------------- Helper for Connection Lines ----------------- //
const getCenter = (node) => {
  if (node.cx !== undefined && node.cy !== undefined) {
    return { cx: node.cx, cy: node.cy };
  }
  return { cx: node.x + node.width / 2, cy: node.y + node.height / 2 };
};

const ConnectionLine = ({ from, to, label, labelPosition, color }) => {
  const fromCenter = getCenter(from);
  const toCenter = getCenter(to);
  const midX = (fromCenter.cx + toCenter.cx) / 2;
  const midY = (fromCenter.cy + toCenter.cy) / 2;
  let labelY = midY;
  if (labelPosition === "above") labelY = midY - 10;
  else if (labelPosition === "below") labelY = midY + 15;
  return (
    <>
      <Line x1={fromCenter.cx} y1={fromCenter.cy} x2={toCenter.cx} y2={toCenter.cy} stroke={color} strokeWidth={2} />
      {label && (
        <SvgText x={midX} y={labelY} fill={color} fontSize="10" fontWeight="bold" textAnchor="middle">
          {label}
        </SvgText>
      )}
    </>
  );
};

// ----------------- Connection Data ----------------- //
const highVoltageLines = [
  { id: "hv1", from: "bus1", to: "bus2", label: "50 km", position: "above", color: "#0000FF" },
  { id: "hv2", from: "bus2", to: "bus3", label: "60 km", position: "above", color: "#0000FF" },
];

const mediumVoltageLines = [
  { id: "mv1", from: "bus4", to: "bus5", label: "40 km", position: "below", color: "#FFA500" },
  { id: "mv2", from: "bus5", to: "bus6", label: "30 km", position: "below", color: "#FFA500" },
];

const lowerVoltageLines = [
  { id: "lv1", from: "bus7", to: "bus8", label: "35 km", position: "below", color: "#008080" },
  { id: "lv2", from: "bus8", to: "bus9", label: "30 km", position: "below", color: "#008080" },
];

const voltageLevelConnections = [
  { id: "vl1", from: "bus1", via: "tf1", to: "bus4", color: "#008000" },
  { id: "vl2", from: "bus2", via: "tf2", to: "bus5", color: "#008000" },
  { id: "vl3", from: "bus4", via: "tf3", to: "bus7", color: "#008000" },
  { id: "vl4", from: "bus5", via: "tf4", to: "bus8", color: "#008000" },
];

const generatorBusConnections = [
  { id: "gb1", from: "gen1", to: "bus1", color: "#FF0000" },
  { id: "gb2", from: "gen2", to: "bus2", color: "#FF0000" },
  { id: "gb3", from: "gen3", to: "bus3", color: "#FF0000" },
];

const loadBusConnections = [
  { id: "lb1", from: "bus7", to: "load1", color: "#A52A2A" },
  { id: "lb2", from: "bus8", to: "load2", color: "#A52A2A" },
  { id: "lb3", from: "bus9", to: "load3", color: "#A52A2A" },
];

// ----------------- Main Diagram Component ----------------- //
const PowerGridUML = () => {
  // visibleStep: 
  // 1 = Generators, 2 = Buses, 3 = Loads, 4 = Transformers, 5 = Connections
  const [visibleStep, setVisibleStep] = useState(0);

  const nextStep = () => {
    if (visibleStep < 5) {
      setVisibleStep(visibleStep + 1);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>IEEE 9-Bus System – Realistic Engineering View</Text>
      <Text style={styles.subtitle}>Frequency: 60 Hz | 100 MVA Base</Text>
      <Text style={styles.subtitle}>Note: Values are approximate</Text>
      {/* Horizontal ScrollView for full diagram view */}
      <ScrollView horizontal>
        <Svg width={1000} height={750} viewBox="0 0 1000 750" style={{ backgroundColor: "transparent" }}>
          {/* Step 1: Generators */}
          {visibleStep >= 1 && (
            <FadeIn delay={0}>
              <G>
                {generators.map(gen => (
                  <GeneratorComponent key={gen.id} gen={gen} />
                ))}
              </G>
            </FadeIn>
          )}
          {/* Step 2: Buses */}
          {visibleStep >= 2 && (
            <FadeIn delay={200}>
              <G>
                {buses.map(bus => (
                  <BusComponent key={bus.id} bus={bus} />
                ))}
              </G>
            </FadeIn>
          )}
          {/* Step 3: Loads */}
          {visibleStep >= 3 && (
            <FadeIn delay={400}>
              <G>
                {loads.map(load => (
                  <LoadComponent key={load.id} load={load} />
                ))}
              </G>
            </FadeIn>
          )}
          {/* Step 4: Transformers */}
          {visibleStep >= 4 && (
            <FadeIn delay={600}>
              <G>
                {transformers.map(tf => (
                  <TransformerComponent key={tf.id} tf={tf} />
                ))}
              </G>
            </FadeIn>
          )}
          {/* Step 5: Connection Lines */}
          {visibleStep >= 5 && (
            <FadeIn delay={800}>
              <G>
                {highVoltageLines.map(conn => (
                  <ConnectionLine
                    key={conn.id}
                    from={busesMap[conn.from]}
                    to={busesMap[conn.to]}
                    label={conn.label}
                    labelPosition={conn.position}
                    color={conn.color}
                  />
                ))}
                {mediumVoltageLines.map(conn => (
                  <ConnectionLine
                    key={conn.id}
                    from={busesMap[conn.from]}
                    to={busesMap[conn.to]}
                    label={conn.label}
                    labelPosition={conn.position}
                    color={conn.color}
                  />
                ))}
                {lowerVoltageLines.map(conn => (
                  <ConnectionLine
                    key={conn.id}
                    from={busesMap[conn.from]}
                    to={busesMap[conn.to]}
                    label={conn.label}
                    labelPosition={conn.position}
                    color={conn.color}
                  />
                ))}
                {voltageLevelConnections.map(conn => (
                  <React.Fragment key={conn.id}>
                    <ConnectionLine
                      from={busesMap[conn.from]}
                      to={transformersMap[conn.via]}
                      color={conn.color}
                    />
                    <ConnectionLine
                      from={transformersMap[conn.via]}
                      to={busesMap[conn.to]}
                      color={conn.color}
                    />
                  </React.Fragment>
                ))}
                {generatorBusConnections.map(conn => (
                  <ConnectionLine
                    key={conn.id}
                    from={generatorsMap[conn.from]}
                    to={busesMap[conn.to]}
                    color={conn.color}
                  />
                ))}
                {loadBusConnections.map(conn => (
                  <ConnectionLine
                    key={conn.id}
                    from={busesMap[conn.from]}
                    to={loadsMap[conn.to]}
                    color={conn.color}
                  />
                ))}
              </G>
            </FadeIn>
          )}
        </Svg>
      </ScrollView>
      <View style={styles.buttonContainer}>
        {visibleStep < 5 && (
          <TouchableOpacity style={styles.button} onPress={nextStep}>
            <Text style={styles.buttonText}>Next Step</Text>
          </TouchableOpacity>
        )}
        {visibleStep === 5 && (
          <Text style={styles.allDisplayedText}>All steps are now displayed</Text>
        )}
      </View>
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#212121",
    textAlign: "center",
    marginTop: 20,
    marginBottom: 4,
    fontFamily: "HelveticaNeue",
  },
  subtitle: {
    fontSize: 18,
    color: "#424242",
    textAlign: "center",
    marginBottom: 2,
    fontFamily: "HelveticaNeue",
  },
  buttonContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#1E90FF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "HelveticaNeue",
  },
  allDisplayedText: {
    color: "#212121",
    fontSize: 18,
    marginVertical: 10,
    fontFamily: "HelveticaNeue",
  },
});

export default PowerGridUML;
