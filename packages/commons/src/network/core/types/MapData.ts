import type { DataTypeManager, TypeHandler } from '../packet/TypeHandler';

export class MapData<K, V> extends Map<K, V> {
	constructor(
		public keyTypeClass: new (...args: any[]) => K,
		public valueTypeClass: new (...args: any[]) => V,
	) {
		super();
	}
}

export class MapDataHandler implements TypeHandler<MapData<any, any>> {
	private concatBuffers(buffers: ArrayBuffer[]): ArrayBuffer {
		const totalLength = buffers.reduce(
			(acc, buffer) => acc + buffer.byteLength,
			0,
		);
		const result = new Uint8Array(totalLength);
		let offset = 0;
		for (const buffer of buffers) {
			result.set(new Uint8Array(buffer), offset);
			offset += buffer.byteLength;
		}
		return result.buffer;
	}

	public serialize(
		map: MapData<any, any>,
		manager: DataTypeManager,
	): ArrayBuffer {
		const entryBuffers: ArrayBuffer[] = [];

		for (const [key, value] of map.entries()) {
			const keyHandler = manager.getHandler(map.keyTypeClass);
			const valueHandler = manager.getHandler(map.valueTypeClass);

			if (!keyHandler || !valueHandler) {
				throw new Error(
					'Handler for map key or value type not registered.',
				);
			}

			entryBuffers.push(keyHandler.serialize(key, manager));
			entryBuffers.push(valueHandler.serialize(value, manager));
		}

		const itemsBuffer = this.concatBuffers(entryBuffers);

		const finalBuffer = new ArrayBuffer(4 + itemsBuffer.byteLength);
		const view = new DataView(finalBuffer);

		view.setUint32(0, map.size, true);
		new Uint8Array(finalBuffer, 4).set(new Uint8Array(itemsBuffer));

		return finalBuffer;
	}

	public deserialize(
		view: DataView,
		offset: number,
		manager: DataTypeManager,
		template: MapData<any, any>,
	): { value: MapData<any, any>; readBytes: number } {
		const initialOffset = offset;

		const mapSize = view.getUint32(offset, true);
		offset += 4;

		const { keyTypeClass, valueTypeClass } = template;
		const newMap = new MapData(keyTypeClass, valueTypeClass);

		const keyHandler = manager.getHandler(keyTypeClass);
		const valueHandler = manager.getHandler(valueTypeClass);

		if (!keyHandler || !valueHandler) {
			throw new Error(
				'Handler for map key or value type not registered.',
			);
		}

		for (let i = 0; i < mapSize; i++) {
			const keyResult = keyHandler.deserialize(view, offset, manager);
			offset += keyResult.readBytes;

			const valueResult = valueHandler.deserialize(view, offset, manager);
			offset += valueResult.readBytes;

			newMap.set(keyResult.value, valueResult.value);
		}

		return {
			value: newMap,
			readBytes: offset - initialOffset,
		};
	}
}
