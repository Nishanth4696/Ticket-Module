import React, { useState, useEffect } from "react";
import Sidebar from "../../SideBar-F/Sidebar";
import "./UserRole.css";
import DataTable from "react-data-table-component";
import { InputAdornment, OutlinedInput, FormControl } from "../../Utils/muiMaterialImports";
import { SearchIcon } from "../../Utils/muiIconsImports";
import moment from "moment";
import person from "../../../assets/userrole/person.png";
import axios from "axios";
import { LOGIN_SERVICE_URL } from "../../../config";

export default function UserRole() {
  const [searchUser, setSearchUser] = useState("");
  const [userData, setUserData] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    axios
      .get(`${LOGIN_SERVICE_URL}/api/users`)
      .then((res) => {
        const allUsers = res.data;
        const filtered = searchUser
          ? allUsers.filter(
            (u) =>
              (u.user_name || "").toLowerCase().includes(searchUser.toLowerCase()) ||
              (u.email || "").toLowerCase().includes(searchUser.toLowerCase())
          )
          : allUsers;
        setUserData(filtered);
        setUserCount(filtered.length);
      })
      .catch((err) => console.log(err));
  }, [searchUser]);

  const UserColumns = [
    {
      name: "Name",
      selector: (row) => row.user_name,
      sortable: true,
      width: "35%",
      cell: (row) => (
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px" }}>
          <div
            style={{
              height: "40px",
              width: "40px",
              borderRadius: "50%",
              backgroundColor: "#C63AE91A",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "18px",
              fontWeight: "bold",
              textTransform: "uppercase",
              flexShrink: 0,
            }}
          >
            {row.user_name ? row.user_name.charAt(0) : ""}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Inter", fontSize: "16px", fontWeight: "500" }}>
              {row.user_name}
            </span>
            <span style={{ color: "#5D6279", fontFamily: "Inter", fontSize: "14px", fontWeight: "400" }}>
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      name: "Role",
      selector: (row) => row.role,
      sortable: true,
      width: "25%",
      cell: (row) => (
        <div style={{ color: "#5D6279", fontFamily: "Inter", fontSize: "16px" }}>
          {row.role}
        </div>
      ),
    },
    {
      name: "Company",
      selector: (row) => row.company_name,
      sortable: true,
      width: "25%",
      cell: (row) => (
        <div style={{ color: "#5D6279", fontFamily: "Inter", fontSize: "16px" }}>
          {row.company_name}
        </div>
      ),
    },
    {
      name: "Date Added",
      selector: (row) => row.created_at,
      sortable: true,
      cell: (row) => (
        <div style={{ color: "#5D6279", fontFamily: "Inter", fontSize: "16px" }}>
          {moment(row.created_at).format("DD/MM/YYYY")}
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
      style: { color: "#2c2e31", fontSize: "16px", fontWeight: "bold" },
    },
    cells: {
      style: { padding: "1%", fontFamily: "Inter" },
    },
  };

  return (
    <div className="user_role_section">
      <Sidebar disable={false} onToggle={setIsSidebarOpen} />
      <div className="user_role_container">
        <div className="user_role_header" style={{ zIndex: 100 }}>
          <div className="user_role_header_text">
            <h2
              style={{
                margin: "1% 0 0.5% 2%",
                fontFamily: "Inter",
                fontSize: "18px",
                fontWeight: "600",
                lineHeight: "23.4px",
                letterSpacing: "-0.5px",
              }}
            >
              Users ({userCount})
            </h2>
          </div>
        </div>

        <div className="user_role_top_section">
          <div className="user_charts_bottom">
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                margin: "1% 2% 1% 1%",
              }}
            >
              <FormControl variant="outlined">
                <OutlinedInput
                  style={{
                    width: "20vw",
                    height: "6vh",
                    borderRadius: "8px",
                    fontFamily: "Inter",
                    fontSize: "16px",
                  }}
                  placeholder="Search User"
                  startAdornment={
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  }
                  onChange={(e) => setSearchUser(e.target.value)}
                  sx={{
                    ".MuiOutlinedInput-notchedOutline": { borderColor: "#00000014" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#f87315" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#f87315",
                      boxShadow: "0 0 6px #f87315",
                    },
                  }}
                />
              </FormControl>
            </div>

            <div className="user_chart_bottom">
              {userData.length > 0 ? (
                <div className="user_top_table">
                  <DataTable
                    columns={UserColumns}
                    data={userData}
                    fixedHeader
                    customStyles={customStyles}
                    highlightOnHover
                    striped
                  />
                </div>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
                  className="user_bottom_container"
                >
                  <div className="user_bottom_image">
                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      <img src={person} alt="no data" />
                      <p
                        style={{
                          fontFamily: "Inter",
                          fontSize: "18px",
                          fontWeight: "600",
                          letterSpacing: "-0.5px",
                          textAlign: "center",
                        }}
                      >
                        No Users Found
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
