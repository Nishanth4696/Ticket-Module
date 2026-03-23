import React, { useState } from "react";
import Modal from "react-modal";

import PropTypes from "prop-types";
import { Button } from "../../Utils/muiMaterialImports";
import { CloseIcon } from "../../Utils/muiIconsImports";
import "./DeviceModel.css";
import ReactApexChart from "react-apexcharts";

import deviceImage from "../../../assets/deviceoption/device.png";
import Health from "../../../assets/deviceoption/Health.png";
import RAM from "../../../assets/deviceoption/Ram.png";
import Temp from "../../../assets/deviceoption/Temp.png";

function DeviceModel({ isOpen, onRequestClose, status, deviceList }) {
  const [pieData, setPieData] = useState([70]);

  const PieOptions = {
    chart: {
      height: 100,
      type: "radialBar",
    },
    plotOptions: {
      radialBar: {
        dataLabels: {
          name: {
            show: false, // Hide the name text
          },
          value: {
            show: true, // Show the percentage value
            fontSize: "14px", // Adjust font size
            fontWeight: "bold", // Make it bold
            color: "#333", // Set the color of the percentage text
            offsetY: 5, // Adjust vertical positioning to center it
            formatter: (val) => `${val}%`, // Format the value as a percentage
          },
        },
      },
    },
    stroke: {
      lineCap: "round", // Apply round corners to the value bar (stroke effect)
    },
    colors: ["#04DD00"],

    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            width: 150,
          },
        },
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 100,
          },
        },
      },
    ],
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick={false}
      style={{
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.75)",
        },
        content: {
          width: "fit-content",
          height: "fit-content",
          maxWidth: "650px",
          maxHeight: "600px",
          minWidth: "550px",
          minHeight: "200px",
          margin: "5% auto",
          overflow: "hidden",
          padding: "0",
          zIndex: "100",
          borderRadius: "16px",
          backgroundColor: "rgba(255, 255, 255, 1)",
          boxShadow: "0 4px 10px 2px rgba(248, 115, 21, 0.08)",
          border: "1px solid rgba(0, 0, 0, 0.08)",
        },
      }}
    >
      <div className="device_modal_deviceCard" role="article">
        <header className="device_modal_cardHeader">
          <div className="device_modal_deviceInfo">
            <div
              style={{
                display: "flex",
                padding: "10px",
                background: "#F6F6F6",
                borderRadius: "10px",
              }}
            >
              <img
                src={deviceImage}
                alt={`deviceImage`}
                style={{
                  objectFit: "contain",
                  objectPosition: "center",
                }}
              />
            </div>
            <div className="device_modal_deviceDetails">
              <h2 className="device_modal_deviceName">
                {deviceList && deviceList.length > 0
                  ? deviceList[0].deviceId
                  : ""}
              </h2>
              <div className="device_modal_statusIndicator">
                <span
                  className="device_modal_statusDot"
                  aria-hidden="true"
                  style={{
                    backgroundColor:
                      deviceList &&
                      deviceList.length > 0 &&
                      deviceList[0].connectionState === "Connected"
                        ? "#229D00"
                        : "#919191",
                  }}
                />
                <span
                  style={{
                    color:
                      deviceList &&
                      deviceList.length > 0 &&
                      deviceList[0].connectionState === "Connected"
                        ? "#229D00"
                        : "#919191",
                  }}
                >
                  {deviceList &&
                  deviceList.length > 0 &&
                  deviceList[0].connectionState === "Connected"
                    ? "Online"
                    : "Offline"}
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              border: "2px solid #0000001F",
              color: "black",
              borderRadius: "15px",
              backgroundColor: "white",
              width: "fit-content",
            }}
          >
            <Button
              onClick={onRequestClose}
              style={{
                color: "black",
                padding: "0",
                backgroundColor: "white",
              }}
            >
              <CloseIcon />
            </Button>
          </div>
        </header>

        <section className="device_modal_healthSection">
          <div className="device_modal_healthStatus">
            <div className="device_modal_healthIndicator">
              <img
                src={Health}
                alt=""
                className="device_modal_healthIcon"
                aria-hidden="true"
              />
              <span
                style={{
                  fontFamily: "Inter",
                  fontSize: "16px",
                  fontWeight: "500",
                  lineHeight: "20.8px",
                  letterSpacing: "-0.1px",
                  textAlign: "left",
                  textUnderlinePosition: "from-font",
                  textDecorationSkipInk: "none",
                }}
              >
                Health Status
              </span>
            </div>
            <p className="device_modal_healthText">
              Your device health is{" "}
              <span className="device_modal_healthGood">Good</span>
            </p>
          </div>
          <ReactApexChart
            options={PieOptions}
            series={pieData}
            type="radialBar"
            height={100}
            width={100}
          />
        </section>

        <div className="device_modal_divider" role="separator" />

        <section className="device_modal_metricsSection">
          <div className="device_modal_metricHeader">
            <div className="device_modal_metricTitle">
              <img
                src={RAM}
                alt=""
                className="device_modal_metricIcon"
                aria-hidden="true"
              />
              <span
                style={{
                  fontFamily: "Inter",
                  fontSize: "16px",
                  fontWeight: "500",
                  lineHeight: "20.8px",
                  letterSpacing: "-0.1px",
                  textAlign: "left",
                  textUnderlinePosition: "from-font",
                  textDecorationSkipInk: "none",
                }}
              >
                Ram Usage
              </span>
            </div>
            <span className="device_modal_metricValue" aria-label="60 percent">
              60%
            </span>
          </div>

          <div
            className="device_modal_progressBar"
            role="progressbar"
            aria-valuenow="60"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="device_modal_progressFilled" />
            <div className="device_modal_progressEmpty" />
          </div>

          <div className="device_modal_progressLegend">
            <div className="device_modal_legendItem">
              <span
                className={`device_modal_legendDot device_modal_legendDotFilled`}
                aria-hidden="true"
              />
              <span
                style={{
                  color: "#5D636ECC",
                  fontFamily: "Inter",
                  fontSize: "14px",
                  fontWeight: "500",
                  lineHeight: "16.94px",
                  textAlign: "left",
                  textUnderlinePosition: "from-font",
                  textDecorationSkipInk: "none",
                }}
              >
                Used <span className="device_modal_legendValue">2.4GB</span>{" "}
                (60%)
              </span>
            </div>
            <div className="device_modal_legendItem">
              <span
                className={`device_modal_legendDot device_modal_legendDotEmpty`}
                aria-hidden="true"
              />
              <span
                style={{
                  color: "#5D636ECC",
                  fontFamily: "Inter",
                  fontSize: "14px",
                  fontWeight: "500",
                  lineHeight: "16.94px",
                  textAlign: "left",
                  textUnderlinePosition: "from-font",
                  textDecorationSkipInk: "none",
                }}
              >
                Free <span className="device_modal_legendValue">1.6GB</span>{" "}
                (40%)
              </span>
            </div>
          </div>
        </section>

        <div className="device_modal_divider" role="separator" />

        <section className="device_modal_metricsSection">
          <div className="device_modal_metricHeader">
            <div className="device_modal_metricTitle">
              <img
                src={Temp}
                alt=""
                className="device_modal_metricIcon"
                aria-hidden="true"
              />
              <span
                style={{
                  fontFamily: "Inter",
                  fontSize: "16px",
                  fontWeight: "500",
                  lineHeight: "20.8px",
                  letterSpacing: "-0.1px",
                  textAlign: "left",
                  textUnderlinePosition: "from-font",
                  textDecorationSkipInk: "none",
                }}
              >
                Current Temperature
              </span>
            </div>
            <span
              className="device_modal_metricValue"
              aria-label="44 degrees Celsius"
            >
              44°C
            </span>
          </div>
        </section>

        {status === "true" ? (
          <button className="device_modal_viewDeviceButton">
            <span>View Device</span>
            <img
              src="https://cdn.builder.io/api/v1/image/assets/TEMP/be93aa1088f0811d403518521bff265afb1a28dcd87dcab7a4c59dd32c3c26d4?placeholderIfAbsent=true&apiKey=3b03a20ba702496d9aee5603b12ed059"
              alt=""
              className="device_modal_viewDeviceIcon"
              aria-hidden="true"
            />
          </button>
        ) : (
          ""
        )}
      </div>
    </Modal>
  );
}

DeviceModel.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default DeviceModel;
