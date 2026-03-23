import React from "react";
import Modal from "react-modal";
import PropTypes from "prop-types";
import "./AttachmentViewerModal.css";
import ReactPlayer from "react-player";

function AttachmentViewerModal({ isOpen, onRequestClose, attachment }) {
  // Extract the name and URL
  const { name, url } = attachment || {};

  // Determine the file type
  const isVideo = /\.(mp4|mov|avi|mkv)$/i.test(name);
  const isImage = /\.(jpg|jpeg|png|gif)$/i.test(name);

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      ariaHideApp={false}
      style={{
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.75)",
        },
        content: {
          backgroundColor: "#FFFFFF",
          borderRadius: "15px",
          width: "fit-content",
          height: "fit-content",
          maxWidth: "1500px",
          maxHeight: "900px",
          minWidth: "550px",
          minHeight: "200px",
          margin: "auto",
          overflow: "hidden",
          padding: "0",
          zIndex: "100",
        },
      }}
    >
      {isVideo ? (
        <ReactPlayer
          url={url}
          width="100%"
          height="100%"
          playing={true}
          controls={true}
        />
      ) : isImage ? (
        <img
          src={url}
          alt={name}
          style={{ width: "100%", height: "850px", objectFit: "contain" }}
        />
      ) : (
        <p style={{ textAlign: "center", padding: "20px" }}>
          Unsupported file type
        </p>
      )}
    </Modal>
  );
}

AttachmentViewerModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onRequestClose: PropTypes.func.isRequired,
};

export default AttachmentViewerModal;