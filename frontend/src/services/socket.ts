import { io, Socket } from "socket.io-client";

export const connectSocket = (token: string): Socket => {
  return io("http://localhost:5000", {
    auth: { token }
  });
};
