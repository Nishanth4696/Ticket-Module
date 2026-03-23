import React, { useState, useEffect } from "react";
import "./Admin.css";
import Sidebar from "../../SideBar-F/Sidebar";
import { Toggle } from "rsuite";
import "react-sliding-pane/dist/react-sliding-pane.css";
import Warning from "../../../assets/model_warn.png";
import {
  BookmarkIcon,
  SearchIcon,
  DriveFileRenameOutlineOutlinedIcon,
  DeleteOutlineOutlinedIcon,
  LockResetIcon,
  AddCircleOutlineIcon,
  RemoveRedEyeIcon,
  DeleteIcon,
  ClearOutlinedIcon,
} from "../../Utils/muiIconsImports";
import { Button } from "../../Utils/muiMaterialImports";
import axios from "axios";
import { LOGIN_SERVICE_URL } from "../../../config";
import Modal from "react-modal";

import AlertModal from "../../modals/Alert_Modal/AlertModal";
import { jwtDecode } from "jwt-decode";

export default function AdminN() {
  const Token = localStorage.getItem("cloudUserData");

  let currentUser;

  if (Token) {
    currentUser = jwtDecode(Token).name;
  }
  const [refresh, setRefresh] = useState(false);

  const [uname, setUname] = useState("");
  const [password, setPassword] = useState("");
  const [mailid, setMailid] = useState("");
  const [empid, setEmpid] = useState("");
  const [role, setRole] = useState("");

  //services
  const [live, setLive] = useState(false);
  const [master, setMaster] = useState(false);
  const [report, setReport] = useState(false);
  const [activityLog, setActivityLog] = useState(false);
  const [settings, setSettings] = useState(false);
  const [email, SetEmail] = useState(false);

  //reset

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [viewUserModal, setViewUserModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResult, setSearchResult] = useState([
    {
      username: "user1",
      email: "user1@gmail.com",
      role: "employee",
    },
    {
      username: "user2",
      email: "user2@gmail.com",
      role: "employee",
    },
  ]);

  const [edit, setEdit] = useState(false);
  const [addUser, setAddUser] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);
  const [viewuser, setViewuser] = useState({});
  const [viewuser1, setViewuser1] = useState({});

  //model
  const [alertModal, setAlertModal] = useState(false);
  const [alertData, setAlertData] = useState("");
  const [ModelIsOpen, setModelIsOpen] = useState(false);

  const AlertCloseModal = () => {
    setAlertModal(false);
    setModelIsOpen(false);
  };

  useEffect(() => {
    axios
      .get(`${LOGIN_SERVICE_URL}/user/alluser/${currentUser}`)
      .then((res) => setSearchResult(res.data))
      .catch((err) => console.log(err));
  }, [search, refresh]);

  const handleSubmit = (e) => {
    e.preventDefault();

    let body = {
      username: uname,
      password: password,
      email: mailid,
      empid: empid,
      role: role,
      services: {
        live: live,
        master: master,
        report: report,
        activityLog: activityLog,
        settings: settings,
        emailsent: email,
      },
    };
    axios
      .post(`${LOGIN_SERVICE_URL}/auth/adduser`, body, {
        headers: {
          "Content-Type": "application/json",
          authorization: Token,
        },
      })
      .then((res) => {
        console.log("created successfully");
        setAddUser(false);
        setRefresh(!refresh);
      })
      .catch((err) => console.log(err));
  };

  const handleEdit = (e) => {
    e.preventDefault();

    let body = {
      username: uname,
      password,
      email: mailid,
      empid,
      role,
      services: {
        live: live,
        master: master,
        report: report,
        activityLog: activityLog,
        settings: settings,
        emailsent: email,
      },
    };
    axios
      .put(`${LOGIN_SERVICE_URL}/auth/edituser/${uname}`, body, {
        headers: {
          "Content-Type": "application/json",
          authorization: Token,
        },
      })
      .then((res) => {
        console.log("created successfully");
        setEdit(false);
        setRefresh(!refresh);
      })
      .catch((err) => console.log(err));
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const body = {
      username: search,
    };

    axios
      .post(`${LOGIN_SERVICE_URL}/user/searchuser`, body)
      .then((res) => setSearchResult(res.data))
      .catch((err) => console.log(err));
  };

  const handleDelete = (e) => {
    e.preventDefault();

    axios
      .delete(`${LOGIN_SERVICE_URL}/user/${uname}`)
      .then((res) => {
        console.log("user deleted");
        setRefresh(!refresh);
        setMailid("");
        setDeleteModal(false);
        setModelIsOpen(false);
      })
      .catch((err) => console.log(err));
  };

  const handleReset = (e) => {
    e.preventDefault();

    const body = {
      username: uname,
      newPassword: newPassword,
      confirmPassword,
    };

    if (newPassword === confirmPassword) {
      axios
        .post(`${LOGIN_SERVICE_URL}/user/reset-password`, body)
        .then((res) => {
          setAlertData("Password Changed Successfully");
          setAlertModal(true);
          setPassword("");
          setMailid("");
          setResetPassword(false);
          setModelIsOpen(false);
          setRefresh(!refresh);
        })
        .catch((err) => console.log(err));
    } else {
      console.log("passsword and confrim password doesnot match");
    }
  };

  const UserModal = () => {
    setViewUserModal(false);
    setModelIsOpen(false);
  };

  const DeleteModal = () => {
    setDeleteModal(false);
    setModelIsOpen(false);
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSidebarStateChange = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  return (
    <div className="admin_section">
      <Sidebar
        disable={false}
        modelOpen={ModelIsOpen}
        onToggle={handleSidebarStateChange}
      />
      <div className="admin_container" id="style-2">
        <Modal
          isOpen={viewUserModal}
          onRequestClose={UserModal}
          ariaHideApp={false}
          style={{
            overlay: {
              backgroundColor: "rgba(0, 0, 0, 0.75)",
            },
            content: {
              backgroundColor: "#FFFFFF",
              borderRadius: "15px",
              width: "fit-content",
              height: "fit-content",
              minWidth: "650px",
              minHeight: "350px",
              margin: "auto",
              overflow: "hidden",
              zIndex: "100 !important",
            },
          }}
        >
          {viewuser && (
            <div className="view_userlist_card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  marginTop: "1%",
                }}
              >
                <div style={{ marginLeft: "31px" }}>
                  <h4
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "18px",
                      fontWeight: "bold",
                    }}
                  >
                    {viewuser.username}
                  </h4>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "14px",
                    }}
                  >
                    {viewuser.email}
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    backgroundColor: "#E9683F",
                    marginRight: "3%",
                    marginTop: "3%",
                  }}
                >
                  <h2 style={{ color: "white" }}>
                    {viewuser?.username?.charAt(0)?.toUpperCase()}
                  </h2>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: "5%",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ marginLeft: "5%" }}>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "14px",
                    }}
                  >
                    Role
                  </p>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "16px",
                      fontWeight: "bolder",
                    }}
                  >
                    {viewuser.role}
                  </p>
                </div>
                <div style={{ marginLeft: "1%" }}>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "14px",
                    }}
                  >
                    Emp ID
                  </p>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "16px",
                      fontWeight: "bolder",
                    }}
                  >
                    {viewuser.empid}
                  </p>
                </div>
                <div style={{ marginRight: "5%" }}>
                  <p
                    style={{
                      textAlign: "right",
                      color: "#27292c",
                      fontSize: "14px",
                    }}
                  >
                    project
                  </p>
                  <p
                    style={{
                      textAlign: "left",
                      color: "#27292c",
                      fontSize: "16px",
                      fontWeight: "bolder",
                    }}
                  >
                    Seiger
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "inline-block",
                  width: "95%",
                  height: "1px",
                  backgroundColor: "lightgrey",
                  marginLeft: "3%",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  marginTop: "2%",

                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <p
                  style={{
                    textAlign: "left",
                    color: "#27292c",
                    fontSize: "16px",
                    fontWeight: "bolder",
                    marginLeft: "5%",
                  }}
                >
                  Services
                </p>
                <div
                  style={{
                    display: "flex",
                    marginTop: "2%",
                    marginLeft: "4%",
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  {viewuser &&
                    viewuser.services &&
                    Object.keys(viewuser.services).map(
                      (service, index) =>
                        viewuser.services[service] && (
                          <div
                            key={index}
                            style={{
                              marginLeft: "2%",
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "center",
                              width: "10%",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                width: "10px",
                                height: "10px",
                                backgroundColor: "black",
                                borderRadius: "50%",
                                marginRight: "1%",
                              }}
                            ></div>
                            <p
                              style={{
                                textAlign: "center",

                                color: "#27292c",
                                fontSize: "14px",
                              }}
                            >
                              {service}
                            </p>
                          </div>
                        ),
                    )}
                </div>
              </div>

              <div
                style={{
                  display: "inline-block",
                  width: "95%",
                  height: "1px",
                  backgroundColor: "lightgrey",
                  marginLeft: "3%",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "3%",
                }}
              >
                <Button
                  className="userlist_button"
                  onClick={() => {
                    setEdit(true);
                    setAddUser(false);
                    setResetPassword(false);
                    setViewUserModal(false);
                    setModelIsOpen(false);
                  }}
                >
                  <DriveFileRenameOutlineOutlinedIcon
                    style={{
                      fontSize: "17px",
                      marginBottom: "7%",
                      marginLeft: "4%",
                    }}
                  />
                  Edit
                </Button>

                <Button
                  className="userlist_button"
                  onClick={() => {
                    setDeleteModal(true);
                    setModelIsOpen(true);
                    setViewUserModal(false);
                  }}
                >
                  <DeleteOutlineOutlinedIcon
                    style={{ fontSize: "17px", marginBottom: "7%" }}
                  />
                  Delete
                </Button>

                <Button
                  className="userlist_button"
                  onClick={() => {
                    setEdit(false);
                    setAddUser(false);
                    setViewUserModal(false);
                    setResetPassword(true);
                    setModelIsOpen(false);
                  }}
                >
                  <LockResetIcon
                    style={{ fontSize: "17px", marginBottom: "3%" }}
                  />
                  Reset Password
                </Button>
              </div>
            </div>
          )}
        </Modal>

        <Modal
          isOpen={deleteModal}
          onRequestClose={DeleteModal}
          ariaHideApp={false}
          style={{
            overlay: {
              backgroundColor: "rgba(0, 0, 0, 0.75)",
            },
            content: {
              backgroundColor: "#FFFFFF",
              borderRadius: "15px",
              width: "fit-content",
              height: "fit-content",
              minWidth: "550px",
              minHeight: "250px",
              margin: "auto",
              overflow: "hidden",
              zIndex: "100",
            },
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-evenly",
              alignItems: "baseline",
            }}
          >
            <div>
              <img src={Warning} alt="Warning" />
            </div>
            <div style={{ width: "100%", margin: "3%" }}>
              <h3
                style={{
                  marginTop: "1%",
                }}
              >
                Delete ?
              </h3>
              <p
                style={{
                  marginBottom: "10%",
                }}
              >
                Confirm your action
              </p>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  marginTop: "1%",
                  marginLeft: "1%",
                }}
              >
                <Button
                  className="model_cancel_button"
                  type="submit"
                  style={{
                    backgroundColor: "#E8E8E8",
                    color: "black",
                    margin: "2%",
                  }}
                  onClick={DeleteModal}
                >
                  No
                </Button>
                <Button
                  className="model_save_button"
                  type="submit"
                  style={{
                    backgroundColor: "rgb(245, 107, 63)",
                    color: "white",
                    margin: "2%",
                  }}
                  onClick={handleDelete}
                >
                  Yes
                </Button>
              </div>
            </div>
          </div>
        </Modal>

        <AlertModal
          isOpen={alertModal}
          onRequestClose={AlertCloseModal}
          data={alertData}
        />
        <div
          className="admin_header"
          style={{
            zIndex: `${deleteModal || viewUserModal || alertModal ? "0" : "100"
              }`,
          }}
        >
          <p
            style={{
              marginTop: "15px",
              display: "flex",
              fontWeight: "bold",
            }}
          >
            Manage User
          </p>

          <hr></hr>
        </div>
        <div
          className={
            edit === true || addUser === true || resetPassword === true
              ? "edit-active"
              : ""
          }
        >
          <div className="admin_top_section">
            <div className="admin_top_container">
              <div className="admin_top_container_1">
                <h3>Manage User</h3>
                <form onSubmit={handleSearch} style={{ marginLeft: "auto" }}>
                  <div
                    className="search-input"
                    style={{
                      borderRadius: "10px",
                      marginTop: "1%",
                      marginRight: "2%",
                      display: "flex",
                      flexDirection: "row",
                    }}
                  >
                    <input
                      style={{
                        border: "none",
                        outline: "none",
                        fontSize: "15px",
                      }}
                      onChange={(e) => setSearch(e.target.value)}
                      type="text"
                      placeholder="Search User"
                    />
                    <button style={{ background: "none" }} type="submit">
                      <SearchIcon />
                    </button>
                  </div>
                </form>
              </div>
              <div className="admin_top_container_2">
                {searchResult.length > 0
                  ? [...searchResult].map((result) => (
                    <div className="userlist-card">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginRight: "5%",
                        }}
                      >
                        <div style={{ marginTop: "5%", marginLeft: "20px" }}>
                          <h4 style={{ textAlign: "left", color: "#27292c" }}>
                            {result.username}
                          </h4>
                          <p>{result.email}</p>
                        </div>
                        <div
                          style={{
                            width: "56px",
                            height: "56px",
                            borderRadius: "50%",
                            backgroundColor: "#E9683F",
                            marginTop: "7%",
                            display: "flex",
                            alignContent: "center",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <h2 style={{ color: "white" }}>
                            {result?.username?.charAt(0)?.toUpperCase()}
                          </h2>
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          marginTop: "35px",
                          justifyContent: "space-around",
                        }}
                      >
                        <div style={{ marginLeft: "20px" }}>
                          <p style={{ textAlign: "left" }}>Role</p>
                          <p>{result.role}</p>
                        </div>
                        <div
                          style={{
                            textAlign: "right",
                            marginLeft: "45%",
                            alignContent: "flex-end",
                          }}
                        >
                          <p>
                            project<br></br>
                            Dhvani
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "inline-block",
                          width: "88%",
                          height: "1px",
                          backgroundColor: "lightgrey",
                        }}
                      ></div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-around",
                        }}
                      >
                        <Button
                          className="admin_view_button"
                          onClick={() => {
                            setViewUserModal(true);
                            setModelIsOpen(true);

                            setViewuser(result);
                            setUname(result.username);
                            setMailid(result.email);
                            setEmpid(result.empid);
                            setRole(result.role);
                          }}
                        >
                          <RemoveRedEyeIcon
                            style={{
                              fontSize: "20px",
                              marginRight: "3px",
                            }}
                          />
                          View
                        </Button>
                        <Button
                          className="admin_delete_button"
                          onClick={() => {
                            setDeleteModal(true);
                            setModelIsOpen(true);
                            setMailid(result.email);
                            setUname(result.username);
                          }}
                        >
                          <DeleteIcon
                            style={{
                              fontSize: "20px",
                              marginRight: "3px",
                            }}
                          />
                          Delete
                        </Button>
                        <Button
                          className="admin_reset_button"
                          onClick={() => {
                            setEdit(false);
                            setAddUser(false);
                            setResetPassword(true);
                            setViewUserModal(false);
                            setMailid(result.email);
                            setUname(result.username);
                          }}
                        >
                          <LockResetIcon
                            style={{
                              fontSize: "20px",
                              marginRight: "3px",
                            }}
                          />
                          Reset Password
                        </Button>
                      </div>
                    </div>
                  ))
                  : ""}
              </div>
            </div>
          </div>
        </div>

        {edit === true && (
          <div className="edit-add">
            <div style={{ marginLeft: "20%" }}>
              <h3 style={{ textAlign: "left", marginTop: "24px" }}>
                Edit user
              </h3>
              <div
                style={{
                  display: "inline-block",
                  width: "100%",
                  height: "1px",
                  marginLeft: "-3%",
                  backgroundColor: "lightgrey",
                }}
              ></div>

              <form onSubmit={handleEdit}>
                <div className="edit_input">
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Username</p>
                    <input
                      type="text"
                      value={uname}
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Username"
                      disabled={true}
                    />
                  </div>
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Mail ID</p>
                    <input
                      type="text"
                      value={mailid}
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Mail ID"
                      onChange={(e) => setMailid(e.target.value)}
                    />
                  </div>

                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Emp ID</p>
                    <input
                      type="text"
                      value={empid}
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Emp ID"
                      onChange={(e) => setEmpid(e.target.value)}
                    />
                  </div>

                  <div
                    style={{ margin: "20px 20px 20px 20px", textAlign: "left" }}
                  >
                    <p>Role</p>
                    <input
                      type="text"
                      value={role}
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Role"
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>

                <p
                  style={{
                    textAlign: "left",
                    marginTop: "1%",
                    marginLeft: "2%",
                    marginBottom: "1%",
                  }}
                >
                  Services
                </p>
                <div className="permission_single">
                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Live</p>
                    <Toggle
                      size="lg"
                      defaultChecked={live === true ? true : false}
                      checked={live}
                      onChange={() => setLive(!live)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>

                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Master & Setup</p>
                    <Toggle
                      size="lg"
                      checked={master}
                      onChange={() => setMaster(!master)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>

                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Report</p>
                    <Toggle
                      size="lg"
                      checked={report}
                      onChange={() => setReport(!report)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "inline-block",
                    width: "100%",
                    height: "1px",
                    marginLeft: "-3%",
                    backgroundColor: "lightgrey",
                  }}
                ></div>

                <div
                  className="footer"
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", marginLeft: "auto" }}>
                    <Button
                      onClick={() => setEdit(false)}
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "#F56B3FA1",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "#F56B3FA1",
                      }}
                    >
                      <ClearOutlinedIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "rgb(122,165,88)",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "rgb(122,165,88)",
                      }}
                    >
                      <BookmarkIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Save
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {addUser === true && (
          <div className="adduser-add">
            <div style={{ marginLeft: "20%" }}>
              <h3 style={{ textAlign: "left", marginTop: "24px" }}>Add user</h3>
              <div
                style={{
                  display: "inline-block",
                  width: "100%",
                  height: "1px",
                  marginLeft: "-3%",
                  backgroundColor: "lightgrey",
                }}
              ></div>
              <form onSubmit={handleSubmit}>
                <div className="adduser_input">
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Username</p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Username"
                      onChange={(e) => setUname(e.target.value)}
                    />
                  </div>
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Mail ID</p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Mail ID"
                      onChange={(e) => setMailid(e.target.value)}
                    />
                  </div>
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Password</p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter password"
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p>Emp ID</p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Emp ID"
                      onChange={(e) => setEmpid(e.target.value)}
                    />
                  </div>
                  <div
                    style={{ margin: "0 20px 20px 20px", textAlign: "left" }}
                  >
                    <p>Role</p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter Role"
                      onChange={(e) => setRole(e.target.value)}
                    />
                  </div>
                </div>

                <p
                  style={{
                    textAlign: "left",
                    marginTop: "1%",
                    marginLeft: "2%",
                    marginBottom: "1%",
                  }}
                >
                  Services
                </p>
                <div className="permission_single">
                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Live</p>
                    <Toggle
                      size="lg"
                      checked={live}
                      onChange={() => setLive(!live)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>

                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Master & Setup</p>
                    <Toggle
                      size="lg"
                      checked={master}
                      onChange={() => setMaster(!master)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>

                  <div className="permissions">
                    <p style={{ marginLeft: "5%" }}>Report</p>
                    <Toggle
                      size="lg"
                      checked={report}
                      onChange={() => setReport(!report)}
                      style={{ marginRight: "5%" }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "inline-block",
                    width: "100%",
                    height: "1px",
                    marginLeft: "-3%",
                    backgroundColor: "lightgrey",
                  }}
                ></div>

                <div
                  className="footer"
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", marginLeft: "auto" }}>
                    <Button
                      onClick={() => setAddUser(false)}
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "#F56B3FA1",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "#F56B3FA1",
                      }}
                    >
                      <ClearOutlinedIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "rgb(122,165,88)",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "rgb(122,165,88)",
                      }}
                    >
                      <BookmarkIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Save
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {resetPassword === true && (
          <div className="reset-add">
            <div style={{ marginLeft: "20%" }}>
              <h3
                style={{
                  textAlign: "left",
                  marginTop: "24px",
                }}
              >
                Reset Password
              </h3>
              <div
                style={{
                  display: "inline-block",
                  width: "100%",
                  height: "1px",
                  marginLeft: "-3%",
                  backgroundColor: "lightgrey",
                }}
              ></div>
              <form onSubmit={handleReset}>
                <div className="reset_input">
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p style={{ marginLeft: "4%", marginBottom: "1%" }}>
                      New Password
                    </p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Enter new password"
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div style={{ margin: "20px", textAlign: "left" }}>
                    <p style={{ marginLeft: "4%", marginBottom: "1%" }}>
                      Confirm Password
                    </p>
                    <input
                      type="text"
                      style={{
                        width: "270px",
                        height: "60px",
                        border: "1px solid white",
                        backgroundColor: "white",
                        borderRadius: "8px",
                      }}
                      placeholder="Reenter password"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "inline-block",
                    width: "100%",
                    height: "1px",
                    marginLeft: "-3%",
                    backgroundColor: "lightgrey",
                  }}
                ></div>

                <div
                  className="footer"
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", marginLeft: "auto" }}>
                    <Button
                      onClick={() => setResetPassword(false)}
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "#F56B3FA1",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "#F56B3FA1",
                      }}
                    >
                      <ClearOutlinedIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      style={{
                        marginLeft: "auto",
                        marginRight: "3%",
                        background: "rgb(122,165,88)",
                        color: "white",
                        borderRadius: "10px",
                        height: "50px",
                        width: "15rem",
                        backgroundColor: "rgb(122,165,88)",
                      }}
                    >
                      <BookmarkIcon
                        style={{
                          height: "35px",
                          width: "35px",
                          marginRight: "2%",
                        }}
                      />
                      Save
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      {!edit && !addUser && !resetPassword ? (
        <div className="footer" style={{ display: "flex" }}>
          <Button
            style={{
              marginLeft: "auto",
              marginRight: "3%",
              marginTop: "15px",
              background: "rgb(122,165,88)",
              color: "white",
              borderRadius: "10px",
              height: "50px",
              width: "15rem",
              backgroundColor: "rgb(122,165,88)",
            }}
            onClick={() => setAddUser(true)}
          >
            <AddCircleOutlineIcon />
            &nbsp; Add User
          </Button>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}
