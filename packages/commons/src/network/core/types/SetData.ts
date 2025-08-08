import type { DataTypeManager, TypeHandler } from '../packet/TypeHandler';

export class SetData<T> extends Set<T> {
	constructor(public typeClass: new (...args: any[]) => T) {
		super();
	}
}

export class SetDataHandler implements TypeHandler<SetData<any>> {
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

	public serialize(set: SetData<any>, manager: DataTypeManager): ArrayBuffer {
		const itemBuffers: ArrayBuffer[] = [];
		const valueHandler = manager.getHandler(set.typeClass);

		if (!valueHandler) {
			throw new Error('Handler for set value type not registered.');
		}

		// 1. 세트의 각 요소를 순회하며 직렬화
		for (const value of set.values()) {
			itemBuffers.push(valueHandler.serialize(value, manager));
		}

		// 2. 모든 요소 버퍼를 하나로 합침
		const itemsBuffer = this.concatBuffers(itemBuffers);

		// 3. 최종 버퍼 생성: [세트 크기(4바이트)][전체 요소 버퍼]
		const finalBuffer = new ArrayBuffer(4 + itemsBuffer.byteLength);
		const view = new DataView(finalBuffer);

		view.setUint32(0, set.size, true); // 세트의 요소 개수 저장
		new Uint8Array(finalBuffer, 4).set(new Uint8Array(itemsBuffer));

		return finalBuffer;
	}

	public deserialize(
		view: DataView,
		offset: number,
		manager: DataTypeManager,
		template: SetData<any>,
	): { value: SetData<any>; readBytes: number } {
		const initialOffset = offset;

		// 1. 세트의 크기를 읽음
		const setSize = view.getUint32(offset, true);
		offset += 4;

		// 2. 템플릿 인스턴스로부터 요소 타입을 가져와 새 SetData 생성
		const { typeClass } = template;
		const newSet = new SetData(typeClass);
		const valueHandler = manager.getHandler(typeClass);

		if (!valueHandler) {
			throw new Error('Handler for set value type not registered.');
		}

		// 3. 세트 크기만큼 반복하며 요소를 역직렬화
		for (let i = 0; i < setSize; i++) {
			const result = valueHandler.deserialize(view, offset, manager);
			offset += result.readBytes;
			newSet.add(result.value);
		}

		return {
			value: newSet,
			readBytes: offset - initialOffset,
		};
	}
}
