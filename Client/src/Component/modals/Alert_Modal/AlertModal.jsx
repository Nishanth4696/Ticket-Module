import React from "react";
import Modal from "react-modal";
import PropTypes from "prop-types";
import "./AlertModal.css";
import { Button } from "../../Utils/muiMaterialImports";
import { ClearOutlinedIcon } from "../../Utils/muiIconsImports";
import Warning from "../../../assets/model_warn.png";

function AlertModal({ isOpen, onRequestClose, message }) {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick={false}
      style={{
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.75)",
        },
        content: {
          marginTop: "15%",
          backgroundColor: "#FFFFFF",
          borderRadius: "15px",
          width: "fit-content",
          height: "fit-content",
          maxWidth: "750px",
          maxHeight: "400px",
          minWidth: "550px",
          minHeight: "200px",
          margin: "5% auto",
          overflow: "hidden",
          zIndex: "100",
        },
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <img
          src={Warning}
          alt="Warning"
          style={{ width: "15%", height: "15%" }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            height: "100%",
          }}
        >
          <h2
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "#0000008A",
              width: "90%",
              marginTop: "8%",
            }}
          >
            {message}
          </h2>
        </div>
        <Button
          onClick={onRequestClose}
          style={{
            background: "rgb(245, 107, 63)",
            color: "white",
            borderRadius: "10px",
            height: "50px",
            width: "10rem",
            marginLeft: "auto",
            backgroundColor: "rgb(245, 107, 63)",
          }}
        >
          Close
        </Button>
      </div>
    </Modal>
  );
}

AlertModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default AlertModal;
