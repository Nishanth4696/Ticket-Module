import React, { useState, useEffect } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import { Button } from "../Utils/muiMaterialImports";
import { useFormik } from "formik";
import * as Yup from "yup";
import { jwtDecode } from "jwt-decode";
import dhvaniLogo from "../../assets/Dhvani_logo.png";

import { AuthAPI } from "../../Services/LoginService";

import { showErrorToast, showSuccessToast } from "../Utils/toastNotify";

const Login = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      user_name: "",
      email: "",
      password: "",
      company_name: "",
      role: "",
    },
    validationSchema: Yup.object({
      user_name: isRegister
        ? Yup.string().required("Name is required")
        : Yup.string(),
      email: Yup.string().email("Invalid email").required("Email required"),
      password: Yup.string().min(8, "At least 8 characters").required(),
      company_name: isRegister
        ? Yup.string().required("Company name is required")
        : Yup.string(),
      role: isRegister
        ? Yup.string().required("Role is required")
        : Yup.string(),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        if (isRegister) {
          const payload = {
            user_name: values.user_name,
            email: values.email,
            password: values.password,
            company_name: values.company_name,
            role: values.role,
          };
          await AuthAPI.createUser(payload);
          setIsRegister(false);
          formik.resetForm();
        } else {
          await handleLogin(values);
        }
      } catch (err) {
        if (err?.response?.data?.message) {
          showErrorToast(err.response.status, err.response.data.message);
        } else if (err?.message) {
          showErrorToast("Error", err.message);
        } else {
          showErrorToast("Error", "An unexpected error occurred. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    },
  });

  const checkTokenExpiration = (token) => {
    if (!token) return true;
    try {
      const decodedToken = jwtDecode(token);
      const currentTime = Math.floor(Date.now() / 1000);
      return decodedToken.exp < currentTime;
    } catch (err) {
      // Log error for debugging
      // Optionally, you can use a logger here
      showErrorToast("Error", "Invalid token. Please login again.");
      return true;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("cloudUserData");
    if (token && !checkTokenExpiration(token)) {
      navigate("/support");
    }
  }, [navigate]);

  const handleLogin = async (values) => {
    try {
      setLoading(true);
      const loginResponse = await AuthAPI.loginUser(values.email, values.password);
      if (!loginResponse?.data?.token || !loginResponse?.data?.user?.user_name) {
        showErrorToast("Error", "Invalid login response. Please try again.");
      }
      localStorage.setItem("cloudUserData", loginResponse.data.token);
      localStorage.setItem("userName", loginResponse.data.user.user_name);
      navigate("/support");
    } catch (err) {
      if (err?.response?.data?.message) {
        showErrorToast(err.response.status, err.response.data.message);
      } else if (err?.message) {
        showErrorToast("Error", err.message);
      } else {
        showErrorToast("Error", "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login_page">
      {/* ── Left: form ── */}
      <div className="login_left">
        <div className="login_card">
          <div className="login_logo">
            <img src={dhvaniLogo} alt="Dhvani AI" />
          </div>

          <h1 className="login_heading">
            {isRegister ? "Create an account" : "Welcome back"}
          </h1>
          <p className="login_subheading">
            {isRegister
              ? "Fill in the details below to get started"
              : "Sign in to your Dhvani AI account"}
          </p>

          <form autoComplete="off" onSubmit={formik.handleSubmit}>
            <div className="login_fields">
              {isRegister && (
                <>
                  <div className="login_field_group">
                    <label className="login_label">Full Name</label>
                    <input
                      className="login_input"
                      name="user_name"
                      type="text"
                      placeholder="John Doe"
                      onChange={formik.handleChange}
                      value={formik.values.user_name}
                      disabled={loading}
                    />
                  </div>
                  <div className="login_field_group">
                    <label className="login_label">Company Name</label>
                    <input
                      className="login_input"
                      name="company_name"
                      type="text"
                      placeholder="Acme Corp"
                      onChange={formik.handleChange}
                      value={formik.values.company_name}
                      disabled={loading}
                    />
                  </div>
                  <div className="login_field_group">
                    <label className="login_label">Role</label>
                    <input
                      className="login_input"
                      name="role"
                      type="text"
                      placeholder="e.g. admin, user"
                      onChange={formik.handleChange}
                      value={formik.values.role}
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              <div className="login_field_group">
                <label className="login_label">Email address</label>
                <input
                  className="login_input"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  onChange={formik.handleChange}
                  value={formik.values.email}
                  disabled={loading}
                />
              </div>

              <div className="login_field_group">
                <label className="login_label">Password</label>
                <input
                  className="login_input"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  onChange={formik.handleChange}
                  value={formik.values.password}
                  disabled={loading}
                />
              </div>
            </div>

            <Button className="login_submit_btn" type="submit" fullWidth disabled={loading}>
              {loading ? (isRegister ? "Creating..." : "Signing In...") : (isRegister ? "Create Account" : "Sign In")}
            </Button>


          </form>

          <p className="login_toggle">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <span
              onClick={() => {
                setIsRegister(!isRegister);
                formik.resetForm();
              }}
            >
              {isRegister ? "Sign In" : "Create one"}
            </span>
          </p>
        </div>
      </div>

      {/* ── Right: branding panel ── */}
      <div className="login_right">
        <img src={dhvaniLogo} alt="Dhvani AI" className="login_right_logo" />
        <h2 className="login_right_title">Ticketing Module</h2>
        <p className="login_right_subtitle">
          Manage, track and resolve support tickets seamlessly — powered by Dhvani AI.
        </p>
      </div>
    </div>
  );
};

export default Login;
