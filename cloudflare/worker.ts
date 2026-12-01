export interface Env { GAME_DB: D1Database; MAPS: DurableObjectNamespace; }
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(url.pathname==="/api/health")return Response.json({status:"ok",game:"PokeTbT",version:"0.1.0"});
  if(url.pathname==="/api/world")return Response.json({name:"Vale do Começo",region:"Nexus",state:"prototype"});
  return new Response("PokeTbT API: route not found",{status:404});
 }
};
export class MapRoom {
 private sockets=new Set<WebSocket>();
 constructor(private state:DurableObjectState,private env:Env){}
 async fetch(request:Request):Promise<Response>{
  if(request.headers.get("Upgrade")!=="websocket")return new Response("Expected WebSocket",{status:426});
  const pair=new WebSocketPair(),client=pair[0],server=pair[1];server.accept();this.sockets.add(server);
  server.addEventListener("message",event=>{let msg:unknown;try{msg=JSON.parse(String(event.data));}catch{server.send(JSON.stringify({type:"error",code:"invalid_json"}));return;}if(!msg||typeof msg!=="object"){server.send(JSON.stringify({type:"error",code:"invalid_message"}));return;}server.send(JSON.stringify({type:"ack",message:"Message received"}));});
  const cleanup=()=>this.sockets.delete(server);server.addEventListener("close",cleanup);server.addEventListener("error",cleanup);
  return new Response(null,{status:101,webSocket:client});
 }
}