import React, { useEffect, useState } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import "./Ticket.css";
import _DataTablePkg from "react-data-table-component";
import {
  Button,
  InputAdornment,
  OutlinedInput,
  FormControl,
} from "../../Utils/muiMaterialImports";
import { ArrowBackIcon, SearchIcon } from "../../Utils/muiIconsImports";
import AttachmentViewerModal from "../../modals/AttachmentViewerModal/AttachmentViewerModal";
import AlertModal from "../../modals/Alert_Modal/AlertModal";

import { TicketAPI } from "../../../Services/TicketService";

import { showErrorToast } from "../../Utils/toastNotify";

const DataTable = _DataTablePkg.default ?? _DataTablePkg;


const Tickets = () => {
  const [refresh, setRefresh] = useState(false);
  const [ticketPage, setTicketPage] = useState(1);
  const [currentTicket, setCurrentTicket] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [data, setData] = useState([]);
  const [ticketData, setTicketData] = useState({});
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchTickets = async () => {
      try {
        const response = await TicketAPI.getTickets();
        if (isMounted) setData(response.data);
      } catch (err) {
        const errorMessage = err?.response?.data?.message || "Failed to fetch tickets.";
        showErrorToast(errorMessage);
      }
    };
    fetchTickets();
    return () => {
      isMounted = false;
    };
  }, [refresh]);

  const count = {
    totalCount: data.length,
    openCount: data.filter((t) => t.status === "OPEN").length,
    closedCount: data.filter((t) => t.status === "CLOSED").length,
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleModalOpenChange = (isOpen) => {
    setIsModalOpen(isOpen);
  };

  const [ModelIsOpen, setModelIsOpen] = useState(false);

  const columns = [
    {
      name: "Ticket ID",
      selector: (row) => row.ticket_id,
      sortable: true,
      width: "12%",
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
            color: "#111827",
          }}
        >
          {row.ticket_id}
        </div>
      ),
    },
    {
      name: "Project",
      selector: (row) => row.project_name,
      width: "18%",
      cell: (row) => (
        <div
          style={{
            padding: "3%",
            width: "100%",
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontFamily: "Inter",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "20px",
            color: "#111827",
          }}
        >
          {row.project_name}
        </div>
      ),
    },
    {
      name: "Company",
      selector: (row) => row.company_name,
      width: "15%",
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
            color: "#111827",
          }}
        >
          {row.company_name}
        </div>
      ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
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
            color: "#111827",
          }}
        >
          <span
            className="ticket_status_badge"
            style={{
              background: row.status === "OPEN" ? "#DCFCE6" : "#FDE2E1",
              color: row.status === "OPEN" ? "#166534" : "#991B1B",
            }}
          >
            {row.status}
          </span>
        </div>
      ),
    },
    {
      name: "Reported By",
      selector: (row) => row.created_user_email,
      width: "20%",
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
            color: "#111827",
          }}
        >
          {row.created_user_email || row.created_user_number || "—"}
        </div>
      ),
    },
    {
      name: "Date Reported",
      selector: (row) => row.created_at,
      sortable: true,
      width: "15%",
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
            color: "#111827",
          }}
        >
          {row.created_at}
        </div>
      ),
    },
    {
      name: "Actions",
      selector: (row) => row.ticket_id,
      cell: (row) => (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "30px",
            width: "60px",
            backgroundColor: "white",
            color: "#F87315",
            border: "1px solid rgba(0,0,0,0.2)",
            boxShadow: "0px 1px 2px 0px #0A0D120D",
            borderRadius: "10px",
            cursor: loadingTicket ? "not-allowed" : "pointer",
          }}
          onClick={async () => {
            setLoadingTicket(true);
            let isMounted = true;
            try {
              const response = await TicketAPI.getTicketById(row.ticket_id);
              if (isMounted) {
                setCurrentTicket(row.ticket_id);
                setTicketData(response.data);
                setTicketPage(2);
              }
            } catch (err) {
              let errorMessage = err?.response?.data?.message || "Failed to fetch ticket details.";
              showErrorToast(errorMessage);
            } finally {
              setLoadingTicket(false);
            }
            return () => {
              isMounted = false;
            };
          }}
        >
          {loadingTicket ? "Loading..." : "View"}
        </div>
      ),
    },
  ];

  useEffect(() => {
    setFilteredData(data);
  }, [data]);

  const filterData = (searchVal, statusVal) => {
    const result = data.filter((ticket) => {
      const matchesTitle = ticket.project_name
        .toLowerCase()
        .includes(searchVal.toLowerCase());
      const matchesStatus = statusVal
        ? ticket.status.toLowerCase() === statusVal.toLowerCase()
        : true;
      return matchesTitle && matchesStatus;
    });
    setFilteredData(result);
  };

  const handleSearch = (value) => {
    setSearch(value);
    filterData(value, status);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    filterData(search, value);
  };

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
    rows: {
      style: {
        minHeight: "70px",
      },
    },
  };

  const [attachmentViewerModal, setAttachmentViewerModal] = useState(false);
  const [attachmentViewerData, setAttachmentViewerData] = useState(null);

  const AttachmentViewerCloseModal = () => {
    setAttachmentViewerData(null);
    setAttachmentViewerModal(false);
    setModelIsOpen(false);
  };

  const CloseTicket = () => {
    TicketAPI.updateTicket({
      ticketId: currentTicket,
      status: "CLOSED",
    })
      .then(() => {
        setRefresh(!refresh);
        setTicketPage(1);
      })
      .catch((err) => {
        let errorMessage = err?.response?.data?.message || "Error occurred while closing ticket.";
        showErrorToast(errorMessage);
      });
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  const boxStyle = (bgColor) => ({
    backgroundColor: bgColor,
    width: "200px",
    height: "50px",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: "4%",
    color: "#fff",
    padding: "10px",
  });

  const labelStyle = {
    fontSize: "14px",
    fontWeight: "600",
  };

  const countStyle = {
    fontSize: "20px",
    fontWeight: "bold",
  };

  return (
    <div>
      <div className="ticket_new">
        <Sidebar
          disable={false}
          modelOpen={ModelIsOpen}
          onModalOpenChange={handleModalOpenChange}
          onToggle={handleSidebarStateChange}
        />

        <div className="ticket_container" id="style-2">
          <AttachmentViewerModal
            isOpen={attachmentViewerModal}
            onRequestClose={AttachmentViewerCloseModal}
            attachment={attachmentViewerData}
          />
          <div
            className="ticket_header"
            style={{
              zIndex: `${ModelIsOpen || isModalOpen ? "0" : "100"}`,
            }}
          >
            <div className="ticket_header_text">
              {ticketPage === 2 && (
                <div
                  style={{
                    display: "flex",
                    width: "3vw",
                    marginLeft: "1%",
                    background: "white",
                    border: "1px solid #00000014",
                    borderRadius: "8px",
                  }}
                >
                  <Button
                    onClick={() => setTicketPage(1)}
                    style={{
                      backgroundColor: "white",
                      color: "black",
                      cursor: "pointer",
                      padding: "5px",
                    }}
                  >
                    <ArrowBackIcon
                      style={{
                        height: "30px",
                        width: "30px",
                        marginLeft: "10%",
                        marginRight: "10%",
                      }}
                    />
                  </Button>
                </div>
              )}

              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  marginLeft: "2%",
                  lineHeight: "23.4px",
                  letterSpacing: "-0.5px",
                }}
              >
                {ticketPage === 1 ? "Tickets" : "Ticket Details"}
              </h2>
            </div>
          </div>

          {ticketPage === 1 && (
            <div className="ticket_charts_bottom">
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  gap: "2%",
                  alignItems: "center",
                  margin: "20px 2.1%",
                }}
              >
                <div style={boxStyle("#F87315")}>
                  <div style={labelStyle}>Total Tickets</div>
                  <div style={countStyle}>{count.totalCount}</div>
                </div>

                <div style={boxStyle("rgb(28, 202, 0)")}>
                  <div style={labelStyle}>Open</div>
                  <div style={countStyle}>{count.openCount}</div>
                </div>

                <div style={boxStyle("rgb(255, 0, 77)")}>
                  <div style={labelStyle}>Closed</div>
                  <div style={countStyle}>{count.closedCount}</div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  width: "50%",
                  margin: "0 0 0 1.5%",
                }}
              >
                <FormControl variant="outlined">
                  <OutlinedInput
                    style={{ width: "20vw", height: "6vh" }}
                    placeholder="Search Ticket"
                    startAdornment={
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    }
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    sx={{
                      ".MuiOutlinedInput-notchedOutline": {
                        borderColor: "#00000014",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#f87315",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#f87315",
                        boxShadow: "0 0 6px #f87315",
                      },
                    }}
                  />
                </FormControl>

                <select
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  style={{
                    marginLeft: "2.1%",
                    width: "20%",
                    height: "6vh",
                    border: "1px solid #00000014",
                    borderRadius: "5px",
                    padding: "0 10px",
                    fontSize: "14px",
                    fontFamily: "Inter",
                    fontWeight: "600",
                    backgroundColor: "#fff",
                    color: "#86898f",
                    outline: "none",
                    appearance: "none",
                    backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg width='10' height='6' viewBox='0 0 10 6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23333'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 10px center",
                    backgroundSize: "10px",
                  }}
                >
                  <option value="">All Status</option>
                  <option value="OPEN">Open</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div
                className="ticket_chart_bottom"
                style={{ zIndex: ModelIsOpen ? "0" : "10" }}
              >
                <div className="ticket_top_table">
                  <DataTable
                    columns={columns}
                    data={filteredData}
                    fixedHeader
                    customStyles={customStyles}
                    striped
                  />
                </div>
              </div>
            </div>
          )}

          {ticketPage === 2 && (
            <div className="ticket_details_top">
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  margin: "1% 2% 1% 1%",
                }}
              >
                {ticketData.status === "OPEN" && (
                  <Button
                    style={{ backgroundColor: "red", color: "white" }}
                    onClick={CloseTicket}
                  >
                    Close Ticket
                  </Button>
                )}
              </div>
              <div className="ticket_details_container">
                <div className="ticket_details_card">
                  <div className="ticket_details_header">
                    <h2
                      style={{
                        fontFamily: "Inter",
                        fontWeight: 600,
                        fontSize: "20px",
                        lineHeight: "130%",
                        color: "#111827",
                      }}
                    >
                      {ticketData.project_name}
                    </h2>
                  </div>
                  <div className="ticket_details_info">
                    <span
                      className="ticket_details_status_badge"
                      style={{
                        background:
                          ticketData.status === "OPEN" ? "#DCFCE6" : "#FDE2E1",
                        color:
                          ticketData.status === "OPEN" ? "#166534" : "#991B1B",
                      }}
                    >
                      {ticketData.status}
                    </span>
                    <span className="ticket_details_id">
                      <span className="ticket_details_id_label">
                        Ticket ID:
                      </span>{" "}
                      {ticketData.ticket_id}
                    </span>
                    <span className="ticket_details_reported_time">
                      <span className="ticket_details_id_label">
                        Reported on:&nbsp;
                      </span>
                      {ticketData.created_at}
                    </span>
                  </div>
                  <div className="ticket_details_description">
                    <h4 className="ticket_details_label">Company</h4>
                    <p className="ticket_details_value">
                      {ticketData.company_name}
                    </p>
                    <h4 className="ticket_details_label">Reported By</h4>
                    <p className="ticket_details_value">
                      {ticketData.created_user_email ||
                        ticketData.created_user_number ||
                        "—"}
                    </p>
                    <h4 className="ticket_details_label">Description</h4>
                    <p className="ticket_details_value">
                      {ticketData.issue_description}
                    </p>
                  </div>
                </div>

                <div className="ticket_details_evidence_container">
                  <h4 className="ticket_details_evidence_title">
                    {ticketData?.attachment_urls?.length > 0
                      ? `${ticketData.attachment_urls.length} Attachment(s)`
                      : "0 Attachments"}
                  </h4>
                  <div className="ticket_details_evidence_files">
                    {ticketData?.attachment_urls?.length > 0
                      ? ticketData.attachment_urls.map((url, index) => (
                        <div key={index} className="ticket_details_file_item">
                          <span className="ticket_details_file_name">
                            {url.split("/").pop().split("?")[0]}
                          </span>
                          <button
                            className="ticket_details_view_link"
                            onClick={() => {
                              setAttachmentViewerData({ name: url.split("/").pop().split("?")[0], url: url });
                              setAttachmentViewerModal(true);
                              setModelIsOpen(true);
                            }}
                          >
                            View
                          </button>
                        </div>
                      ))
                      : ""}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div >
  );
};

export default Tickets;
