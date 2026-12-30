
import { useState } from "react";
import ChartRenderer from "../components/ChartRenderer";
import "./ChartPreview.css";
function ChartPreview() {
  const [chartType, setChartType] = useState("BAR");

  const chartTypes = [
    { value: "BAR", label: "Bar Chart" },
    { value: "LINE", label: "Line Chart" },
    { value: "PIE", label: "Pie Chart" },
    { value: "AREA", label: "Area Chart" },
    { value: "SCATTER", label: "Scatter Chart" },
    { value: "HORIZONTAL_BAR", label: "Horizontal Bar Chart" },
    { value: "COMBO", label: "Combo Chart" },
    { value: "RADAR", label: "Radar Chart" },
    { value: "STACKED_BAR", label: "Stacked Bar Chart" }
  ];

  return (
    <div className="chart-preview-page">
      <h2>Dynamic Chart Preview</h2>

      <div className="chart-preview-controls">
        <label htmlFor="chart-type">Select Chart Type:</label>

        <select
          id="chart-type"
          value={chartType}
          onChange={(e) => setChartType(e.target.value)}
        >
          {chartTypes.map((chart) => (
            <option key={chart.value} value={chart.value}>
              {chart.label}
            </option>
          ))}
        </select>
      </div>

      <div className="chart-preview-card">
        <h3>
          {chartTypes.find(
            (chart) => chart.value === chartType
          )?.label}
        </h3>

        <ChartRenderer
          chartType={chartType}
          configuration={{ color: "#4F46E5" }}
        />
      </div>
    </div>
  );
}

export default ChartPreview;
