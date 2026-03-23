import "./App.css";
import { Route, Routes, useNavigate } from "react-router-dom";
import Sidebarf from "./Component/SideBar-F/Sidebar";
import React, { useState, useEffect } from "react";
import UserRole from "./Component/Pages/UserRole/UserRole";
import { jwtDecode } from "jwt-decode";
import Tickets from "./Component/Pages/Tickets/ticket";
import TicketUser from "./Component/Pages/TicketUser/ticketuser";
import CreateTicket from "./Component/Pages/TicketUser/CreateTicket";

function MainApp({ checkLoggedInStatus }) {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkTokenExpiration = (token) => {
    try {
      const decodedToken = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);
      return decodedToken.exp + 86400 < currentTime;
    } catch (error) {
      console.error("Invalid token:", error);
      return true;
    }
  };

  useEffect(() => {
    const userToken = localStorage.getItem("cloudUserData");
    if (!userToken) {
      navigate("/");
    }
    if (userToken) {
      const isExpired = checkTokenExpiration(userToken);
      if (isExpired) {
        navigate("/");
      } else {
        setIsLoggedIn(true);
      }
    } else {
      navigate("/");
    }
  }, [navigate]);

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/sidebarf" element={<Sidebarf />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/support" element={<TicketUser />} />
        <Route path="/create-ticket" element={<CreateTicket />} />
        <Route path="/userrole" element={<UserRole />} />
      </Routes>
    </div>
  );
}

export default MainApp;
