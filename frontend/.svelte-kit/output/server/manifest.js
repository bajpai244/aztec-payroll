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
		client: {start:"_app/immutable/entry/start.rzn17DQq.js",app:"_app/immutable/entry/app.B0_FPUCq.js",imports:["_app/immutable/entry/start.rzn17DQq.js","_app/immutable/chunks/C2mibcZq.js","_app/immutable/chunks/COHwgKtc.js","_app/immutable/chunks/DQ8csu95.js","_app/immutable/entry/app.B0_FPUCq.js","_app/immutable/chunks/COHwgKtc.js","_app/immutable/chunks/bxb7wxmc.js","_app/immutable/chunks/CGtsQDKP.js","_app/immutable/chunks/DQ8csu95.js","_app/immutable/chunks/CYKvVe3p.js","_app/immutable/chunks/BUx9RFaA.js","_app/immutable/chunks/CI1c1nfQ.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js')),
			__memo(() => import('./nodes/3.js'))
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
