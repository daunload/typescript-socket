import { Application, type ApplicationOptions } from 'pixi.js';

let app: Application;

export const initPixiApp = async (options: Partial<ApplicationOptions>) => {
	if (app) return app;

	app = new Application();
	await app.init(options);
	return app;
};

export const getPixiApp = () => {
	if (!app)
		throw new Error(
			'Pixi App has not been initialized. Call initPixiApp first.',
		);
	return app;
};
