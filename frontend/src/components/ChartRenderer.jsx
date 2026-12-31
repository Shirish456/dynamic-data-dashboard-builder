
import {
  ResponsiveContainer,
  BarChart,
  ComposedChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ZAxis,
} from "recharts";

import "./ChartRenderer.css";

const sampleData = [
  { Month: "Jan", Revenue: 400, Profit: 200 },
  { Month: "Feb", Revenue: 650, Profit: 350 },
  { Month: "Mar", Revenue: 500, Profit: 250 },
  { Month: "Apr", Revenue: 800, Profit: 450 },
  { Month: "May", Revenue: 700, Profit: 400 },
];

const pieColors = [
  "#4F46E5",
  "#16A34A",
  "#F59E0B",
  "#EF4444",
  "#0EA5E9",
  "#9333EA",
  "#EC4899",
  "#14B8A6",
];

const axisTickStyle = {
  fill: "#1E293B",
  fontSize: 13,
  fontWeight: 600,
};

const axisLineStyle = {
  stroke: "#64748B",
  strokeWidth: 1,
};

const gridStyle = {
  stroke: "#CBD5E1",
  strokeDasharray: "3 3",
};

const axisLabelStyle = {
  fill: "#1E293B",
  fontSize: 13,
  fontWeight: 600,
};

const tooltipStyle = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #CBD5E1",
  borderRadius: "8px",
  color: "#1E293B",
};

const legendStyle = {
  color: "#1E293B",
  fontSize: "13px",
  fontWeight: 600,
  paddingTop: "8px",
};

const commonMargin = {
  top: 15,
  right: 25,
  left: 15,
  bottom: 45,
};

