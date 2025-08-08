import { ResponseCode, UserData } from '@socket/commons';

export function getPacketClass(responseCode: ResponseCode) {
	switch (responseCode) {
		case ResponseCode.LOGIN_FAILURE:
		case ResponseCode.LOGN_SUCCESS:
		case ResponseCode.SEND_MESSAGE:
			return new UserData();
	}
}
