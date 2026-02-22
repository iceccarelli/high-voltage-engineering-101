// basic_crypto_charts_10.js

import React from 'react';
import { ScrollView, Text, StyleSheet, Dimensions } from 'react-native';
import {
  VictoryChart,
  VictoryLine,
  VictoryCandlestick,
  VictoryAxis,
  VictoryTooltip,
  VictoryScatter,
  VictoryBar,
  VictoryGroup,
  VictoryArea,
  VictoryZoomContainer,
} from 'victory';

const { width } = Dimensions.get('window');

// Generate sample OHLC and volume data for 30 days
const generateSampleData = () => {
  let data = [];
  let price = 100;
  const startDate = new Date(2025, 0, 1);
  for (let i = 0; i < 30; i++) {
    let date = new Date(startDate);
    date.setDate(date.getDate() + i);
    let open = price;
    let change = (Math.random() - 0.5) * 4; // random change
    let close = open + change;
    let high = Math.max(open, close) + Math.random() * 2;
    let low = Math.min(open, close) - Math.random() * 2;
    let volume = Math.floor(Math.random() * 4000) + 1000;
    data.push({ date, open, high, low, close, volume });
    price = close;
  }
  return data;
};

const sampleData = generateSampleData();

// Compute Heikin Ashi values based on sampleData
const computeHeikinAshi = (data) => {
  let haData = [];
  let haOpen = data[0].open;
  for (let i = 0; i < data.length; i++) {
    let haClose = (data[i].open + data[i].high + data[i].low + data[i].close) / 4;
    if (i > 0) {
      haOpen = (haData[i - 1].haOpen + haData[i - 1].haClose) / 2;
    }
    let haHigh = Math.max(data[i].high, haOpen, haClose);
    let haLow = Math.min(data[i].low, haOpen, haClose);
    haData.push({ date: data[i].date, haOpen, haClose, haHigh, haLow });
  }
  return haData;
};

const haData = computeHeikinAshi(sampleData);

// Compute simplified Renko bricks based on average range
const computeRenkoData = (data) => {
  const brickSize =
    data.reduce((acc, cur) => acc + (cur.high - cur.low), 0) / data.length;
  let bricks = [];
  let currentBrick = data[0].close;
  bricks.push({ index: 0, value: currentBrick });
  let index = 1;
  for (let i = 1; i < data.length; i++) {
    let price = data[i].close;
    while (Math.abs(price - currentBrick) >= brickSize) {
      if (price > currentBrick) {
        currentBrick += brickSize;
      } else {
        currentBrick -= brickSize;
      }
      bricks.push({ index: index, value: currentBrick });
      index++;
    }
  }
  return bricks;
};

const renkoData = computeRenkoData(sampleData);

// Compute a simplified Kagi chart (using a 2% reversal threshold)
const computeKagiData = (data, threshold = 0.02) => {
  let kagi = [];
  let currentTrend = null;
  let lastExtreme = data[0].close;
  kagi.push({ index: 0, value: lastExtreme });
  let index = 1;
  for (let i = 1; i < data.length; i++) {
    let price = data[i].close;
    if (currentTrend === null) {
      if (price > lastExtreme * (1 + threshold)) {
        currentTrend = 'up';
        lastExtreme = price;
        kagi.push({ index: index, value: price });
        index++;
      } else if (price < lastExtreme * (1 - threshold)) {
        currentTrend = 'down';
        lastExtreme = price;
        kagi.push({ index: index, value: price });
        index++;
      }
    } else if (currentTrend === 'up') {
      if (price > lastExtreme) {
        lastExtreme = price;
        kagi[kagi.length - 1] = { index: kagi[kagi.length - 1].index, value: price };
      } else if (price < lastExtreme * (1 - threshold)) {
        currentTrend = 'down';
        lastExtreme = price;
        kagi.push({ index: index, value: price });
        index++;
      }
    } else if (currentTrend === 'down') {
      if (price < lastExtreme) {
        lastExtreme = price;
        kagi[kagi.length - 1] = { index: kagi[kagi.length - 1].index, value: price };
      } else if (price > lastExtreme * (1 + threshold)) {
        currentTrend = 'up';
        lastExtreme = price;
        kagi.push({ index: index, value: price });
        index++;
      }
    }
  }
  return kagi;
};

