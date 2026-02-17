export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["robots.txt"]),
	mimeTypes: {".txt":"text/plain"},
	_: {
		client: {start:"_app/immutable/entry/start.CU0k9kEd.js",app:"_app/immutable/entry/app.BeyuX1Db.js",imports:["_app/immutable/entry/start.CU0k9kEd.js","_app/immutable/chunks/5dS5Dv9O.js","_app/immutable/chunks/Bx-B67tZ.js","_app/immutable/chunks/Y2-bXk9u.js","_app/immutable/entry/app.BeyuX1Db.js","_app/immutable/chunks/Bx-B67tZ.js","_app/immutable/chunks/DXR8V6w1.js","_app/immutable/chunks/DdlYGBJL.js","_app/immutable/chunks/Y2-bXk9u.js","_app/immutable/chunks/DQTEQ7N1.js","_app/immutable/chunks/WHhWOkdG.js","_app/immutable/chunks/BUZpdcX2.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js')),
			__memo(() => import('./nodes/3.js')),
			__memo(() => import('./nodes/4.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 2 },
				endpoint: null
			},
			{
				id: "/dashboard",
				pattern: /^\/dashboard\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 3 },
				endpoint: null
			},
			{
				id: "/portal",
				pattern: /^\/portal\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 4 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
