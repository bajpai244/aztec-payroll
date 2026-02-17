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
		client: {start:"_app/immutable/entry/start.PFazxPvU.js",app:"_app/immutable/entry/app.C8zmmuhj.js",imports:["_app/immutable/entry/start.PFazxPvU.js","_app/immutable/chunks/BqqimYk6.js","_app/immutable/chunks/BHzuDhu-.js","_app/immutable/chunks/C93f-Ym0.js","_app/immutable/entry/app.C8zmmuhj.js","_app/immutable/chunks/BHzuDhu-.js","_app/immutable/chunks/C_C9zfAK.js","_app/immutable/chunks/HE7aJ3XB.js","_app/immutable/chunks/C93f-Ym0.js","_app/immutable/chunks/BDo35Awd.js","_app/immutable/chunks/_dkwjbEf.js","_app/immutable/chunks/Dd3iAWLI.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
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
