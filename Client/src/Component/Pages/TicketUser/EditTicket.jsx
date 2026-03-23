import React, { useEffect, useState, useRef, useCallback } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import "./EditTicket.css";
import "react-circular-progressbar/dist/styles.css";
import {
  Button,
  Breadcrumbs,
  Link,
  Typography,
  OutlinedInput,
  Box,
} from "../../Utils/muiMaterialImports";
import "jspdf-autotable";
import {
  KeyboardArrowDownIcon,
  KeyboardArrowUpIcon,
  ArrowBackIcon,
  CloseIcon,
} from "../../Utils/muiIconsImports";
import { LOGIN_SERVICE_URL, TICKET_SERVICE_URL } from "../../../config";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import TicketSuccessModal from "../../modals/TicketSuccessModal/TicketSuccessModal";
import ErrorModal from "../../modals/ErrorModal/ErrorModal";

const EditTicket = () => {
  const navigate = useNavigate();
  const Device = localStorage.getItem("device");
  const TicketId = localStorage.getItem("ticket");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeValue, setTypeValue] = useState("");
  const [typeLabel, setTypeLabel] = useState("");
  const [typeDrop, setTypeDrop] = useState(false);

  useEffect(() => {
    const headers = {
      Authorization: `Bearer ${localStorage.getItem("cloudUserData")}`,
    };
    axios
      .get(`${TICKET_SERVICE_URL}/api/ticket/${TicketId}/view`, { headers })
      .then((res) => {
        setTitle(res.data.tickets.ticketTitle);
        setDescription(res.data.tickets.ticketDescription);
        setTypeValue(res.data.tickets.defectType);
        setTypeLabel(res.data.tickets.defectType);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

  const [error, setError] = useState("Reports");

  const TypeDropdown = (e) => {
    e.preventDefault();

    setTypeDrop((prev) => !prev);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dropdown, setDropdown] = useState([]);
  const handleModalOpenChange = (isOpen) => {
    setIsModalOpen(isOpen);
  };

  //helper model
  const [helpModal, setHelpModal] = useState(false);

  const [ModelIsOpen, setModelIsOpen] = useState(false);

  //model
  const [ticketModal, setTicketModal] = useState(false);

  const TicketCloseModal = () => {
    setTicketModal(false);
    setModelIsOpen(false);
  };

  //Error model
  const [errorModal, setErrorModal] = useState(false);
  const [errorData, setErrorData] = useState("");

  const ErrorCloseModal = () => {
    setErrorData("");
    setErrorModal(false);
    setModelIsOpen(false);
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };
  const handleEditSubmit = (event) => {
    event.preventDefault();
    const User = localStorage.getItem("cloudUserData");

    let username = jwtDecode(User).name;

    // Ensure required values are provided
    if (!title && !description && !typeValue) {
      setErrorData("Error: Fill all fields.");
      setErrorModal(true);
      setModelIsOpen(true);
      return;
    }
    const headers = {
      Authorization: `Bearer ${localStorage.getItem("cloudUserData")}`,
    };
    // Construct the report object
    const ticketData = {
      username: username, // Replace with actual username if available
      ticketTitle: title,
      ticketDescription: description,
      defectType: typeValue,
    };

    // Send request to create or update the report
    axios
      .put(`${TICKET_SERVICE_URL}/api/ticket/${TicketId}/edit`, ticketData, { headers })
      .then((res) => {
        setTicketModal(true);
        setModelIsOpen(true);
        navigate("/support");
      })
      .catch((err) => {
        setErrorData(
          err.response?.data?.message || "Error occurred while submitting."
        );
        setErrorModal(true);
        setModelIsOpen(true);
      });
  };

  const breadcrumbs = [
    <Link
      underline="hover"
      key="1"
      color="inherit"
      onClick={() => navigate("/support")}
      style={{
        fontSize: "14px",
        fontWeight: "500",
        lineHeight: "18.2px",
        letterSpacing: "-0.10000000149011612px",
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      Support
    </Link>,
    <Typography
      key="2"
      sx={{
        color: "text.primary",
        fontSize: "14px",
        fontWeight: "500",
        lineHeight: "18.2px",
        letterSpacing: "-0.10000000149011612px",
        textAlign: "left",
        cursor: "default",
      }}
    >
      Edit Ticket
    </Typography>,
  ];

  return (
    <div>
      <div className="edit_ticket_new">
        <Sidebar
          disable={false}
          modelOpen={ModelIsOpen}
          onModalOpenChange={handleModalOpenChange}
          onToggle={handleSidebarStateChange}
        />

        <div className="edit_ticket_container" id="style-2">
          <TicketSuccessModal
            isOpen={ticketModal}
            onRequestClose={TicketCloseModal}
          />

          <ErrorModal
            isOpen={errorModal}
            onRequestClose={ErrorCloseModal}
            data={errorData}
          />

          <div
            className="edit_ticket_header"
            style={{
              zIndex: `${helpModal || ModelIsOpen || isModalOpen ? "0" : "100"
                }`,
            }}
          >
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
                onClick={() => navigate("/support")}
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
                  }}
                />
              </Button>
            </div>
            <div className="edit_ticket_header_text">
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  margin: "1% 0 0.5% 2%",
                  lineHeight: "23.4px",
                  letterSpacing: "-0.5px",
                }}
              >
                Edit Ticket
              </h2>
              <Breadcrumbs
                separator="›"
                aria-label="breadcrumb"
                style={{ marginLeft: "2%" }}
              >
                {breadcrumbs}
              </Breadcrumbs>
            </div>
          </div>

          <div className="edit_ticket_charts_top">
            <div className="edit_ticket_chart_1_top">
              <div className="edit_ticket_top_container_1">
                <form
                  onSubmit={handleEditSubmit}
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div className="edit_ticket_top_content_1">
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        marginLeft: "4%",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <p
                          style={{
                            display: "flex",
                            color: "#111827CC",
                            marginLeft: "1%",
                            marginBottom: "2%",
                            fontFamily: "Inter",
                            fontSize: "14px",
                            fontWeight: "600",
                            lineHeight: "14px",
                            textAlign: "left",
                            textUnderlinePosition: "from-font",
                            textDecorationSkipInk: "none",
                          }}
                        >
                          Ticket Title
                        </p>
                        <OutlinedInput
                          style={{
                            width: "97%",
                            height: "6vh",
                            borderRadius: "8px",
                            background: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            color: "#111827",
                            fontFamily: "Inter",
                            fontSize: "16px",
                            fontWeight: 500,
                            lineHeight: "24px",
                            textAlign: "left",
                            textUnderlinePosition: "from-font",
                            textDecorationSkipInk: "none",
                          }}
                          id="input-with-icon-adornment"
                          placeholder="E.g. Title"
                          className="edit_ticket_input_size"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          sx={{
                            " .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#00000014", // Change border color on hover
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#F87315", // Change border color on hover
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#F87315", // Change border color on focus
                              boxShadow: "0 0 6px rgba(52, 51, 238, 0.15)", // Add custom box shadow on focus
                            },
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="edit_ticket_top_content_2">
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        marginLeft: "4%",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <p
                          style={{
                            display: "flex",
                            color: "#111827CC",
                            marginLeft: "1%",
                            marginBottom: "2%",
                            fontFamily: "Inter",
                            fontSize: "14px",
                            fontWeight: "600",
                            lineHeight: "14px",
                            textAlign: "left",
                            textUnderlinePosition: "from-font",
                            textDecorationSkipInk: "none",
                          }}
                        >
                          Ticket Description
                        </p>
                        <OutlinedInput
                          style={{
                            width: "97%",
                            height: "100%",
                            borderRadius: "8px",
                            background: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            color: "#111827",
                            fontFamily: "Inter",
                            fontSize: "16px",
                            fontWeight: 500,
                            lineHeight: "24px",
                            textAlign: "left",
                            textUnderlinePosition: "from-font",
                            textDecorationSkipInk: "none",
                          }}
                          id="input-with-icon-adornment"
                          placeholder="E.g. Description"
                          className="edit_ticket_input_size"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          multiline="true"
                          maxRows={4}
                          sx={{
                            " .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#00000014", // Change border color on hover
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#F87315", // Change border color on hover
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#F87315", // Change border color on focus
                              boxShadow: "0 0 6px rgba(52, 51, 238, 0.15)", // Add custom box shadow on focus
                            },
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="edit_ticket_top_content_3">
                    <div
                      style={{
                        display: "flex",
                        marginTop: "2%",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        marginLeft: "2%",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <p
                          style={{
                            display: "flex",
                            color: "#111827CC",
                            marginLeft: "1%",
                            marginBottom: "2%",
                            fontFamily: "Inter",
                            fontSize: "14px",
                            fontWeight: "600",
                            lineHeight: "14px",
                            textAlign: "left",
                            textUnderlinePosition: "from-font",
                            textDecorationSkipInk: "none",
                          }}
                        >
                          Type
                        </p>
                        <div style={{ position: "relative", width: "95%" }}>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "row",
                              border: typeDrop
                                ? "1px solid #F87315"
                                : "1px solid #E2E8F0",
                              boxShadow: typeDrop
                                ? "0px 0px 2px 4px #F8731526"
                                : "",
                              borderRadius: "8px",
                              justifyContent: "flex-end",
                              overflow: "hidden",
                              position: "relative",
                            }}
                          >
                            <div
                              className="edit_ticket_customize1_dropdown"
                              onClick={TypeDropdown}
                            >
                              <p
                                style={{
                                  display: "flex",
                                  marginLeft: "3%",
                                  color: "#111827",
                                  fontFamily: "Inter",
                                  fontSize: "16px",
                                  fontWeight: "500",
                                  lineHeight: "24px",
                                  textAlign: "left",
                                  textUnderlinePosition: "from-font",
                                  textDecorationSkipInk: "none",
                                }}
                              >
                                {typeLabel ? typeLabel : "defect"}
                              </p>
                            </div>
                            <div
                              className="edit_ticket_customize2_dropdown"
                              onClick={TypeDropdown}
                            >
                              <button
                                style={{
                                  color: "#27292C",
                                  backgroundColor: "#FFFFFF",
                                  outline: "none",
                                  border: "none",
                                }}
                              >
                                {typeDrop ? (
                                  <KeyboardArrowUpIcon />
                                ) : (
                                  <KeyboardArrowDownIcon />
                                )}
                              </button>
                            </div>
                          </div>
                          {typeDrop && (
                            <div className="edit_ticket_dropdown">
                              <p
                                className="edit_ticket_dropdown_option"
                                onClick={() => {
                                  setTypeValue("UI");
                                  setTypeLabel("UI");
                                  setTypeDrop(!typeDrop);
                                }}
                              >
                                UI
                              </p>
                              <p
                                className="edit_ticket_dropdown_option"
                                onClick={() => {
                                  setTypeValue("Performance");
                                  setTypeLabel("Performance");
                                  setTypeDrop(!typeDrop);
                                }}
                              >
                                Performance
                              </p>

                              <p
                                className="support_ticket_dropdown_option"
                                onClick={() => {
                                  setTypeValue("Others");
                                  setTypeLabel("Others");
                                  setTypeDrop(!typeDrop);
                                }}
                              >
                                Others
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="edit_ticket_top_content_7">
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                      }}
                    >
                      <Button
                        className={`${title || description || typeValue
                          ? "edit_ticket_button"
                          : "create_disbale__edit_ticket__button"
                          }`}
                        type="submit"
                        style={{
                          color: "white",
                          cursor: "pointer",
                        }}
                        disabled={!title && !description && !typeValue} // Button is disabled only when all fields are empty
                      >
                        Save Ticket
                      </Button>

                      <Button
                        className="cancel__edit_ticket__button"
                        onClick={() => navigate("/support")}
                        style={{
                          color: "black",
                          cursor: "pointer",
                          marginLeft: "5%",
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditTicket;