const kagiData = computeKagiData(sampleData);

// Compute a simplified Point & Figure chart data (using X/O markers)
const computePointFigureData = (data, boxSizeMultiplier = 0.5, reversalBoxes = 3) => {
  let pnf = [];
  let boxSize =
    (data.reduce((acc, cur) => acc + (cur.high - cur.low), 0) / data.length) *
    boxSizeMultiplier;
  let currentMarker = null;
  let currentColumn = [];
  let currentPrice = data[0].close;
  for (let i = 0; i < data.length; i++) {
    let price = data[i].close;
    if (!currentMarker) {
      currentMarker = 'X';
      currentColumn.push({ index: i, marker: 'X', price });
      currentPrice = price;
    } else if (currentMarker === 'X') {
      if (price >= currentPrice + boxSize) {
        currentColumn.push({ index: i, marker: 'X', price });
        currentPrice += boxSize;
      } else if (price <= currentPrice - boxSize * reversalBoxes) {
        pnf.push(currentColumn);
        currentColumn = [{ index: i, marker: 'O', price }];
        currentMarker = 'O';
        currentPrice = price;
      }
    } else if (currentMarker === 'O') {
      if (price <= currentPrice - boxSize) {
        currentColumn.push({ index: i, marker: 'O', price });
        currentPrice -= boxSize;
      } else if (price >= currentPrice + boxSize * reversalBoxes) {
        pnf.push(currentColumn);
        currentColumn = [{ index: i, marker: 'X', price }];
        currentMarker = 'X';
        currentPrice = price;
      }
    }
  }
  if (currentColumn.length > 0) {
    pnf.push(currentColumn);
  }
  // Flatten the columns for display
  let pnfData = [];
  pnf.forEach((col, colIndex) => {
    col.forEach((point, rowIndex) => {
      pnfData.push({ x: colIndex, y: rowIndex, marker: point.marker, price: point.price });
    });
  });
  return pnfData;
};

const pnfData = computePointFigureData(sampleData);

// Compute Bollinger Bands (5-day window)
const computeBollingerBands = (data, windowSize = 5) => {
  let bands = [];
  for (let i = 0; i < data.length; i++) {
    if (i < windowSize - 1) {
      bands.push({ date: data[i].date, ma: null, upper: null, lower: null });
    } else {
      let slice = data.slice(i - windowSize + 1, i + 1);
      let ma = slice.reduce((acc, cur) => acc + cur.close, 0) / windowSize;
      let std = Math.sqrt(
        slice.reduce((acc, cur) => acc + Math.pow(cur.close - ma, 2), 0) / windowSize
      );
      bands.push({ date: data[i].date, ma, upper: ma + std * 2, lower: ma - std * 2 });
    }
  }
  return bands;
};

const bbData = computeBollingerBands(sampleData);

// Generate simulated depth (order book) data
const generateDepthData = () => {
  let bids = [];
  let asks = [];
  const minPrice = Math.min(...sampleData.map(d => d.close));
  const maxPrice = Math.max(...sampleData.map(d => d.close));
  for (let i = 0; i < 10; i++) {
    bids.push({ volume: (i + 1) * 100, price: minPrice * (0.95 + i * 0.005) });
    asks.push({ volume: (i + 1) * 100, price: maxPrice * (1.05 - i * 0.005) });
  }
  return { bids, asks };
};

const depthData = generateDepthData();

