import type { DataTypeManager, TypeHandler } from '../packet/TypeHandler';

export class ListData<T> extends Array<T> {
	constructor(public typeClass: new (...args: any[]) => T) {
		super();
	}
}

export class ListDataHandler implements TypeHandler<ListData<any>> {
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
		list: ListData<any>,
		manager: DataTypeManager,
	): ArrayBuffer {
		const itemBuffers: ArrayBuffer[] = [];
		const valueHandler = manager.getHandler(list.typeClass);

		if (!valueHandler) {
			throw new Error('Handler for list value type not registered.');
		}

		// 1. 세트의 각 요소를 순회하며 직렬화
		for (const value of list) {
			itemBuffers.push(valueHandler.serialize(value, manager));
		}

		// 2. 모든 요소 버퍼를 하나로 합침
		const itemsBuffer = this.concatBuffers(itemBuffers);

		// 3. 최종 버퍼 생성: [세트 크기(4바이트)][전체 요소 버퍼]
		const finalBuffer = new ArrayBuffer(4 + itemsBuffer.byteLength);
		const view = new DataView(finalBuffer);

		view.setUint32(0, list.length, true); // 세트의 요소 개수 저장
		new Uint8Array(finalBuffer, 4).set(new Uint8Array(itemsBuffer));

		return finalBuffer;
	}

	public deserialize(
		view: DataView,
		offset: number,
		manager: DataTypeManager,
		template: ListData<any>,
	): { value: ListData<any>; readBytes: number } {
		const initialOffset = offset;

		// 1. 세트의 크기를 읽음
		const listLength = view.getUint32(offset, true);
		offset += 4;

		// 2. 템플릿 인스턴스로부터 요소 타입을 가져와 새 ListData 생성
		const { typeClass } = template;
		const newList = new ListData(typeClass);
		const valueHandler = manager.getHandler(typeClass);

		if (!valueHandler) {
			throw new Error('Handler for list value type not registered.');
		}

		// 3. 세트 크기만큼 반복하며 요소를 역직렬화
		for (let i = 0; i < listLength; i++) {
			const result = valueHandler.deserialize(view, offset, manager);
			offset += result.readBytes;
			newList.push(result.value);
		}

		return {
			value: newList,
			readBytes: offset - initialOffset,
		};
	}
}
