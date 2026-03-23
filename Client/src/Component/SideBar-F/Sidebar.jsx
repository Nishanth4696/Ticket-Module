import React, { useState, useRef } from "react";
import {
  NavigateBeforeIcon,
  NavigateNextIcon,
  MoreVertIcon,
  KeyboardArrowDownIcon,
  ConfirmationNumberOutlinedIcon,
  HeadsetMicOutlinedIcon,
  LogoutIcon,
} from "../Utils/muiIconsImports";
import "./sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const NAV_ITEMS = [
  { to: "/tickets", label: "Tickets", Icon: ConfirmationNumberOutlinedIcon, adminOnly: true },
  { to: "/support", label: "Support", Icon: HeadsetMicOutlinedIcon, adminOnly: false },
];

const Sidebar = (props) => {
  const { disable, modelOpen, onToggle } = props;
  const User = localStorage.getItem("cloudUserData");
  let username;
  let role;
  if (User) {
    username = localStorage.getItem("userName") || jwtDecode(User).email;
    role = jwtDecode(User).role;
  }

  const sidebarRef = useRef(null);
  const navigate = useNavigate();

  const [listOpen, setListOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
    onToggle(!isOpen);
  };

  const handleLogout = (event) => {
    if (event) event.preventDefault();
    localStorage.removeItem("cloudUserData");
    localStorage.removeItem("userName");
    navigate("/");
  };

  const disabledStyles = disable
    ? { pointerEvents: "none", opacity: 0.9 }
    : {};

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "admin"
  );

  return (
    <div
      className="sidebar"
      ref={sidebarRef}
      style={{
        width: isOpen ? "20%" : "5%",
        zIndex: modelOpen === true ? "0" : "10",
        ...disabledStyles,
      }}
    >
      {isOpen ? (
        /* ── Expanded sidebar ── */
        <div className="max-sidebar">
          {/* Logo + collapse button */}
          <div className="sidebar-header">
            <h3 className="sidebar-logo">PixIQ</h3>
            <button
              className="open-close-button"
              onClick={toggleSidebar}
              disabled={disable}
            >
              <NavigateBeforeIcon style={{ width: "18px", color: "#5D636ECC" }} />
            </button>
          </div>

          {/* Nav links */}
          <ul className="sidebar-nav">
            {visibleItems.map(({ to, label, Icon }) => (
              <div key={to} className="sibebar-element">
                <div className={`sibebar-item ${disable ? "disabled-item" : ""}`}>
                  <li>
                    <NavLink
                      to={to}
                      className={({ isActive }) =>
                        `sidebar-link${isActive ? " active" : ""}${disable ? " disabled" : ""}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`sidebar-nav-icon${isActive ? " sidebar-nav-icon--active" : ""}`} />
                          <p className={`text${isActive ? " active-text" : ""}`}>{label}</p>
                        </>
                      )}
                    </NavLink>
                  </li>
                </div>
              </div>
            ))}
          </ul>

          {/* User profile */}
          <div className="user_profile">
            <div className="user_profile_row" onClick={() => setListOpen(!listOpen)}>
              <div className="user_avatar">
                <p style={{ fontSize: "22px" }}>
                  {username ? username.charAt(0).toUpperCase() : "U"}
                </p>
              </div>
              <p className="user_name">{username || "Unknown User"}</p>
              {listOpen
                ? <KeyboardArrowDownIcon style={{ marginLeft: "auto", fontSize: "28px" }} />
                : <MoreVertIcon style={{ marginLeft: "auto" }} />
              }
            </div>

            {listOpen && (
              <div className="user_profile_list">
                <div className="user_profile_list_element" onClick={handleLogout}>
                  <div className="user_profile_item">
                    <LogoutIcon style={{ fontSize: "18px", color: "#b3b5b8", marginRight: "10px" }} />
                    <p className="text">Logout</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── Collapsed sidebar ── */
        <div className="min-sidebar">
          {/* Expand button */}
          <div className="sidebar-header-mini">
            <button
              className="open-close-button"
              onClick={toggleSidebar}
              disabled={disable}
            >
              <NavigateNextIcon style={{ width: "18px", color: "#5D636ECC" }} />
            </button>
          </div>

          {/* Nav icons only */}
          <ul style={{ listStyle: "none", padding: 0, display: "contents" }}>
            {visibleItems.map(({ to, Icon }) => (
              <div key={to} className="sidebar_small">
                <li>
                  <NavLink
                    to={to}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                    }}
                  >
                    {({ isActive }) => (
                      <Icon className={`sidebar-nav-icon${isActive ? " sidebar-nav-icon--active" : ""}`} />
                    )}
                  </NavLink>
                </li>
              </div>
            ))}
          </ul>

          {/* Mini user avatar */}
          <div className="user_profile_sd">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              onClick={() => setListOpen(!listOpen)}
            >
              <div className="user_avatar" style={{ width: "44px", height: "44px" }}>
                <p style={{ fontSize: "22px" }}>
                  {username ? username.charAt(0).toUpperCase() : "U"}
                </p>
              </div>
            </div>

            {listOpen && (
              <div className="user_profile_list_sd">
                <div className="user_profile_list_element_sd" onClick={handleLogout}>
                  <div className="user_profile_item_sd">
                    <LogoutIcon style={{ fontSize: "20px", color: "#b3b5b8" }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
