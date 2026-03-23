import React from "react";
import Modal from "react-modal";
import PropTypes from "prop-types";
import "./TicketSuccessModal.css";
import { Button } from "../../Utils/muiMaterialImports";
import ReportGenerated from "../../../assets/report.png";

function TicketSuccessModal({ isOpen, onRequestClose, OnProceed }) {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick={false}
      style={{
        overlay: {
          backgroundColor: "#000000B2",
        },
        content: {
          border: "1px solid #E5E9EC",
          backgroundColor: "#FFFFFF",
          borderRadius: "16px",
          width: "fit-content",
          height: "fit-content",
          maxWidth: "750px",
          maxHeight: "400px",
          minWidth: "450px",
          minHeight: "250px",
          margin: "5% auto",
          overflow: "hidden",
          zIndex: "100",
          boxShadow: "0px 4px 10px 2px #F8731514",
        },
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          margin: "5%",
        }}
      >
        <img
          src={ReportGenerated}
          alt="camera images"
          className="ReportModal_image"
        />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <h2
            style={{
              color: "#1C1C1C",
              fontSize: "24px",
              marginTop: "10%",
            }}
          >
            Ticket Created Successfully!
          </h2>
        </div>
        <div className="ReportModal_buttons_container">
          <Button
            onClick={OnProceed}
            style={{
              marginTop: "2%",
              background: "rgb(245, 107, 63)",
              color: "white",
              borderRadius: "10px",
              height: "50px",
              width: "13rem",
              backgroundColor: "rgb(245, 107, 63)",
            }}
          >
            View Ticket
          </Button>
          <Button
            onClick={onRequestClose}
            style={{
              marginTop: "2%",
              marginRight: "2%",
              background: "white",
              border: "1px solid #0000001F",
              color: "black",
              borderRadius: "10px",
              height: "50px",
              width: "8rem",
              backgroundColor: "white",
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}

TicketSuccessModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default TicketSuccessModal;
