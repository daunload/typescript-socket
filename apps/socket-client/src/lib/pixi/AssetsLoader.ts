import { Assets, type Texture } from 'pixi.js';
import { ASSET_MANIFEST } from './Assets';

const assetsCache = new Map<string, Texture>();

export async function loadAll(): Promise<void> {
	const textureAssets = ASSET_MANIFEST.textures.fighter_man.idle;
	for (const key in textureAssets) {
		if (!assetsCache.has(key)) {
			const texture = await Assets.load(
				textureAssets[key as keyof typeof textureAssets],
			);
			assetsCache.set(key, texture);
		}
	}
}

export function getAsset(key: string): Texture {
	const texture = assetsCache.get(key);
	if (!texture) throw new Error(`Texture with key "${key}" not found.`);
	return texture;
}
