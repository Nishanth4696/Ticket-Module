import React, { useState } from "react";
import ProductStats from "../ProductStats/ProductStats";
import ShiftBar from "../ShiftBar/ShiftBar";
import "./ShiftReport.css";
import ReactApexChart from "react-apexcharts";

const ShiftReport = () => {
  const [pieData, setPieData] = useState([10, 8]);
  const PieOptions = {
    chart: {
      type: "donut",
    },
    labels: ["Passed", "Rejected"], // Ensure labels match series length
    colors: ["#1CCA00", "#FF004D"],
    plotOptions: {
      pie: {
        background: "#f5f5f5",
      },
    },
    legend: {
      show: false,
    },
  };

  const [lineData, setLineData] = useState([
    {
      name: "Good",
      data: [1000, 600, 1200, 400, 800, 200],
    },
    {
      name: "Rejected",
      data: [800, 1200, 400, 600, 1000, 200],
    },
  ]);

  const Lineoptions = {
    chart: {
      height: 500,
      type: "line",
      zoom: {
        enabled: false,
      },

      toolbar: {
        show: false, // Disables the entire toolbar, including the download button
      },
    },
    colors: ["#1CCA00", "#FF004D"],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
    },

    grid: {
      row: {
        colors: ["#F3F2F7", "transparent"],
        opacity: 0.5,
      },
    },
    xaxis: {
      categories: ["12AM", "4AM", "8AM", "12PM", "4PM", "8PM"],
    },
    yaxis: {
      title: {
        text: "Value", // Customize the title of the y-axis
        style: {
          color: "#333", // Color of the y-axis title
          fontSize: "14px", // Font size of the title
        },
      },
      labels: {
        style: {
          colors: "#666", // Color of y-axis labels
          fontSize: "12px", // Font size of labels
        },
        formatter: (value) => {
          // Custom formatter for y-axis labels: showing multiples of 200
          return `${Math.round(value / 200) * 200}`;
        }, // Optional formatter to customize the label (e.g., add units)
      },
      min: 0, // Set the minimum value for the y-axis
      max: 1400, // Set the maximum value for the y-axis
    },
    legend: {
      show: true,
      position: "top", // Positions legend at the top
      horizontalAlign: "right", // Aligns legend to the right
    },
  };

  const productStats = [
    {
      type: "Good Products",
      count: 1000,
      percentage: 66.66,
      color: "rgba(28, 202, 0, 1)",
    },
    {
      type: "Rejected Products",
      count: 500,
      percentage: 33.33,
      color: "rgba(253, 1, 77, 1)",
    },
  ];

  const shifts = [
    { id: 1, good: 105, rejected: 46 },
    { id: 2, good: 190, rejected: 129 },
    { id: 3, good: 124, rejected: 74 },
    { id: 4, good: 233, rejected: 190 },
    { id: 5, good: 165, rejected: 74 },
    { id: 6, good: 18, rejected: 206 },
  ];

  return (
    <main className="shift_report_mainContainer">
      <section className="shift_report_statsSection">
        <div className="shift_report_pieChartContainer">
          <ReactApexChart
            options={PieOptions}
            series={pieData}
            type="donut"
            height={350}
          />
          <div className="shift_report_statsContainer">
            {productStats.map((stat, index) => (
              <ProductStats key={index} {...stat} />
            ))}
          </div>
        </div>
        <div className="shift_report_lineChartContainer">
          <header className="shift_report_reportHeader">
            <h1 className="shift_report_title">
              Good vs. Rejected Products Over Time
            </h1>
          </header>
          <ReactApexChart
            options={Lineoptions}
            series={lineData}
            type="line"
            height={400}
          />
        </div>
      </section>

      <section className="shift_report_shiftReportSection">
        <header className="shift_report_reportHeader">
          <h1 className="shift_report_title">Shift Report</h1>
        </header>

        <div className="shift_report_legend">
          {productStats.map((stat, index) => (
            <div key={index} className="shift_report_legendItem">
              <div
                className="shift_report_legendIndicator"
                style={{ backgroundColor: stat.color }}
              />
              <span>{stat.type}</span>
            </div>
          ))}
        </div>

        <div className="shift_report_chartContainer">
          <div className="shift_report_yAxis">
            {[1200, 1000, 800, 600, 400, 200, 0].map((value) => (
              <div key={value} className="shift_report_yAxisLabel">
                {value}
              </div>
            ))}
          </div>

          <div className="shift_report_barsContainer">
            {shifts.map((shift) => (
              <ShiftBar
                key={shift.id}
                goodHeight={shift.good}
                rejectedHeight={shift.rejected}
                shiftNumber={shift.id}
              />
            ))}
          </div>
        </div>

        <div className="shift_report_xAxis">
          {shifts.map((shift) => (
            <div key={shift.id} className="shift_report_xAxisLabel">
              Shift {shift.id}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default ShiftReport;
