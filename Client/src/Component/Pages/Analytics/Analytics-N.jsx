import React, { useEffect, useState } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import "./Analytics-N.css";
import "react-circular-progressbar/dist/styles.css";
import DataTable from "react-data-table-component";
import ReactApexChart from "react-apexcharts";
import "./analytics.css";
import GaugeChart from "react-gauge-chart";

const Analytics = () => {
  const [month, setMonth] = useState("Jan");
  const [data, setData] = useState([]);

  const [stain, setStain] = useState(0);
  const [good, setGood] = useState(10);
  const [bad, setBad] = useState(8);
  const [overall, setOverall] = useState(0);

  const [pieData, setPieData] = useState([10, 8]);
  const [barData, setBarData] = useState([
    {
      name: "Category 1", // Label for the first dataset
      data: [30, 40, 50], // Values corresponding to ["shift 1", "shift 2", "shift 3"]
    },
    {
      name: "Category 2", // Label for the second dataset
      data: [20, 35, 45], // Values corresponding to ["shift 1", "shift 2", "shift 3"]
    },
  ]);
  const [lineData, setLineData] = useState([
    {
      name: "Good Products",
      data: [1, 2, 3, 0, 0, 0],
    },
    {
      name: "Rejected Products",
      data: [0, 0, 2, 4, 6, 0],
    },
  ]);

  //helper model
  const [helpModal, setHelpModal] = useState(false);
  const [helpData, setHelpData] = useState("Analytics");
  const [ModelIsOpen, setModelIsOpen] = useState(false);

  const helperCloseModal = () => {
    setHelpModal(false);
    setModelIsOpen(false);
  };

  const handleChange = (event) => {
    setMonth(event.target.value);
  };

  const PieOptions = {
    chart: {
      type: "donut",
    },
    labels: [
      ` <span style="font-weight: bold;">${good}</span> Good Products`,
      ` <span style="font-weight: bold;">${bad}</span> Rejected Products`,
    ],
    colors: ["#7AA558", "#b54e4e"],
    plotOptions: {
      pie: {
        dataLabels: {
          enabled: "true",
          formatter: function (val, opts) {
            return val + 2;
          },
        },
      },
    },
    legend: {
      position: "bottom",
    },

    responsive: [
      {
        breakpoint: 300,
        options: {
          chart: {
            width: 300,
          },
        },
      },
    ],
  };

  const Baroptions = {
    chart: {
      type: "bar",
      height: 350,
    },
    colors: ["#7AA558", "#b54e4e"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        endingShape: "rounded",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: ["shift 1", "shift 2", "shift 3"],
    },
    yaxis: {
      title: {
        text: "Count",
      },
    },
    fill: {
      opacity: 1,
    },
  };

  const Lineoptions = {
    chart: {
      height: 330,
      type: "line",
      zoom: {
        enabled: false,
      },
    },
    colors: ["#7AA558", "#b54e4e"],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
    },

    grid: {
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.5,
      },
    },
    xaxis: {
      categories: [
        "0-3",
        "3-6",
        "6-9",
        "9-12",
        "12-15",
        "15-18",
        "18-21",
        "21-24",
      ],
    },
  };

  const columns = [
    {
      name: "S.no",
      selector: (row) => row.serial,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            fontSize: "15px",
          }}
        >
          {row.serial}
        </div>
      ),
    },

    {
      name: "DateTime",
      selector: (row) => row.date_time,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            textAlign: "left",
            width: "100%",
            padding: "8px",
            fontSize: "15px",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {new Date(row.date_time).toLocaleString()}
        </div>
      ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            padding: "8px",
            fontSize: "15px",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {row.status}
        </div>
      ),
    },
    {
      name: "Machine_id",
      selector: (row) => row.machine_id,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            padding: "8px",
            fontSize: "15px",
            marginLeft: "-48%",
            width: "12rem",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {row.machine_id}
        </div>
      ),
    },
    {
      name: "Material_id",
      selector: (row) => row.material_id,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            padding: "8px",
            fontSize: "15px",
            marginLeft: "-48%",
            width: "12rem",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {row.material_id}
        </div>
      ),
    },
    {
      name: "Defect Type",
      selector: (row) => row.defect_type,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            padding: "8px",
            fontSize: "15px",
            marginLeft: "-48%",
            width: "12rem",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {row.defect_type}
        </div>
      ),
    },
  ];

  const customStyles = {
    headRow: {
      style: {
        color: "black",
        backgroundColor: "#f2f2f2",
        borderBottomStyle: "solid",
        borderBottomWidth: "1px",
        borderBottomColor: "#707070",
      },
    },
    headCells: {
      style: {
        color: "#2c2e31",
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
    table: {
      // Add the marginBottom style here
      marginBottom: "20%",
    },
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  const chartStyle = {
    width: 500,
    height: 500,
  };

  return (
    <div>
      <div className="analytics_new">
        <Sidebar
          disable={false}
          modelOpen={ModelIsOpen}
          onToggle={handleSidebarStateChange}
        />

        <div className="analytics-container" id="style-2">
          <div
            className="analytics_header"
            style={{
              zIndex: `${helpModal || ModelIsOpen ? "0" : "100"}`,
            }}
          >
            <div
              className="analytics_header_text"
              style={{ width: isSidebarOpen ? "80vw" : "91vw" }}
            >
              <p
                style={{
                  display: "flex",
                  fontWeight: "bold",
                  marginTop: "10px",
                  marginBottom: "10px",
                }}
              >
                Analytics
              </p>
            </div>

            <hr></hr>
          </div>

          <div className="analytics_charts_top">
            <div className="analytics_chart_top_section">
              <div className="analytics_charts_top_left">
                <p
                  style={{
                    display: "flex",
                    margin: "20px",
                    fontSize: "22px",
                    color: "#27292C",
                    fontWeight: "bold",
                    marginBottom: "3%",
                  }}
                >
                  Health Status
                </p>
                <p
                  style={{
                    textAlign: "center",
                    width: "90%",
                    color: "green",
                    fontSize: "22px",
                    fontWeight: "bold",
                    marginRight: "3%",
                  }}
                >
                  Good
                </p>
                <GaugeChart
                  className="guage"
                  id="gauge-chart1"
                  nrOfLevels={3}
                  percent={0.85}
                  textColor="#000000"
                  needleColor="#000000"
                  colors={["#FF0000", "#FFFF00", "#00FF00"]}
                  formatTextValue={(value) => `${Math.round(value)}%`}
                  style={chartStyle}
                />
              </div>
              <div className="analytics_charts_top_right">
                <p
                  style={{
                    display: "flex",
                    margin: "20px",
                    fontSize: "22px",
                    color: "#27292C",
                    fontWeight: "bold",
                  }}
                >
                  Yesterday Report
                </p>

                <ReactApexChart
                  options={Lineoptions}
                  series={lineData}
                  type="line"
                  height={300}
                />
              </div>
            </div>
          </div>

          <div className="analytics_charts_middle">
            <div className="analytics_chart_1_middle">
              <div>
                <p
                  style={{
                    display: "flex",
                    margin: "20px",
                    fontSize: "22px",
                    color: "#27292C",
                    fontWeight: "bold",
                  }}
                >
                  Yesterday
                </p>

                <ReactApexChart
                  options={PieOptions}
                  series={pieData}
                  type="donut"
                  height={300}
                  width={500}
                  className="piechart"
                />
              </div>
            </div>
            <div className="analytics_chart_2_middle">
              <div>
                <p
                  style={{
                    display: "flex",
                    margin: "20px",
                    fontSize: "22px",
                    color: "#27292C",
                    fontWeight: "bold",
                  }}
                >
                  Report
                </p>
                <ReactApexChart
                  options={Baroptions}
                  series={barData}
                  type="bar"
                  height={300}
                />
              </div>
            </div>
          </div>

          {/* <div className="analytics_charts_bottom">
            <div className="analytics_chart_bottom">
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  margin: "2%",
                }}
              >
                <p
                  style={{
                    display: "flex",
                    fontSize: "22px",
                    color: "#27292C",
                    fontWeight: "bold",
                  }}
                >
                  Report Table
                </p>
              </div>

              <div className="analytics_bottom_table">
                <DataTable
                  columns={columns}
                  data={data}
                  fixedHeader
                  customStyles={customStyles}
                  highlightOnHover
                  striped
                />
              </div>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
