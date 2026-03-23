import React from "react";
import Modal from "react-modal";
import PropTypes from "prop-types";
import "./ErrorModal.css";
import { Button } from "../../Utils/muiMaterialImports";
import Warning from "../../../assets/Bad.png";

function ErrorModal({ isOpen, onRequestClose, data }) {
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
          margin: "auto",
          overflow: "hidden",
          zIndex: "100",
          boxShadow: "0px 4px 10px 2px #F8731514",
          fontFamily: "Inter",
        },
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          margin: "1%",
        }}
      >
        <img src={Warning} alt="delete user" className="error_modal_image" />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            height: "100%",
            width: "100%",
          }}
        >
          <h2 className="error_modal_title">Error Occured!</h2>
          <p
            style={{
              fontSize: "16px",
              color: "#0000008A",
              width: "80%",
              margin: "0",
            }}
          >
            {data}
          </p>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-end",
            alignItems: "center",
            width: "100%",
          }}
        >
          <Button
            onClick={onRequestClose}
            style={{
              marginTop: "2%",
              background: "#FF004D",
              color: "white",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: "700",
              height: "50px",
              width: "5rem",
              backgroundColor: "#FF004D",
              textTransform: "capitalize",
            }}
          >
            Ok
          </Button>
        </div>
      </div>
    </Modal>
  );
}

ErrorModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default ErrorModal;
