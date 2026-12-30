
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
  ZAxis
} from "recharts";

const sampleData = [
  { Month: "Jan", Revenue: 400, Profit: 200 },
  { Month: "Feb", Revenue: 650, Profit: 350 },
  { Month: "Mar", Revenue: 500, Profit: 250 },
  { Month: "Apr", Revenue: 800, Profit: 450 },
  { Month: "May", Revenue: 700, Profit: 400 }
];

const pieColors = [
  "#4F46E5",
  "#16A34A",
  "#F59E0B",
  "#EF4444",
  "#0EA5E9",
  "#9333EA",
  "#EC4899",
  "#14B8A6"
];

function ChartRenderer({ chartType, configuration = {} }) {
  const chartColor = configuration.color || "#4F46E5";
  const secondaryColor = configuration.secondaryColor || "#16A34A";

  const xAxis = configuration.xAxis || "Month";
  const yAxis = configuration.yAxis || "Revenue";
  const title = configuration.title || "";

  const data = Array.isArray(configuration.data)
    ? configuration.data
    : sampleData;

  const chartContent = (() => {
    switch (chartType?.toUpperCase()) {

      // 1. BAR CHART
      case "BAR":
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={yAxis} fill={chartColor} />
          </BarChart>
        );

      // 2. LINE CHART
      case "LINE":
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey={yAxis}
              stroke={chartColor}
              strokeWidth={3}
            />
          </LineChart>
        );

      // 3. PIE CHART
      case "PIE": {
        const pieChartData = data
          .map(item => ({
            name: String(item[xAxis] ?? "Unknown"),
            value: Number(item[yAxis])
          }))
          .filter(item =>
            Number.isFinite(item.value) && item.value > 0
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
              cy="50%"
              outerRadius={110}
              label
            >
              {pieChartData.map((entry, index) => (
                <Cell
                  key={`pie-${index}`}
                  fill={pieColors[index % pieColors.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );
      }

      // 4. AREA CHART
      case "AREA":
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey={yAxis}
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.3}
            />
          </AreaChart>
        );

      // 5. SCATTER CHART
      case "SCATTER": {
        const scatterData = data
          .map(item => ({
            x: Number(item[xAxis]),
            y: Number(item[yAxis])
          }))
          .filter(item =>
            Number.isFinite(item.x) &&
            Number.isFinite(item.y)
          );

        if (!scatterData.length) {
          return <p>No valid numeric X and Y values for Scatter chart.</p>;
        }

        return (
          <ScatterChart>
            <CartesianGrid />
            <XAxis
              type="number"
              dataKey="x"
              name={xAxis}
              label={{ value: xAxis, position: "insideBottom", offset: -5 }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name={yAxis}
              label={{ value: yAxis, angle: -90, position: "insideLeft" }}
            />
            <ZAxis range={[60, 60]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Legend />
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
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis
              type="category"
              dataKey={xAxis}
              width={100}
            />
            <Tooltip />
            <Legend />
            <Bar dataKey={yAxis} fill={chartColor} />
          </BarChart>
        );

// 7. COMBO CHART
case "COMBO":
  return (
    <ComposedChart
      data={data}
      margin={{
        top: 15,
        right: 25,
        left: 15,
        bottom: 10
      }}
      barCategoryGap="25%"
    >
      <CartesianGrid strokeDasharray="3 3" />

      <XAxis
        dataKey={xAxis}
        padding={{ left: 15, right: 15 }}
        tickMargin={10}
      />

      <YAxis
        width={55}
        tickMargin={8}
        domain={[0, "auto"]}
      />

      <Tooltip />
      <Legend />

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
            outerRadius="75%"
          >
            <PolarGrid />
            <PolarAngleAxis dataKey={xAxis} />
            <PolarRadiusAxis />
            <Tooltip />
            <Legend />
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
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />

            <Bar
              dataKey={yAxis}
              stackId="total"
              fill={chartColor}
            />

            <Bar
              dataKey={configuration.secondaryYAxis || "Profit"}
              stackId="total"
              fill={secondaryColor}
            />
          </BarChart>
        );

      default:
        return <p>Unsupported chart type: {chartType}</p>;
    }
  })();

  return (
    <div style={{ width: "100%" }}>
      {title && <h3>{title}</h3>}

      <ResponsiveContainer width="100%" height={300}>
        {chartContent}
      </ResponsiveContainer>
    </div>
  );
}

export default ChartRenderer;
