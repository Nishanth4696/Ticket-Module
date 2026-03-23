import io from "socket.io-client";
import { PythonSocket } from "../../../config";

const options = {
  rejectUnauthorized: false, // Ignore SSL verification
};
const socket = io(`${PythonSocket}`, options);

// Log connection status
socket.on("connect", () => {
  console.log("Socket connected successfully.");
});

socket.on("disconnect", (reason) => {
  console.log("Socket disconnected. Reason:", reason);
});
export default socket;
