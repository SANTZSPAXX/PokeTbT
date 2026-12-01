const POKEAPI = "https://pokeapi.co/api/v2/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/health") return Response.json({ ok: true, service: "PokeTbT API", pokeapi: true }, { headers: cors });
    if (!url.pathname.startsWith("/api/pokemon/")) return new Response("Not found", { status: 404, headers: cors });
    const slug = url.pathname.replace("/api/pokemon/", "");
    if (!/^[a-z0-9-]{1,50}$/i.test(slug)) return new Response("Invalid Pokémon query", { status: 400, headers: cors });
    const upstreamUrl = POKEAPI + "pokemon/" + slug + "/";
    const cacheKey = new Request(upstreamUrl);
    const cache = caches.default;
    const cached = await cache.match(cacheKey);
    if (cached) return new Response(cached.body, { status: cached.status, headers: { ...cors, "Cache-Control": "public, max-age=86400", "X-PokeTbT-Cache": "HIT" } });
    const upstream = await fetch(upstreamUrl, { headers: { Accept: "application/json" } });
    if (!upstream.ok) return new Response(JSON.stringify({ error: "Pokémon não encontrado" }), { status: upstream.status, headers: { ...cors, "Content-Type": "application/json" } });
    const body = await upstream.json();
    const response = new Response(JSON.stringify(body), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" } });
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return new Response(response.body, { headers: { ...cors, "Content-Type": "application/json", "X-PokeTbT-Cache": "MISS" } });
  },
};
