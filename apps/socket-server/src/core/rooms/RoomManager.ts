import { v4 as uuidv4 } from 'uuid';
import type { WebSocket } from 'ws';

type RoomId = string;

export default class RoomManager {
	private rooms: Map<RoomId, Set<WebSocket>> = new Map();

	joinOrCreateRoom(socket: WebSocket): RoomId {
		for (const [roomId, sockets] of this.rooms.entries()) {
			if (sockets.size < 2) {
				sockets.add(socket);
				(socket as any).roomId = roomId;
				return roomId;
			}
		}
		const roomId = uuidv4();
		this.rooms.set(roomId, new Set([socket]));
		(socket as any).roomId = roomId;
		return roomId;
	}

	leaveRoom(socket: WebSocket): void {
		const roomId = (socket as any).roomId;
		if (!roomId) return;
		const room = this.rooms.get(roomId);
		if (!room) return;
		room.delete(socket);
		if (room.size === 0) {
			this.rooms.delete(roomId);
		}
	}

	getPeer(socket: WebSocket): WebSocket | null {
		const roomId = (socket as any).roomId;
		if (!roomId) return null;
		const room = this.rooms.get(roomId);
		if (!room) return null;
		for (const s of room) {
			if (s !== socket) return s;
		}
		return null;
	}
}
