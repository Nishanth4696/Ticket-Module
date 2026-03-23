import React, { useState, useEffect } from "react";
import ShiftReport from "../ShiftReport/ShiftReport";
import "./DashboardLayout.css";
import Sidebar from "../../../SideBar-F/Sidebar";
import DeviceModel from "../../../modals/DeviceModel/DeviceModel";
import DataTable from "react-data-table-component";
import ReactApexChart from "react-apexcharts";
import { RefreshIcon } from "../../Utils/muiIconsImports";
import AlertModal from "../../../modals/Alert_Modal/AlertModal";
import { jwtDecode } from "jwt-decode";
import socket from "../../Socket/socket";
import axios from "axios";
import { DATASET_URL, DEVICE_URL, PythonSocket } from "../../../../config";

export const DashboardLayout = () => {
  const userToken = localStorage.getItem("cloudUserData");
  const decodedToken = jwtDecode(userToken);

  const [ModelIsOpen, setModelIsOpen] = useState(false);

  const [deviceList, setDeviceList] = useState([]);
  const [modelList, setModelList] = useState([]);
  const [socketDeviceData, setSocketDeviceData] = useState({});
  const [mergedDeviceData, setMergedDeviceData] = useState([]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [alertModelOpen, setAlertModelOpen] = useState(false);
  const [alertModelMessage, setAlertModelMessage] = useState("");

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  useEffect(() => {
    axios
      .get(
        `${DEVICE_URL}/api/device/${decodedToken.preferred_username
          .replace(/[^a-zA-Z0-9]/g, "")
          .toLowerCase()}`
      )
      .then((res) => {
        setDeviceList(res.data);
      })
      .catch((err) => console.log(err));

    axios
      .get(`${DATASET_URL}/api/deploy`)
      .then((res) => {
        setModelList(res.data);
      })
      .catch((err) => console.log(err));
  }, []);

  useEffect(() => {
   

    axios.get(`${PythonSocket}/health`).then((response) => {
     let data = response.data;
      if (data.type === "error") {
        setAlertModelMessage(data.message);
        setAlertModelOpen(true);
        setModelIsOpen(true);
      } else {
        setSocketDeviceData((prev) => ({
          ...prev,
          [data.device_id]: data,
        }));
      }
    });
    // Clean up the event listener when the component unmounts
    
  }, []);

  // 3. Merge both sets of data
  useEffect(() => {
    const merged = deviceList.map((device) => {
      const liveData = socketDeviceData[device.deviceId] || {};
      const modelInfo = modelList.find(
        (model) => model.device_id === device.deviceId
      );

      return {
        deviceId: device.deviceId,
        connectionState: device.connectionState,
        deviceModel: modelInfo?.modelname,
        health_status: liveData.health_status,
        cpu_usage: liveData.cpu_usage,
        ram_usage: liveData.ram_usage,
        gpu_usage: liveData.gpu_usage,
        disk_usage: liveData.disk_usage,
        temperature: liveData.temperature,
        uptime: liveData.uptime,
        last_updated: liveData.last_updated,
      };
    });

    setMergedDeviceData(merged);
  }, [deviceList, modelList, socketDeviceData]);

  //radial bar chart
  const [radialBarOptions, setRadialBarOptions] = useState({
    chart: {
      type: "radialBar",
      offsetY: -20,
      sparkline: {
        enabled: true,
      },
      width: 700,
      height: 400,
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        track: {
          background: "#e7e7e7",
          strokeWidth: "100%", // Reduced to make the bar thinner
          margin: 30,
          dropShadow: {
            enabled: true,
            top: 2,
            left: 0,
            color: "#444",
            opacity: 1,
            blur: 2,
          },
        },

        dataLabels: {
          show: true,
          name: {
            show: false,
          },
          value: {
            offsetY: -2,
            color: "#FFFFFF",
            fontFamily: "Inter",
            fontSize: "80px",
            fontWeight: 700,
            lineHeight: "96.82px",
            letterSpacing: "-3px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
            boxShadow: "0px 2px 4px 0px #00000040",
          },
        },
        hollow: {
          margin: 5,
          size: "60%", // Adjust the hollow size for a more curved look
          background: "transparent",
        },
        barHeight: "20%", // Decrease the thickness of the radial bar
        rounded: true, // Make the edge more rounded (this does not exist but could be simulated with the settings above)
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        shadeIntensity: 0.4,
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 1,
        angle: 90, // Apply gradient in a vertical direction
        stops: [0, 50, 100],
        colorStops: [
          {
            offset: 0,
            color: " #04DD00",
            opacity: 1,
          },
          {
            offset: 50,
            color: "#FFD62B",
            opacity: 1,
          },
          {
            offset: 100,
            color: "#FF004D",
            opacity: 1,
          },
        ],
      },
    },

    labels: ["Average Results"],
  });

  const [radialBarSeries, setRadialBarSeries] = useState([90]);

  const AlertCloseModal = () => {
    setAlertModelOpen(false);
    setModelIsOpen(false);
  };

  //helper model
  const [helpModal, setHelpModal] = useState(false);
  const [helpData, setHelpData] = useState("Analytics");

  const helperCloseModal = () => {
    setHelpModal(false);
    setModelIsOpen(false);
  };

  //device model
  const [deviceModal, setDeviceModal] = useState(false);

  const DeviceCloseModal = () => {
    setDeviceModal(false);
    setModelIsOpen(false);
  };

  const columns = [
    {
      name: "Device",
      selector: (row) => row.deviceId,
      sortable: true,
      width: "15%",
      cell: (row) => (
        <div className="analytic_devicetable_deviceCell">
          <div className="analytic_devicetable_deviceInfo">
            <div className="analytic_devicetable_deviceNameWrapper">
              <img
                src="https://cdn.builder.io/api/v1/image/assets/TEMP/e53ed4e53773d688e64791231884f2a9e1671bb68ce344ddc4e76b33523e2a5d?placeholderIfAbsent=true&apiKey=3b03a20ba702496d9aee5603b12ed059"
                alt={`${row.deviceId} icon`}
                className="analytic_devicetable_deviceIcon"
              />
              <div
                className="analytic_devicetable_deviceName"
                // onClick={() => {
                //   setDeviceModal(true);
                //   setModelIsOpen(true);
                // }}
              >
                {row.deviceId}
              </div>
            </div>
            {/* <div className="analytic_devicetable_deviceStatus">
              <img
                src={row.statusIcon}
                alt=""
                className="analytic_devicetable_statusIcon"
              />
            </div> */}
          </div>
          <div
            className={`analytic_devicetable_statusLabel ${
              row.connectionState === "Connected"
                ? "analytic_devicetable_online"
                : "analytic_devicetable_offline"
            }`}
          >
            {row.connectionState === "Connected" ? "Online" : "Offline"}
          </div>
        </div>
      ),
    },
    {
      name: "Model",
      selector: (row) => row.deviceModel,
      sortable: true,
      width: "12%",
      cell: (row) => (
        <div
          style={{
            width: "100%",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.deviceModel || "-"}
        </div>
      ),
    },

    {
      name: "Health Status",
      selector: (row) => row.health_status,
      sortable: true,
      cell: (row) => (
        <div className="analytic_devicetable_healthCell">
          {/* <img
            src={row.icon}
            alt=""
            className="analytic_devicetable_healthIcon"
            style={{
              width: "20px",
              height: "20px",
              marginRight: "8px",
            }}
          /> */}
          <div className="analytic_devicetable_healthText">
            {row.health_status ? row.health_status : "-"}
          </div>
        </div>
      ),
    },
    {
      name: "RAM",
      selector: (row) => row.ram_usage,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.ram_usage != null ? `${row.ram_usage}%` : "-"}
        </div>
      ),
    },
    {
      name: "CPU",
      selector: (row) => row.cpu_usage,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.cpu_usage != null ? `${row.cpu_usage}%` : "-"}
        </div>
      ),
    },
    {
      name: "GPU",
      selector: (row) => row.gpu_usage,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.gpu_usage != null ? `${row.gpu_usage}%` : "-"}
        </div>
      ),
    },
    {
      name: "Disk",
      selector: (row) => row.disk_usage,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.disk_usage != null ? `${row.disk_usage}%` : "-"}
        </div>
      ),
    },
    {
      name: "Temperature",
      selector: (row) => row.temperature,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.temperature != null ? `${row.temperature}°C` : "-"}
        </div>
      ),
    },
    {
      name: "Uptime",
      selector: (row) => row.uptime,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.uptime ? row.uptime : "-"}
        </div>
      ),
    },
    {
      name: "Last Updated",
      selector: (row) => row.last_updated,
      sortable: true,
      width: "10%",
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            color: "#5D6279",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: 500,
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
          }}
        >
          {row.last_updated ? `${row.last_updated} ago` : "-"}
        </div>
      ),
    },
    {
      name: "Actions",
      cell: (row) => (
        <>
          <button
            onClick={() => {
              let data = {
                device_id: row.deviceId,
                user_id: decodedToken.preferred_username
                  .replace(/[^a-zA-Z0-9]/g, "")
                  .toLowerCase(),
              };
              socket.emit("get_health_data", data);
            }}
            style={{
              width: "80%",
              padding: "3px 6px",
              borderRadius: "6px",
              cursor: "pointer",
              background: "#FFFFFF",
              border: "1px solid #E1E3E6",
              boxShadow: "0px 1px 2px 0px #0A0D120D",
            }}
          >
            <RefreshIcon />
          </button>
        </>
      ),
    },
  ];

  const customStyles = {
    headRow: {
      style: {
        color: "#F3F4F9",
        backgroundColor: "#F3F4F9",
        borderBottomStyle: "solid",
        borderBottomWidth: "1px",
        borderBottomColor: "#E9EAEB",
      },
    },
    headCells: {
      style: {
        color: "#5D636E",
        fontFamily: "Inter",
        fontSize: "14px",
        fontWeight: "600",
        lineHeight: "18px",
        textAlign: "left",
        textUnderlinePosition: "from-font",
        textDecorationSkipInk: "none",
      },
    },
    table: {
      marginBottom: "20%",
    },
  };

  return (
    <div className="analytics_new">
      <Sidebar
        disable={false}
        modelOpen={ModelIsOpen}
        onToggle={handleSidebarStateChange}
      />
      <div className="analytics_container" id="style-2">
        <DeviceModel
          isOpen={deviceModal}
          onRequestClose={DeviceCloseModal}
          status="true"
        />

        <AlertModal
          isOpen={alertModelOpen}
          onRequestClose={AlertCloseModal}
          message={alertModelMessage}
        />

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
                marginLeft: "1rem",
                color: "#111827",
                fontFamily: "Inter",
                fontSize: "18px",
                fontWeight: 600,
                lineHeight: "23.4px",
                letterSpacing: "-0.5px",
                textAlign: "left",
                textUnderlinePosition: "from-font",
                textDecorationSkipInk: "none",
              }}
            >
              Analytics
            </p>
          </div>
        </div>

        <main className="analytics_dashboard">
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <h3
              style={{
                fontFamily: "Inter",
                fontSize: "20px",
                fontWeight: 600,
                lineHeight: "26px",
                letterSpacing: "-0.5px",
                textAlign: "left",
                textUnderlinePosition: "from-font",
                textDecorationSkipInk: "none",
                color: "#111827",
              }}
            >
              Overview
            </h3>
          </div>
          <div className="analytics_topRow">
            {/* <section
              className="analytics_healthbar_card"
              aria-label="Health Status Information"
            >
              <div className="analytics_healthbar_cardContainer">
                <div className="analytics_healthbar_contentWrapper">
                  <h2 className="analytics_healthbar_statusText">
                    Health Status
                  </h2>
                  <img
                    loading="lazy"
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/0e35edb6d6084c79eeed7124eea6b0fb868348137ddffc3112cd56bd48f884aa?placeholderIfAbsent=true&apiKey=3b03a20ba702496d9aee5603b12ed059"
                    className="analytics_healthbar_statusIcon"
                    alt="Health status indicator icon"
                  />
                </div>

                <section
                  className="analytics_healthbar_healthCard"
                  aria-labelledby="health-status-title"
                >
                  <div className="analytics_healthbar_cardWrapper">
                    <div className="analytics_healthbar_content">
                      <div className="analytics_slider_container">
                        <ReactApexChart
                          options={radialBarOptions}
                          series={radialBarSeries}
                          type="radialBar"
                          width={500}
                          height={450}
                        />
                      </div>
                      <p className="analytics_healthbar_statusText">
                        <span className="analytics_healthbar_statusLabel">
                          Health Status is&nbsp;
                        </span>
                        <span className="analytics_healthbar_statusValue">
                          Good
                        </span>
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </section> */}
            <div className="analytic_devicetable_tableWrapper">
              <div className="analytic_devicetable_tableHeader">
                <div className="analytic_devicetable_title">Devices</div>
                {/* <button className="analytic_devicetable_viewAll">
                  View All
                </button> */}
              </div>
              <div
                className="analytic_devicetable_table"
                role="table"
                aria-label="Device Status Table"
              >
                <DataTable
                  columns={columns}
                  data={mergedDeviceData}
                  fixedHeader
                  customStyles={customStyles}
                  highlightOnHover
                />
              </div>
            </div>
          </div>
          {/* <div className="analytics_bottomRow">
            <ShiftReport />
          </div> */}
        </main>
      </div>
    </div>
  );
};
