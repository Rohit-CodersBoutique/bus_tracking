// sockets/wsHandler.js
module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Middleware to inject `io` into requests
  io.use((socket, next) => {
    socket.request.io = io;
    next();
  });
};
