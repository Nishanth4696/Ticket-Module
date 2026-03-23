import React from "react";
import "./ShiftBar.css";

const ShiftBar = ({ goodHeight, rejectedHeight, shiftNumber }) => {
  return (
    <div className="shiftbar_barContainer">
      <div
        className="shiftbar_goodBar"
        style={{ height: `${goodHeight}px` }}
        role="img"
        aria-label={`Good products for shift ${shiftNumber}: ${goodHeight}`}
      />
      <div
        className="shiftbar_rejectedBar"
        style={{ height: `${rejectedHeight}px` }}
        role="img"
        aria-label={`Rejected products for shift ${shiftNumber}: ${rejectedHeight}`}
      />
    </div>
  );
};

export default ShiftBar;
