import { DataPacket } from '../core/packet/DataPacket';
import { Field } from '../core/packet/Field.decorator';
import { IntData, StringData } from '../core/types';

export class UserData extends DataPacket {
	@Field(0, IntData)
	public id: IntData;

	@Field(1, StringData)
	public name: StringData;

	constructor(id = 0, name = '') {
		super();
		this.id = new IntData(id);
		this.name = new StringData(name);
	}
}
