import { AnimatedSprite } from 'pixi.js';
import { ASSET_MANIFEST } from './Assets';
import { getAsset } from './AssetsLoader';

// biome-ignore lint/complexity/noStaticOnlyClass: <explanation>
export class AnimationFactory {
	public static create(
		animationName: keyof typeof ASSET_MANIFEST.animations,
	): AnimatedSprite {
		const animData = ASSET_MANIFEST.animations[animationName];
		if (!animData)
			throw new Error(
				`Animation data for "${animationName}" not found in manifest.`,
			);

		const textures = animData.keys.map((key) => getAsset(key));

		const sprite = new AnimatedSprite(textures);
		sprite.animationSpeed = animData.speed || 0.2;
		sprite.anchor.set(0.5);
		sprite.play();

		return sprite;
	}
}
