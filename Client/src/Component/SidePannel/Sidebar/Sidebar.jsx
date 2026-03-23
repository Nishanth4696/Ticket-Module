import React, { useState } from "react";
import "./sidebar.css";
import {
  SDivider,
  SLink,
  SLinkContainer,
  SLinkIcon,
  SLinkLabel,
  SLinkNotification,
  SLogo,
  SSidebar,
  SSidebarButton,
} from "./styles";

import { logoSVG } from "../../../assets";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Popover from "react-bootstrap/Popover";
import { AiOutlineLeft } from "react-icons/ai";
import {
  EditTwoToneIcon,
  AssignmentTurnedInTwoToneIcon,
  ManageHistoryIcon,
  SettingsIcon,
  LogoutIcon,
  AnalyticsIcon,
  TuneIcon,
  DataThresholdingIcon,
  PersonAddAltRoundedIcon,
  LiveTvTwoToneIcon,
  CollectionsIcon,
} from "../Utils/muiIconsImports";
import Avatar from "react-avatar";
import { useLocation, useNavigate } from "react-router-dom";
import { TEACH_URL } from "../../../config";
import axios from "axios";

const Sidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { pathname } = useLocation();

  const navigate = useNavigate();

  const popover = (
    <Popover id="popover-basic" style={{ width: "260px" }}>
      <Popover.Header>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Avatar name="Dhvani" size="50" round={true} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <h4 style={{ marginLeft: "15px" }}>Dhvani</h4>
            <p style={{ marginLeft: "15px" }}>view profile</p>
          </div>
        </div>
      </Popover.Header>
      <Popover.Body>
        <div className="popover-container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-evenly",
              fontSize: "18px",
            }}
          >
            <EditTwoToneIcon />
            &nbsp;&nbsp;&nbsp;&nbsp;
            <span>Edit my details</span>
          </div>
        </div>
      </Popover.Body>

      <Popover.Body>
        <div className="popover-container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-evenly",
              fontSize: "18px",
            }}
          >
            <AssignmentTurnedInTwoToneIcon />
            &nbsp;&nbsp;&nbsp;&nbsp;
            <span>My tasks</span>
          </div>
        </div>
      </Popover.Body>

      <Popover.Body>
        <div className="popover-container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-evenly",
              fontSize: "18px",
            }}
          >
            <LogoutIcon />
            &nbsp;&nbsp;&nbsp;&nbsp;
            <span>Logout</span>
          </div>
        </div>
      </Popover.Body>
    </Popover>
  );

  const handleCreateContainer = (event) => {
    event.preventDefault();

    axios
      .post(`http://172.17.0.1:8080/`)
      .then((response) => {
        if (response.status === 200) {
          console.log("Successfully created container");
        } else {
          console.log("Failed to create container");
        }
      })
      .catch((error) => {
        console.log("Error:", error);
      });
  };

  return (
    <SSidebar isOpen={sidebarOpen}>
      <>
        <SSidebarButton
          isOpen={sidebarOpen}
          onClick={() => setSidebarOpen((p) => !p)}
        >
          <AiOutlineLeft />
        </SSidebarButton>
      </>
      <SLogo>
        <img src={logoSVG} alt="logo" />
      </SLogo>
      {/* <SSearch
        onClick={searchClickHandler}
        style={!sidebarOpen ? { width: `fit-content` } : {}}
      >
        <SSearchIcon>
          <AiOutlineSearch />
        </SSearchIcon>
        <input
          ref={searchRef}
          placeholder="Search"
          style={!sidebarOpen ? { width: 0, padding: 0 } : {}}
        />
      </SSearch> */}
      <SDivider />
      {linksArray.map(({ icon, label, notification, to }) => (
        <SLinkContainer key={label} isActive={pathname === to}>
          <SLink
            to={to}
            style={
              !sidebarOpen
                ? { width: `fit-content`, textDecoration: "none !important" }
                : { textDecoration: "none !important" }
            }
          >
            <SLinkIcon>{icon}</SLinkIcon>
            {sidebarOpen && (
              <>
                {label === "Annotation" ? (
                  <SLinkLabel
                    style={{
                      color: "white",
                      textDecoration: "none !important",
                      "&:hover": { textDecoration: "none !important" },
                    }}
                    onClick={handleCreateContainer} // Add onClick event handler
                  >
                    {label}
                  </SLinkLabel>
                ) : (
                  <SLinkLabel
                    style={{
                      color: "white",
                      textDecoration: "none !important",
                      "&:hover": { textDecoration: "none !important" },
                    }}
                  >
                    {label}
                  </SLinkLabel>
                )}

                {!!notification && (
                  <SLinkNotification>{notification}</SLinkNotification>
                )}
              </>
            )}
          </SLink>
        </SLinkContainer>
      ))}

      <OverlayTrigger
        trigger="click"
        placement="top"
        overlay={popover}
        rootClose
      >
        <div
          style={{
            position: "fixed",
            bottom: 0,
            // left: "17px",
            alignItems: "center",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <SLink
            style={
              !sidebarOpen
                ? {
                    width: `fit-content`,
                    alignSelf: "flex-end",
                    alignItems: "flex-end",
                  }
                : {}
            }
          >
            <SLinkIcon>
              <Avatar name="Dhvani" size="40" round={true} />
            </SLinkIcon>
            {sidebarOpen && (
              <>
                <SLinkLabel style={{ color: "white" }}>Dhvani</SLinkLabel>
              </>
            )}
          </SLink>
        </div>
      </OverlayTrigger>

      {/* <SDivider />
      {secondaryLinksArray.map(({ icon, label }) => (
        <SLinkContainer key={label}>
          <SLink to="/" style={!sidebarOpen ? { width: `fit-content` } : {}}>
            <SLinkIcon>{icon}</SLinkIcon>
            {sidebarOpen && <SLinkLabel>{label}</SLinkLabel>}
          </SLink>
        </SLinkContainer>
      ))} */}
      {/* <STheme>
        {sidebarOpen && <SThemeLabel>Dark Mode</SThemeLabel>}
        <SThemeToggler
          isActive={theme === "dark"}
          onClick={() => setTheme((p) => (p === "light" ? "dark" : "light"))}
        >
          <SToggleThumb style={theme === "dark" ? { right: "1px" } : {}} />
        </SThemeToggler>
      </STheme> */}
    </SSidebar>
  );
};

const linksArray = [
  {
    label: "Analytics",
    icon: (
      <AnalyticsIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/analytics",
    style: { color: "white" },
  },
  {
    label: "Inspect",
    icon: (
      <LiveTvTwoToneIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/live",
    style: { color: "white" },
  },
  {
    label: "DataCapture",
    icon: (
      <CollectionsIcon
        style={{ fontSize: 30, marginLeft: "3px", color: "white" }}
      />
    ),
    to: "/datacollection",
    style: { color: "white" },
  },
  {
    label: "Teaching",
    icon: (
      <TuneIcon style={{ fontSize: 30, marginLeft: "4px", color: "white" }} />
    ),
    to: "/mastersetup",
  },
  {
    label: "Annotation",
    icon: (
      <CollectionsIcon
        style={{ fontSize: 30, marginLeft: "3px", color: "white" }}
      />
    ),

    style: { color: "white" },
  },
  {
    label: "Settings",
    icon: (
      <SettingsIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/settings",
  },
  {
    label: "Report",
    icon: (
      <DataThresholdingIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/newreport",
  },
  {
    label: "Activity Log",
    icon: (
      <ManageHistoryIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/activitylog",
  },
  {
    label: "ManageUser",
    icon: (
      <PersonAddAltRoundedIcon
        style={{ fontSize: 30, marginLeft: "4px", color: "white" }}
      />
    ),
    to: "/admin",
  },
  // {
  //   label: "Profile",
  //   icon: <Avatar style={{ fontSize: 30 }}>R</Avatar>,
  //   to: "/",
  // },
];

export default Sidebar;
