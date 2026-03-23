import React, { useEffect, useState, useRef, useCallback } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import "./CreateTicket.css";
import "react-circular-progressbar/dist/styles.css";
import { Button } from "../../Utils/muiMaterialImports";
import "jspdf-autotable";
import { KeyboardArrowDownIcon } from "../../Utils/muiIconsImports";
import { KeyboardArrowUpIcon } from "../../Utils/muiIconsImports";
import { TICKET_SERVICE_URL } from "../../../config";
import axios from "axios";
import ReportModal from "../../modals/ReportModal/ReportModal";
import ReportDisplayModal from "../../modals/ReportDisplayModal/ReportDisplayModal";
import { Breadcrumbs } from "../../Utils/muiMaterialImports";
import { Link } from "../../Utils/muiMaterialImports";
import { Typography } from "../../Utils/muiMaterialImports";
import { ArrowBackIcon } from "../../Utils/muiIconsImports";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { OutlinedInput } from "../../Utils/muiMaterialImports";
import { Box } from "../../Utils/muiMaterialImports";
import { CloseIcon } from "../../Utils/muiIconsImports";
import TicketSuccessModal from "../../modals/TicketSuccessModal/TicketSuccessModal";
import ErrorModal from "../../modals/ErrorModal/ErrorModal";

