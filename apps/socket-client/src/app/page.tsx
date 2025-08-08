'use client';

import { useEffect, useRef } from 'react';
import { AnimationFactory } from '@/lib/pixi/AnimationFactory';
import { loadAll } from '@/lib/pixi/AssetsLoader';
import { initPixiApp } from '@/lib/pixi/core';

export default function Page() {
	const canvasRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const setup = async () => {
			const app = await initPixiApp({ width: 800, height: 600 });
			canvasRef.current?.appendChild(app.canvas);

			await loadAll();

			const idleAnimation = AnimationFactory.create('playerIdle');

			idleAnimation.x = app.screen.width / 2;
			idleAnimation.y = app.screen.height / 2;
			app.stage.addChild(idleAnimation);
		};

		setup();
	}, []);

	return (
		<div>
			<div ref={canvasRef} />
		</div>
	);
}