const BasicCryptoCharts10 = () => {
  return (
    <ScrollView style={styles.container}>
      {/* 1. Line Chart (Closing Price) */}
      <Text style={styles.header}>1. Line Chart (Closing Price)</Text>
      <VictoryChart
        width={width}
        height={300}
        scale={{ x: 'time' }}
        containerComponent={<VictoryZoomContainer />}
      >
        <VictoryAxis tickFormat={(t) => `${t.getDate()}/${t.getMonth() + 1}`} />
        <VictoryAxis dependentAxis />
        <VictoryLine
          data={sampleData.map((d) => ({ x: d.date, y: d.close }))}
          style={{ data: { stroke: "#c43a31" } }}
        />
        <VictoryScatter
          data={sampleData.map((d) => ({
            x: d.date,
            y: d.close,
            label: `High: ${d.high}\nLow: ${d.low}`,
          }))}
          size={4}
          labels={({ datum }) => datum.label}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 2. Candlestick Chart */}
      <Text style={styles.header}>2. Candlestick Chart</Text>
      <VictoryChart width={width} height={300} scale={{ x: 'time' }}>
        <VictoryCandlestick
          data={sampleData.map((d) => ({
            x: d.date,
            open: d.open,
            close: d.close,
            high: d.high,
            low: d.low,
          }))}
          candleColors={{ positive: "#4caf50", negative: "#f44336" }}
          labels={({ datum }) => `High: ${datum.high}\nLow: ${datum.low}`}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 3. Heikin Ashi Chart */}
      <Text style={styles.header}>3. Heikin Ashi Chart</Text>
      <VictoryChart width={width} height={300} scale={{ x: 'time' }}>
        <VictoryCandlestick
          data={haData.map((d) => ({
            x: d.date,
            open: d.haOpen,
            close: d.haClose,
            high: d.haHigh,
            low: d.haLow,
          }))}
          candleColors={{ positive: "#2196f3", negative: "#ff9800" }}
          labels={({ datum }) => `HA High: ${datum.high}\nHA Low: ${datum.low}`}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 4. Renko Chart (Simplified) */}
      <Text style={styles.header}>4. Renko Chart (Simplified)</Text>
      <VictoryChart width={width} height={300}>
        <VictoryAxis dependentAxis />
        <VictoryAxis tickFormat={(t) => `Brick ${t}`} style={{ tickLabels: { angle: -45 } }} />
        <VictoryLine
          data={renkoData.map((d) => ({ x: d.index, y: d.value }))}
          style={{ data: { stroke: "#9c27b0" } }}
          interpolation="stepAfter"
        />
        <VictoryScatter
          data={renkoData.map((d) => ({
            x: d.index,
            y: d.value,
            label: `Price: ${d.value.toFixed(2)}`,
          }))}
          size={4}
          labels={({ datum }) => datum.label}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 5. Kagi Chart (Simplified) */}
      <Text style={styles.header}>5. Kagi Chart (Simplified)</Text>
      <VictoryChart width={width} height={300}>
        <VictoryAxis dependentAxis />
        <VictoryAxis tickFormat={(t) => `Seg ${t}`} style={{ tickLabels: { angle: -45 } }} />
        <VictoryLine
          data={kagiData.map((d) => ({ x: d.index, y: d.value }))}
          style={{ data: { stroke: "#3f51b5" } }}
          interpolation="stepAfter"
        />
        <VictoryScatter
          data={kagiData.map((d) => ({
            x: d.index,
            y: d.value,
            label: `Price: ${d.value.toFixed(2)}`,
          }))}
          size={4}
          labels={({ datum }) => datum.label}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 6. Point & Figure Chart (Simplified) */}
      <Text style={styles.header}>6. Point & Figure Chart (Simplified)</Text>
      <VictoryChart width={width} height={300}>
        <VictoryAxis tickFormat={(t) => `Col ${t}`} style={{ tickLabels: { angle: -45 } }} />
        <VictoryAxis dependentAxis />
        <VictoryScatter
          data={pnfData.map((d) => ({
            x: d.x,
            y: d.y,
            label: `${d.marker}\n${d.price.toFixed(2)}`,
          }))}
          size={5}
          labels={({ datum }) => datum.label}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 7. Volume Chart (Overlay with Price) */}
      <Text style={styles.header}>7. Volume Chart (Overlay with Price)</Text>
      <VictoryChart width={width} height={300} scale={{ x: 'time' }}>
        <VictoryAxis tickFormat={(t) => `${t.getDate()}/${t.getMonth() + 1}`} />
        <VictoryAxis dependentAxis />
        <VictoryGroup>
          <VictoryBar
            data={sampleData.map((d) => ({ x: d.date, y: d.volume }))}
            style={{ data: { fill: "#607d8b", opacity: 0.5 } }}
          />
          <VictoryLine
            data={sampleData.map((d) => ({ x: d.date, y: d.close }))}
            style={{ data: { stroke: "#cddc39" } }}
          />
          <VictoryScatter
            data={sampleData.map((d) => ({
              x: d.date,
              y: d.close,
              label: `High: ${d.high}\nLow: ${d.low}`,
            }))}
            size={4}
            labels={({ datum }) => datum.label}
            labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
          />
        </VictoryGroup>
      </VictoryChart>

      {/* 8. Bollinger Bands */}
      <Text style={styles.header}>8. Bollinger Bands</Text>
      <VictoryChart width={width} height={300} scale={{ x: 'time' }}>
        <VictoryAxis tickFormat={(t) => `${t.getDate()}/${t.getMonth() + 1}`} />
        <VictoryAxis dependentAxis />
        <VictoryLine
          data={bbData.filter((d) => d.ma !== null).map((d) => ({ x: d.date, y: d.ma }))}
          style={{ data: { stroke: "#ff5722" } }}
        />
        <VictoryLine
          data={bbData.filter((d) => d.upper !== null).map((d) => ({ x: d.date, y: d.upper }))}
          style={{ data: { stroke: "#8bc34a", strokeDasharray: "5,5" } }}
        />
        <VictoryLine
          data={bbData.filter((d) => d.lower !== null).map((d) => ({ x: d.date, y: d.lower }))}
          style={{ data: { stroke: "#8bc34a", strokeDasharray: "5,5" } }}
        />
        <VictoryScatter
          data={sampleData.map((d) => ({
            x: d.date,
            y: d.close,
            label: `High: ${d.high}\nLow: ${d.low}`,
          }))}
          size={3}
          labels={({ datum }) => datum.label}
          labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
        />
      </VictoryChart>

      {/* 9. Depth Chart (Order Book Visual) */}
      <Text style={styles.header}>9. Depth Chart (Order Book)</Text>
      <VictoryChart width={width} height={300}>
        <VictoryAxis dependentAxis label="Price" style={{ axisLabel: { padding: 35 } }} />
        <VictoryAxis label="Cumulative Volume" style={{ axisLabel: { padding: 30 } }} />
        <VictoryLine
          data={depthData.bids.map((d) => ({ x: d.volume, y: d.price }))}
          style={{ data: { stroke: "#4caf50" } }}
          interpolation="stepAfter"
        />
        <VictoryLine
          data={depthData.asks.map((d) => ({ x: d.volume, y: d.price }))}
          style={{ data: { stroke: "#f44336" } }}
          interpolation="stepAfter"
        />
      </VictoryChart>

      {/* 10. Summary & Interactive Overview */}
      <Text style={styles.header}>10. Summary & Interactive Overview</Text>
      <Text style={styles.summaryText}>
        Explore the interactive charts above—zoom, pan, and tap on data points to reveal high/low values and patterns.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  header: {
    fontSize: 18,
    marginVertical: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  summaryText: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: 'center',
  },
});

export default BasicCryptoCharts10;
