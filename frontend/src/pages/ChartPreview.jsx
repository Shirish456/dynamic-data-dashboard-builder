
import { useState } from "react";
import ChartRenderer from "../components/ChartRenderer";

function ChartPreview() {
  const [chartType, setChartType] = useState("BAR");

  return (
    <div style={{ padding: "25px" }}>
      <h2>Dynamic Chart Preview</h2>

      <label>Select Chart Type: </label>

      <select
        value={chartType}
        onChange={(e) => setChartType(e.target.value)}
        style={{
          padding: "10px",
          marginLeft: "10px",
          borderRadius: "6px"
        }}
      >
        <option value="BAR">Bar Chart</option>
        <option value="LINE">Line Chart</option>
        <option value="PIE">Pie Chart</option>
      </select>

      <div
        style={{
          marginTop: "25px",
          padding: "20px",
          background: "#ffffff",
          borderRadius: "10px"
        }}
      >
        <h3>{chartType} Chart</h3>

        <ChartRenderer
          chartType={chartType}
          configuration={{ color: "#4F46E5" }}
        />
      </div>
    </div>
  );
}

export default ChartPreview;