const CreateTicket = () => {
  const navigate = useNavigate();
  const Device = localStorage.getItem("device");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeValue, setTypeValue] = useState("");
  const [typeLabel, setTypeLabel] = useState("");
  const [typeDrop, setTypeDrop] = useState(false);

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
    navigate("/support");
    setTicketModal(false);
    setModelIsOpen(false);
  };

  const TicketProceed = () => {
    navigate("/support");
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

  const [files, setFiles] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const removeFile = (fileToRemove) => {
    setAttachments(attachments.filter((file) => file !== fileToRemove));
  };

  // Handle file selection (browse)
  const handleChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    if (selectedFiles.length > 0) {
      setFiles((prev = []) => [...prev, ...selectedFiles]); // Initialize prev as an empty array if undefined

      // Store file names with extensions
      const fileNames = selectedFiles.map((file) => file.name);
      setAttachments((prev = []) => [...prev, ...fileNames]);
    }
  };

  // Handle file drop (drag and drop)
  const handleDrop = useCallback((event) => {
    event.preventDefault();
    const droppedFiles = Array.from(event.dataTransfer.files);

    if (droppedFiles.length > 0) {
      setFiles((prev = []) => [...prev, ...droppedFiles]); // Ensure prev is iterable

      // Store file names with extensions
      const fileNames = droppedFiles.map((file) => file.name);
      setAttachments((prev = []) => [...prev, ...fileNames]);
    }
  }, []);

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    const User = localStorage.getItem("cloudUserData");
    const Device = localStorage.getItem("device");
    const username = jwtDecode(User).name;

    // Ensure required values are provided
    if (!title || !description || !typeValue) {
      setErrorData("Error: Fill all fields.");
      setErrorModal(true);
      setModelIsOpen(true);
      return;
    }

    // Construct the ticket object
    const ticketData = {
      username,
      ticketTitle: title,
      ticketDescription: description,
      defectType: typeValue,
    };

    // Create FormData object to handle file uploads
    const formData = new FormData();
    formData.append("userId", jwtDecode(User).preferred_username);
    formData.append("tickets", JSON.stringify(ticketData)); // Send tickets as JSON string

    // Append all files to FormData
    files.forEach((file) => {
      formData.append("attachments", file);
    });
    const headers = {
      Authorization: `Bearer ${localStorage.getItem("cloudUserData")}`,
    };
    // Send the request with FormData
    axios
      .post(`${TICKET_SERVICE_URL}/api/ticket`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("cloudUserData")}`,
        },
      })
      .then((res) => {
        setTicketModal(true);
        setModelIsOpen(true);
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
      Create Ticket
    </Typography>,
  ];
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };
  return (
    <div>
      <div className="support_ticket_new">
        <Sidebar
          disable={false}
          modelOpen={ModelIsOpen}
          onModalOpenChange={handleModalOpenChange}
          onToggle={handleSidebarStateChange}
        />

        <div className="support_ticket_container" id="style-2">
          <TicketSuccessModal
            isOpen={ticketModal}
            onRequestClose={TicketCloseModal}
            OnProceed={TicketProceed}
          />

          <ErrorModal
            isOpen={errorModal}
            onRequestClose={ErrorCloseModal}
            data={errorData}
          />

          <div
            className="support_ticket_header"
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
            <div className="support_ticket_header_text">
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  margin: "1% 0 0.5% 2%",
                  lineHeight: "23.4px",
                  letterSpacing: "-0.5px",
                }}
              >
                Create Ticket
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

          <div className="support_ticket_charts_top">
            <div className="support_ticket_chart_1_top">
              <div className="support_ticket_top_container_1">
                <form
                  onSubmit={handleSubmit}
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div className="support_ticket_top_content_1">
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
                          className="create_job_input_size"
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

                  <div className="support_ticket_top_content_2">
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
                          className="create_job_input_size"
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

                  <div className="support_ticket_top_content_3">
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
                              className="support_ticket_customize1_dropdown"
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
                                {typeLabel ? typeLabel : "Type"}
                              </p>
                            </div>
                            <div
                              className="support_ticket_customize2_dropdown"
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
                            <div className="support_ticket_dropdown">
                              <p
                                className="support_ticket_dropdown_option"
                                onClick={() => {
                                  setTypeValue("UI");
                                  setTypeLabel("UI");
                                  setTypeDrop(!typeDrop);
                                }}
                              >
                                UI
                              </p>
                              <p
                                className="support_ticket_dropdown_option"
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

                  <div className="support_ticket_top_content_4">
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
                          Attach Evidence
                        </p>
                        <div
                          style={{
                            width: "97%",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          <div
                            className="file-uploader"
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                          >
                            <label
                              htmlFor="file-upload"
                              className="custom-label"
                            >
                              {/* <img
                          src={CSV}
                          alt="Upload Icon"
                          className="upload-icon"
                        /> */}

                              <div>
                                <p
                                  style={{
                                    fontFamily: "Inter",
                                    fontWeight: 600,
                                    fontSize: "16px",
                                    lineHeight: "20.8px",
                                    letterSpacing: "0%",
                                    textAlign: "center",
                                    color: "#111827",
                                  }}
                                >
                                  Import Image or Video
                                </p>
                                <p
                                  style={{
                                    fontFamily: "Inter",
                                    fontWeight: 400,
                                    fontSize: "14px",
                                    lineHeight: "19.6px",
                                    letterSpacing: "0%",
                                    textAlign: "center",
                                    color: "#5D636E",
                                  }}
                                >
                                  Drop file or click here to choose file
                                </p>
                              </div>
                            </label>
                            <input
                              id="file-upload"
                              type="file"
                              ref={fileInputRef}
                              multiple={false}
                              onChange={handleChange}
                              accept=".png, .jpg, .mp4"
                              style={{ display: "none" }}
                            />
                          </div>
                        </div>

                        <Box
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            width: "100%",
                            maxHeight: "120px",
                            overflow: "auto",
                            background: "#FFFFFF",
                            cursor: "text",
                            gap: "4px",
                            borderRadius: "8px",
                          }}
                        >
                          {attachments.map((file, index) => (
                            <div
                              key={index}
                              style={{
                                margin: "1%",
                                display: "flex",
                                alignItems: "center",
                                padding: "4px 8px",
                                borderRadius: "8px",
                                fontSize: "16px",
                                color: "#27292C",
                                width: "fit-content",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                background: "#F8F8F8",
                                border: "1px solid #00000014",
                                fontFamily: "Inter",
                                fontWeight: "500",
                                lineHeight: "24px",
                                textAlign: "left",
                                textUnderlinePosition: "from-font",
                                textDecorationSkipInk: "none",
                              }}
                            >
                              {file}
                              <span
                                style={{
                                  display: "flex",
                                  marginLeft: "8px",
                                  cursor: "pointer",
                                  color: "#5D636E99",
                                }}
                                onClick={() => removeFile(file)}
                              >
                                <CloseIcon />
                              </span>
                            </div>
                          ))}
                        </Box>
                      </div>
                    </div>
                  </div>

                  <div className="support_ticket_top_content_7">
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                      }}
                    >
                      <Button
                        className={`${title || description || typeValue
                          ? "support_ticket_button"
                          : "create_disbale__support_ticket__button"
                          }`}
                        type="submit"
                        style={{
                          color: "white",
                          cursor: "pointer",
                        }}
                        disabled={!title && !description && !typeValue} // Button is disabled only when all fields are empty
                      >
                        Submit Ticket
                      </Button>

                      <Button
                        className="cancel__support_ticket__button"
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

export default CreateTicket;
