import { onRequest as __api_previews_resolve_js_onRequest } from "/app/applet/functions/api/previews/resolve.js"
import { onRequest as __api_src__5B_5Bpath_5D_5D_js_onRequest } from "/app/applet/functions/api/src/%5B%5Bpath%5D%5D.js"
import { onRequest as __api_vixen_health_js_onRequest } from "/app/applet/functions/api/vixen/health.js"
import { onRequest as __api_vixen_scene_js_onRequest } from "/app/applet/functions/api/vixen/scene.js"
import { onRequest as __api_vixen_scenes_js_onRequest } from "/app/applet/functions/api/vixen/scenes.js"
import { onRequest as __api_vixen_videos_js_onRequest } from "/app/applet/functions/api/vixen/videos.js"
import { onRequest as __api_src___path___js_onRequest } from "/app/applet/functions/api/src/[[path]].js"
import { onRequest as __api_stream_js_onRequest } from "/app/applet/functions/api/stream.js"
import { onRequest as __api_vixen_js_onRequest } from "/app/applet/functions/api/vixen.js"

export const routes = [
    {
      routePath: "/api/previews/resolve",
      mountPath: "/api/previews",
      method: "",
      middlewares: [],
      modules: [__api_previews_resolve_js_onRequest],
    },
  {
      routePath: "/api/src/%5B%5Bpath%5D%5D",
      mountPath: "/api/src",
      method: "",
      middlewares: [],
      modules: [__api_src__5B_5Bpath_5D_5D_js_onRequest],
    },
  {
      routePath: "/api/vixen/health",
      mountPath: "/api/vixen",
      method: "",
      middlewares: [],
      modules: [__api_vixen_health_js_onRequest],
    },
  {
      routePath: "/api/vixen/scene",
      mountPath: "/api/vixen",
      method: "",
      middlewares: [],
      modules: [__api_vixen_scene_js_onRequest],
    },
  {
      routePath: "/api/vixen/scenes",
      mountPath: "/api/vixen",
      method: "",
      middlewares: [],
      modules: [__api_vixen_scenes_js_onRequest],
    },
  {
      routePath: "/api/vixen/videos",
      mountPath: "/api/vixen",
      method: "",
      middlewares: [],
      modules: [__api_vixen_videos_js_onRequest],
    },
  {
      routePath: "/api/src/:path*",
      mountPath: "/api/src",
      method: "",
      middlewares: [],
      modules: [__api_src___path___js_onRequest],
    },
  {
      routePath: "/api/stream",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_stream_js_onRequest],
    },
  {
      routePath: "/api/vixen",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_vixen_js_onRequest],
    },
  ]