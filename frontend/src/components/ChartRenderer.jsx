
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

const sampleData = [
  { Month: "Jan", Revenue: 400 },
  { Month: "Feb", Revenue: 650 },
  { Month: "Mar", Revenue: 500 },
  { Month: "Apr", Revenue: 800 },
  { Month: "May", Revenue: 700 }
];

const pieColors = [
  "#4F46E5",
  "#16A34A",
  "#F59E0B",
  "#EF4444"
];

function ChartRenderer({ chartType, configuration = {} }) {
  const chartColor = configuration.color || "#4F46E5";
  const xAxis = configuration.xAxis || "Month";
  const yAxis = configuration.yAxis || "Revenue";
  const title = configuration.title || "";

  const data = configuration.data || sampleData;

  const chartContent = (() => {
    switch (chartType?.toUpperCase()) {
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

      case "PIE": {
  const pieChartData = data
    .map((item) => ({
      name: String(item[xAxis] ?? "Unknown"),
      value: Number(item[yAxis])
    }))
    .filter(
      (item) => Number.isFinite(item.value) && item.value > 0
    );

  if (pieChartData.length === 0) {
    return <p>No valid numeric data available for the Pie chart.</p>;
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
            key={`cell-${index}`}
            fill={pieColors[index % pieColors.length]}
          />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}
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
