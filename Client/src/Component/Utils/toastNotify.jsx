// utils/toastUtils.js
import { toast } from "sonner";
import ReportGenerated from "../../assets/report.png";
import Warning from "../../assets/model_warn.png";

// Shared container
const container = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
  maxWidth: "450px",
};

// Text container
const textBox = {
  display: "flex",
  flexDirection: "column",
  textAlign: "left",
  alignItems: "flex-start",
};

/* -------------------------------------------------------
   Custom Success Toast UI
------------------------------------------------------- */
const CustomSuccessToast = ({ title, details }) => (
  <div style={container}>
    <div style={{ marginRight: 12 }}>
        <img
        src={ReportGenerated}
        alt="success icon"
        style={{ width: 40, height: 40 }}
      />
    </div>

    <div style={textBox}>
      <h4
        style={{
          margin: 0,
          color: "#FFFFFF",
          fontSize: 16,
          fontWeight: 600,
          fontFamily: "Inter",
        }}
      >
        {title}
      </h4>

      <p style={{ margin: 0, color: "#FFFFFF", fontSize: 14 }}>{details}</p>
    </div>
  </div>
);

/* -------------------------------------------------------
   Custom Error Toast UI
------------------------------------------------------- */
const CustomErrorToast = ({ title, details }) => (
  <div style={container}>
    <div style={{ marginRight: 12 }}>
        <img
        src={Warning}
        alt="warning icon"
        style={{ width: 40, height: 40 }}
      />
    </div>

    <div style={textBox}>
      <h4
        style={{
          margin: 0,
          color: "#FFFFFF",
          fontSize: 16,
          fontWeight: 600,
          fontFamily: "Inter",
        }}
      >
        {title}
      </h4>

      <p
        style={{
          margin: 0,
          color: "#FFFFFF",
          fontSize: 14,
          fontFamily: "Inter",
          fontWeight: 600,
        }}
      >
        {details}
      </p>
    </div>
  </div>
);

/* -------------------------------------------------------
   Exported Helper Functions
------------------------------------------------------- */
export const showSuccessToast = (title, details) => {
  toast.success(<CustomSuccessToast title={title} details={details} />, {
    icon: null, // ❌ removes default Sonnner icon
  });
};

export const showErrorToast = (title, details) => {
  toast.error(<CustomErrorToast title={title} details={details} />, {
    icon: null, // ❌ removes default Sonnner icon
  });
};
