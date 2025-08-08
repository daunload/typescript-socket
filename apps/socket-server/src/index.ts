// import express from 'express';
import { WebSocketServer } from 'ws';

// const app = express();
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
	console.log('A new client connected.');

	ws.on('message', (data: Buffer) => {
		wss.clients.forEach((client) => {
			if (client !== ws && client.readyState === 1) {
				client.send(data);
			}
		});
	});

	ws.on('close', () => {
		console.log('Client disconnected.');
	});

	ws.on('error', (error) => {
		console.error('WebSocket error:', error);
	});
});

console.log('WebSocket server is running on ws://localhost:8080');
