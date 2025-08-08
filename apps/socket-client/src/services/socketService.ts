import {
	BooleanData,
	BooleanDataHandler,
	DataTypeManager,
	IntData,
	IntDataHandler,
	ListData,
	ListDataHandler,
	LongData,
	LongDataHandler,
	MapData,
	MapDataHandler,
	type ResponseCode,
	SetData,
	SetDataHandler,
	StringData,
	StringDataHandler,
} from '@socket/commons';
import type { DataPacket } from '@socket/commons/src/network/core/packet/DataPacket';
import { getPacketClass } from './serverResponse';

export type ResponseData = { responseCode: ResponseCode; data: DataPacket };
export type MessageListener = (response: ResponseData) => void;

const dataTypeManager = new DataTypeManager();
dataTypeManager.register(IntData, new IntDataHandler());
dataTypeManager.register(StringData, new StringDataHandler());
dataTypeManager.register(BooleanData, new BooleanDataHandler());
dataTypeManager.register(LongData, new LongDataHandler());
dataTypeManager.register(MapData, new MapDataHandler());
dataTypeManager.register(ListData, new ListDataHandler());
dataTypeManager.register(SetData, new SetDataHandler());

function handleServerResponse(arrayBuffer: ArrayBuffer) {
	const view = new DataView(arrayBuffer);

	if (view.byteLength < 6)
		return { success: false, message: 'Invalid packet: byteLength < 4' };

	const responseCode = view.getUint16(0, true);
	const dataLength = view.getUint32(2, true);

	if (view.byteLength - 6 !== dataLength) {
		return { success: false, message: 'Invalid packet: length mismatch' };
	}

	const packet = getPacketClass(responseCode);

	const payloadBuffer = arrayBuffer.slice(6);
	packet.fromByteArray(payloadBuffer, dataTypeManager);

	return {
		success: true,
		response: {
			responseCode,
			packet,
		},
	};
}

class SocketService {
	private socket: WebSocket | null = null;
	private listeners = new Map<number, MessageListener>();
	isConnected = false;

	connect(url: string) {
		if (this.isConnected) return;

		this.socket = new WebSocket(url);
		this.socket.binaryType = 'arraybuffer';

		this.socket.onopen = () => {
			this.isConnected = true;
			console.log('🔌 WebSocket connected.');
		};

		this.socket.onmessage = (message) => {
			const result = handleServerResponse(message.data);

			if (result.success && result.response) {
				this.listeners.forEach((listener) =>
					listener({
						responseCode: result.response.responseCode,
						data: result.response.packet,
					}),
				);
			}
		};
	}

	private listenerId = 0;
	on(onMessage: MessageListener) {
		this.listenerId += 1;
		this.listeners.set(this.listenerId, onMessage);
		return this.listenerId;
	}
	disconnect(listenerId: number) {
		this.listeners.delete(listenerId);
	}
}

export const socketService = new SocketService();
