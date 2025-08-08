import type { TypeHandler } from '../packet/TypeHandler';

export class BooleanData {
	value: boolean;
	constructor(value = false) {
		this.value = value;
	}
}

export class BooleanDataHandler implements TypeHandler<BooleanData> {
	serialize(data: BooleanData): ArrayBuffer {
		const buffer = new ArrayBuffer(1);
		const view = new DataView(buffer);
		view.setUint8(0, data.value ? 1 : 0);

		return buffer;
	}
	deserialize(
		view: DataView,
		offset: number,
	): { value: BooleanData; readBytes: number } {
		const byteValue = view.getUint8(offset);

		const booleanValue = byteValue === 1;

		return {
			value: new BooleanData(booleanValue),
			readBytes: 1,
		};
	}
}
