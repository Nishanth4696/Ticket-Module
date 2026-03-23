import "./App.css";
import Login from "./Component/Login/Login";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import React, { useState, createContext, useEffect } from "react";
import { ThemeProvider } from "styled-components";
import { darkTheme, lightTheme } from "././Component/SidePannel/styles/theme";
import MainApp from "./MainApp";

// ✅ Import Sonnner Toaster
import { Toaster } from "sonner";

export const ThemeContext = createContext(null);

function App() {
  const [theme, setTheme] = useState("light");
  const themeStyle = theme === "light" ? lightTheme : darkTheme;

  const checkLoggedInStatus = () => {
    const userToken = localStorage.getItem("userData");
    return !!userToken; // Returns true if userToken exists, otherwise false
  };
  return (
    <div className="App">
      <ThemeContext.Provider value={{ setTheme, theme }}>
        <ThemeProvider theme={themeStyle}>
          {/* ✅ Add Global Toast System */}
          <Toaster
            richColors
            position="top-center"
            duration={5000}
            hideProgressBar={false}
            closeOnClick={false}
            pauseOnHover={true}
            draggable={true}
            theme={"dark"}
          />

          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Login />} />

              <Route
                path="/*"
                element={<MainApp checkLoggedInStatus={checkLoggedInStatus} />}
              />
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </ThemeContext.Provider>
    </div>
  );
}

export default App;
