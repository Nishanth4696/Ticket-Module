import React, { useEffect, useState } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import _DataTablePkg from "react-data-table-component";
import {
  Button,
  InputAdornment,
  OutlinedInput,
  FormControl,
} from "../../Utils/muiMaterialImports";
import { ArrowBackIcon, AttachFileIcon, SearchIcon } from "../../Utils/muiIconsImports";
import { jwtDecode } from "jwt-decode";
import AttachmentViewerModal from "../../modals/AttachmentViewerModal/AttachmentViewerModal";
import "./ticketuser.css";
import AlertModal from "../../modals/Alert_Modal/AlertModal";
import { TicketAPI } from "../../../Services/TicketService";

import { showErrorToast } from "../../Utils/toastNotify";

const DataTable = _DataTablePkg.default ?? _DataTablePkg;


const TicketUser = () => {
  let decodedUser = {};
  try {
    const User = localStorage.getItem("cloudUserData");
    decodedUser = jwtDecode(User);
  } catch (err) {
    decodedUser = {};
    // Optionally show error modal if needed
  }
  const [refresh, setRefresh] = useState(false);
  const [ticketPage, setTicketPage] = useState(1);
  const [filteredData, setFilteredData] = useState([]);
  const [data, setData] = useState([]);
  const [ticketData, setTicketData] = useState({});
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchTickets = async () => {
      try {
        const response = await TicketAPI.getTickets();
        const userTickets = response.data.filter(
          (ticket) => ticket.created_user_email === decodedUser.email
        );
        if (isMounted) setData(userTickets);
      } catch (err) {
        let errorMessage = err?.response?.data?.message || "Failed to fetch tickets.";
        showErrorToast(errorMessage);
      }
    };
    fetchTickets();
    return () => {
      isMounted = false;
    };
  }, [refresh]);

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
      cell: (row) => <div className="ticket_cell_text">{row.ticket_id}</div>,
    },
    {
      name: "Project",
      selector: (row) => row.project_name,
      width: "24%",
      cell: (row) => (
        <div className="ticket_cell_text">{row.project_name}</div>
      ),
    },
    {
      name: "Company",
      selector: (row) => row.company_name,
      width: "20%",
      cell: (row) => (
        <div className="ticket_cell_text">{row.company_name}</div>
      ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      width: "14%",
      cell: (row) => (
        <span
          className="ticket_status_badge"
          style={{
            background: row.status === "OPEN" ? "#DCFCE6" : "#FDE2E1",
            color: row.status === "OPEN" ? "#166534" : "#991B1B",
          }}
        >
          {row.status}
        </span>
      ),
    },
    {
      name: "Date Reported",
      selector: (row) => row.created_at,
      sortable: true,
      width: "18%",
      cell: (row) => <div className="ticket_cell_text">{row.created_at}</div>,
    },
    {
      name: "Actions",
      cell: (row) => (
        <button
          className="ticket_view_btn"
          onClick={async () => {
            setLoadingTicket(true);
            let isMounted = true;
            try {
              const response = await TicketAPI.getTicketById(row.ticket_id);
              if (isMounted) {
                setTicketData(response.data);
                setTicketPage(2);
              }
            } catch (err) {
              let errorMessage = err?.response?.data?.message || "Failed to fetch ticket details.";
              showErrorToast(errorMessage);
              // Optionally, you can also log the error for debugging
              console.error("Error fetching ticket details:", err);
            } finally {
              setLoadingTicket(false);
            }
            return () => {
              isMounted = false;
            };
          }}
          disabled={loadingTicket}
        >
          {loadingTicket ? "Loading..." : "View"}
        </button>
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
        backgroundColor: "#F3F4F9",
        borderBottomStyle: "solid",
        borderBottomWidth: "1px",
        borderBottomColor: "#E9EAEB",
      },
    },
    headCells: {
      style: {
        color: "#374151",
        fontSize: "13px",
        fontWeight: "600",
        fontFamily: "Inter",
      },
    },
    rows: {
      style: {
        minHeight: "64px",
        fontSize: "14px",
        fontFamily: "Inter",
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

  const noDataComponent = (
    <div className="ticket_empty_state">
      <p className="ticket_empty_title">No tickets found</p>
      <p className="ticket_empty_subtitle">
        You haven't submitted any support tickets yet.
      </p>
      {/* <button
        className="ticket_create_button"
        onClick={() => navigate("/create-ticket")}
      >
        + Create Ticket
      </button> */}
    </div>
  );

  return (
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

        {/* ── Header ── */}
        <div
          className="ticket_header"
          style={{ zIndex: ModelIsOpen || isModalOpen ? "0" : "100" }}
        >
          <div className="ticket_header_text">
            {ticketPage === 2 && (
              <div className="ticket_back_btn_wrapper">
                <Button
                  onClick={() => setTicketPage(1)}
                  style={{
                    backgroundColor: "white",
                    color: "black",
                    minWidth: 0,
                    padding: "6px",
                  }}
                >
                  <ArrowBackIcon style={{ height: 24, width: 24 }} />
                </Button>
              </div>
            )}

            <h2 className="ticket_header_title">
              {ticketPage === 1 ? "My Tickets" : "Ticket Details"}
            </h2>

            {/* {ticketPage === 1 && (
              <button
                className="ticket_create_button"
                onClick={() => navigate("/create-ticket")}
              >
                + Create Ticket
              </button>
            )} */}
          </div>
        </div>

        {/* ── List View ── */}
        {ticketPage === 1 && (
          <div className="ticket_charts_bottom">
            <div className="ticket_toolbar">
              <FormControl variant="outlined">
                <OutlinedInput
                  style={{ width: "22vw", height: "40px" }}
                  placeholder="Search tickets..."
                  startAdornment={
                    <InputAdornment position="start">
                      <SearchIcon style={{ color: "#9ca3af", fontSize: 20 }} />
                    </InputAdornment>
                  }
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  sx={{
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "Inter",
                    ".MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e5e7eb",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#f87315",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#f87315",
                      boxShadow: "0 0 0 3px #f8731520",
                    },
                  }}
                />
              </FormControl>

              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="ticket_status_select"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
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
                  noDataComponent={noDataComponent}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Detail View ── */}
        {ticketPage === 2 && (
          <div className="ticket_details_top">
            <div className="ticket_details_container">
              {/* Left — Ticket Info */}
              <div className="ticket_details_card">
                <div className="ticket_details_header">
                  <h2 className="ticket_details_project_name">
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
                    <span className="ticket_details_id_label">Ticket ID: </span>
                    {ticketData.ticket_id}
                  </span>
                  <span className="ticket_details_reported_time">
                    <span className="ticket_details_id_label">
                      Reported on:&nbsp;
                    </span>
                    {ticketData.created_at}
                  </span>
                </div>

                <hr className="ticket_details_divider" />

                <div className="ticket_details_description">
                  <h4 className="ticket_details_label">Company</h4>
                  <p className="ticket_details_value">
                    {ticketData.company_name}
                  </p>
                  <h4 className="ticket_details_label">Description</h4>
                  <p className="ticket_details_value">
                    {ticketData.issue_description}
                  </p>
                </div>
              </div>

              {/* Right — Attachments */}
              <div className="ticket_details_evidence_container">
                <h4 className="ticket_details_evidence_title">
                  Attachments
                  {ticketData?.attachment_urls?.length > 0 && (
                    <span className="ticket_attachment_count">
                      {ticketData.attachment_urls.length}
                    </span>
                  )}
                </h4>

                <div className="ticket_details_evidence_files">
                  {ticketData?.attachment_urls?.length > 0 ? (
                    ticketData.attachment_urls.map((url, index) => {
                      const name = url.split("/").pop();
                      return (
                        <div key={index} className="ticket_details_file_item">
                          <div className="ticket_details_file_icon_name">
                            <AttachFileIcon
                              style={{
                                fontSize: 16,
                                color: "#6b7280",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              className="ticket_details_file_name"
                              title={name}
                            >
                              {name}
                            </span>
                          </div>
                          <button
                            className="ticket_details_view_link"
                            onClick={() => {
                              setAttachmentViewerData({ url, name });
                              setAttachmentViewerModal(true);
                              setModelIsOpen(true);
                            }}
                          >
                            View
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="ticket_no_attachments">
                      <p>No attachments on this ticket.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketUser;
