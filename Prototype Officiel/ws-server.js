// Simple WebSocket server for real-time land updates
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8081 });

let clients = [];

wss.on('connection', function connection(ws) {
  clients.push(ws);
  ws.on('close', () => {
    clients = clients.filter(client => client !== ws);
  });
});

// Broadcast a message to all clients
function broadcast(data) {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

// Export broadcast for use in server.js
module.exports = { broadcast };