function ChartRenderer({ chartType, configuration = {} }) {
  const chartColor = configuration.color || "#4F46E5";
  const secondaryColor =
    configuration.secondaryColor || "#16A34A";

  const xAxis = configuration.xAxis || "Month";
  const yAxis = configuration.yAxis || "Revenue";
  const title = configuration.title || "";

  const data = Array.isArray(configuration.data)
    ? configuration.data
    : sampleData;

  // Common X-axis
  const renderXAxis = () => (
    <XAxis
      dataKey={xAxis}
      tick={axisTickStyle}
      axisLine={axisLineStyle}
      tickLine={axisLineStyle}
      tickMargin={10}
      label={{
        value: xAxis,
        position: "insideBottom",
        offset: -30,
        ...axisLabelStyle,
      }}
    />
  );

  // Common Y-axis
  const renderYAxis = () => (
    <YAxis
      width={65}
      tick={axisTickStyle}
      axisLine={axisLineStyle}
      tickLine={axisLineStyle}
      tickMargin={8}
      label={{
        value: yAxis,
        angle: -90,
        position: "insideLeft",
        ...axisLabelStyle,
      }}
    />
  );

  // Common legend with separate bottom space
  const renderLegend = () => (
    <Legend
      verticalAlign="bottom"
      height={35}
      wrapperStyle={legendStyle}
    />
  );

  const chartContent = (() => {
    switch (chartType?.toUpperCase()) {

      // 1. BAR CHART
      case "BAR":
        return (
          <BarChart data={data} margin={commonMargin}>
            <CartesianGrid {...gridStyle} />
            {renderXAxis()}
            {renderYAxis()}
            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Bar
              dataKey={yAxis}
              fill={chartColor}
              name={yAxis}
            />
          </BarChart>
        );

      // 2. LINE CHART
      case "LINE":
        return (
          <LineChart data={data} margin={commonMargin}>
            <CartesianGrid {...gridStyle} />
            {renderXAxis()}
            {renderYAxis()}
            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Line
              type="monotone"
              dataKey={yAxis}
              stroke={chartColor}
              strokeWidth={3}
              name={yAxis}
            />
          </LineChart>
        );

      // 3. PIE CHART
      case "PIE": {
        const pieChartData = data
          .map((item) => ({
            name: String(item[xAxis] ?? "Unknown"),
            value: Number(item[yAxis]),
          }))
          .filter(
            (item) =>
              Number.isFinite(item.value) &&
              item.value > 0
          );

        if (!pieChartData.length) {
          return <p>No valid numeric data for Pie chart.</p>;
        }

        return (
          <PieChart>
            <Pie
              data={pieChartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              outerRadius="65%"
              label={{
                fill: "#1E293B",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {pieChartData.map((entry, index) => (
                <Cell
                  key={`pie-${index}`}
                  fill={pieColors[index % pieColors.length]}
                />
              ))}
            </Pie>

            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}
          </PieChart>
        );
      }

      // 4. AREA CHART
      case "AREA":
        return (
          <AreaChart data={data} margin={commonMargin}>
            <CartesianGrid {...gridStyle} />
            {renderXAxis()}
            {renderYAxis()}
            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Area
              type="monotone"
              dataKey={yAxis}
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.3}
              name={yAxis}
            />
          </AreaChart>
        );

      // 5. SCATTER CHART
      case "SCATTER": {
        const scatterData = data
          .map((item) => ({
            x: Number(item[xAxis]),
            y: Number(item[yAxis]),
          }))
          .filter(
            (item) =>
              Number.isFinite(item.x) &&
              Number.isFinite(item.y)
          );

        if (!scatterData.length) {
          return (
            <p>No valid numeric X and Y values for Scatter chart.</p>
          );
        }

        return (
          <ScatterChart margin={commonMargin}>
            <CartesianGrid {...gridStyle} />

            <XAxis
              type="number"
              dataKey="x"
              name={xAxis}
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              label={{
                value: xAxis,
                position: "insideBottom",
                offset: -30,
                ...axisLabelStyle,
              }}
            />

            <YAxis
              type="number"
              dataKey="y"
              name={yAxis}
              width={65}
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              label={{
                value: yAxis,
                angle: -90,
                position: "insideLeft",
                ...axisLabelStyle,
              }}
            />

            <ZAxis range={[60, 60]} />

            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              contentStyle={tooltipStyle}
            />

            {renderLegend()}

            <Scatter
              name={`${xAxis} vs ${yAxis}`}
              data={scatterData}
              fill={chartColor}
            />
          </ScatterChart>
        );
      }

      // 6. HORIZONTAL BAR CHART
      case "HORIZONTAL_BAR":
        return (
          <BarChart
            data={data}
            layout="vertical"
            margin={commonMargin}
          >
            <CartesianGrid {...gridStyle} />

            <XAxis
              type="number"
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              tickMargin={8}
              label={{
                value: yAxis,
                position: "insideBottom",
                offset: -30,
                ...axisLabelStyle,
              }}
            />

            <YAxis
              type="category"
              dataKey={xAxis}
              width={110}
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              tickMargin={8}
              label={{
                value: xAxis,
                angle: -90,
                position: "insideLeft",
                ...axisLabelStyle,
              }}
            />

            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Bar
              dataKey={yAxis}
              fill={chartColor}
              name={yAxis}
            />
          </BarChart>
        );

      // 7. COMBO CHART
      case "COMBO":
        return (
          <ComposedChart
            data={data}
            margin={commonMargin}
            barCategoryGap="25%"
          >
            <CartesianGrid {...gridStyle} />

            <XAxis
              dataKey={xAxis}
              padding={{ left: 15, right: 15 }}
              tickMargin={10}
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              label={{
                value: xAxis,
                position: "insideBottom",
                offset: -30,
                ...axisLabelStyle,
              }}
            />

            <YAxis
              width={65}
              tickMargin={8}
              domain={[0, "auto"]}
              tick={axisTickStyle}
              axisLine={axisLineStyle}
              tickLine={axisLineStyle}
              label={{
                value: yAxis,
                angle: -90,
                position: "insideLeft",
                ...axisLabelStyle,
              }}
            />

            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Bar
              dataKey={yAxis}
              fill={chartColor}
              name={yAxis}
              barSize={55}
              radius={[4, 4, 0, 0]}
            />

            <Line
              type="monotone"
              dataKey={configuration.secondaryYAxis || "Profit"}
              stroke={secondaryColor}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name={configuration.secondaryYAxis || "Profit"}
            />
          </ComposedChart>
        );

      // 8. RADAR CHART
      case "RADAR":
        return (
          <RadarChart
            data={data}
            outerRadius="65%"
          >
            <PolarGrid />

            <PolarAngleAxis
              dataKey={xAxis}
              tick={axisTickStyle}
            />

            <PolarRadiusAxis
              tick={axisTickStyle}
              axisLine={axisLineStyle}
            />

            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Radar
              name={yAxis}
              dataKey={yAxis}
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.5}
            />
          </RadarChart>
        );

      // 9. STACKED BAR CHART
      case "STACKED_BAR":
        return (
          <BarChart data={data} margin={commonMargin}>
            <CartesianGrid {...gridStyle} />
            {renderXAxis()}
            {renderYAxis()}
            <Tooltip contentStyle={tooltipStyle} />
            {renderLegend()}

            <Bar
              dataKey={yAxis}
              stackId="total"
              fill={chartColor}
              name={yAxis}
            />

            <Bar
              dataKey={configuration.secondaryYAxis || "Profit"}
              stackId="total"
              fill={secondaryColor}
              name={configuration.secondaryYAxis || "Profit"}
            />
          </BarChart>
        );

      default:
        return <p>Unsupported chart type: {chartType}</p>;
    }
  })();

  return (
    <div
      className="chart-renderer"
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      {title && <h3>{title}</h3>}

      <ResponsiveContainer width="100%" height="100%">
        {chartContent}
      </ResponsiveContainer>
    </div>
  );
}

export default ChartRenderer;
