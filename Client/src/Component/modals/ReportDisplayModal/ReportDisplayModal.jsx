import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import PropTypes from "prop-types";
import "./ReportDisplayModal.css";
import { Button } from "../../Utils/muiMaterialImports";
import { SaveAltIcon } from "../../Utils/muiIconsImports";
import search from "../../../assets/inspect_search.png";
import DataTable from "react-data-table-component";
import moment from "moment";
import axios from "axios";
import "jspdf-autotable";
import * as XLSX from "xlsx";

function ReportDisplayModal({ isOpen, onRequestClose, OnProceed, reportId }) {
  const Device = localStorage.getItem("device");
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");



  const columns = [
    {
      name: "Inspected By",
      selector: (row) => row.inspectBy,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
            color: "#111827",
          }}
        >
          {row.inspectBy}
        </div>
      ),
    },
    {
      name: "Inspected Time",
      selector: (row) => row.inspectTime,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
            color: "#111827",
          }}
        >
          {moment(row.inspectTime).format("DD/MM/YYYY hh:mm A")}
        </div>
      ),
    },
    {
      name: "Shift",
      selector: (row) => row.shift,
      sortable: true,
      cell: (row) => (
        <div
          style={{
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
            color: "#111827",
          }}
        >
          {row.shift}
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
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            textAlign: "left",
            textUnderlinePosition: "from-font",
            textDecorationSkipInk: "none",
            color: "#111827",
          }}
        >
          {row.status}
        </div>
      ),
    },
  ];

  const customStyles = {
    headRow: {
      style: {
        color: "black",
        backgroundColor: "#F3F4F9",
        borderBottomStyle: "solid",
        borderBottomWidth: "1px",
        borderBottomColor: "#E9EAEB",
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
      marginBottom: "20%",
    },
  };

  const handleDownloadExcel = () => {
    // Prepare the data array for Excel format
    const excelData = [["InspectBy", "InspectTime", "Shift", "Status"]];

    // Add data rows
    data.forEach((item) => {
      const formattedDateTime = new Date(item.inspectTime)
        .toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        .replace(",", "")
        .replace(/:\d{2}\s/, " ");

      excelData.push([
        item.inspectBy,
        formattedDateTime,
        item.shift,
        item.status,
      ]);
    });

    // Create a new workbook and add the data
    const ws = XLSX.utils.aoa_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    // Generate a downloadable Excel file
    XLSX.writeFile(wb, "Report.xlsx");
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick={false}
      style={{
        overlay: {
          backgroundColor: "#000000B2",
        },
        content: {
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          boxShadow: "0px 4px 10px 2px #F8731514",
          width: "fit-content",
          height: "fit-content",
          maxWidth: "1050px",
          maxHeight: "700px",
          minWidth: "850px",
          minHeight: "350px",
          margin: " 5% auto",
          overflow: "hidden",
          zIndex: "100",
        },
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-start",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              width: "100%",
              height: "100%",
            }}
          >
            <h2
              style={{
                color: "#1C1C1C",
                fontSize: "24px",
                margin: "0%",
              }}
            >
              Report
            </h2>
            <p style={{ color: "#5D636E", fontSize: "18px", margin: "0%" }}>
              {startDate} to {endDate}
            </p>
          </div>
          <div className="report_display_modal_buttons_container">
            <Button
              onClick={handleDownloadExcel}
              style={{
                marginTop: "2%",
                background: "rgb(245, 107, 63)",
                color: "white",
                borderRadius: "10px",
                height: "50px",
                width: "10rem",
                backgroundColor: "rgb(245, 107, 63)",
              }}
            >
              <SaveAltIcon
                style={{
                  height: "25px",
                  width: "25px",
                  marginRight: "2%",
                }}
              />
              Download
            </Button>
            <Button
              onClick={() => onRequestClose()}
              style={{
                marginTop: "2%",
                marginRight: "2%",
                background: "white",
                border: "1px solid #0000001F",
                color: "black",
                borderRadius: "10px",
                height: "50px",
                width: "8rem",
                backgroundColor: "white",
              }}
            >
              Close
            </Button>
          </div>
        </div>

        <hr style={{ color: "#f0efed", width: "99%" }}></hr>

        {data.length > 0 ? (
          <div
            className="report_display_table"
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-evenly",
              alignItems: "center",
              width: "100%",
              maxHeight: "500px",
              overflow: "auto",
              margin: "2%",
            }}
          >
            <DataTable
              columns={columns}
              data={data}
              fixedHeader
              customStyles={{
                ...customStyles,
                table: {
                  style: {
                    zIndex: 100,
                  },
                },
                headRow: {
                  style: {
                    position: "sticky",
                    top: 0,
                    backgroundColor: "#f8f9fa", // Ensures header visibility
                    zIndex: 2,
                  },
                },
              }}
              striped
            />
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              marginTop: "2%",
            }}
          >
            <div className="reports_bottom_image">
              <div style={{ display: "contents", width: "100%" }}>
                <img
                  src={search}
                  alt="no data"
                  style={{
                    width: `6%`,
                    height: `15%`,
                  }}
                />
                <p
                  style={{
                    textAlign: "left",
                    marginLeft: "2%",
                    fontSize: "22px",
                  }}
                >
                  No Data Found
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

ReportDisplayModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default ReportDisplayModal;
