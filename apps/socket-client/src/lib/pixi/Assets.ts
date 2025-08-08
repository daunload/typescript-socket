export const ASSET_MANIFEST = {
	animations: {
		playerIdle: {
			keys: Array.from({ length: 8 }, (_, i) => `frame_${i + 1}`),
			speed: 0.2,
		},
	},
	textures: {
		fighter_man: {
			idle: {
				frame_1: '/images/fighter_man/StandIdle1/StandIdle1_000.png',
				frame_2: '/images/fighter_man/StandIdle1/StandIdle1_001.png',
				frame_3: '/images/fighter_man/StandIdle1/StandIdle1_002.png',
				frame_4: '/images/fighter_man/StandIdle1/StandIdle1_003.png',
				frame_5: '/images/fighter_man/StandIdle1/StandIdle1_004.png',
				frame_6: '/images/fighter_man/StandIdle1/StandIdle1_005.png',
				frame_7: '/images/fighter_man/StandIdle1/StandIdle1_006.png',
				frame_8: '/images/fighter_man/StandIdle1/StandIdle1_007.png',
			},
		},
	},
};
