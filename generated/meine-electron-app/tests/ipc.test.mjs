import test from 'node:test';
import assert from 'node:assert/strict';
import {createRendererRequest,IPC_TYPES,LopstaIpcMainRuntime,TrustedRendererRegistry} from '@lopsta/electron-ipc';
import {createEndpoints} from '../src/endpoints.js';

test('original IPC runtime: echo, payload, route, type, sender, frame, public error and disposal',async () => {
  let handle;let removed;
  const sender={id:1,send(){},getURL:()=>'file:///qualification/index.html'};
  const frame={url:sender.getURL()};
  const event={sender,senderFrame:frame};
  const trusted=new TrustedRendererRegistry();
  trusted.register(sender,{urlPredicate:(url,context)=>url.href===sender.getURL()&&context.event.senderFrame===frame});
  const runtime=new LopstaIpcMainRuntime({ipcMain:{handle:(channel,fn)=>{assert.equal(channel,'lopsta:ipc');handle=fn;},removeHandler:channel=>{removed=channel;}},
    endpointRegistry:createEndpoints(()=>{}),trustedRenderers:trusted});
  assert.equal(runtime.register(),true);assert.equal(runtime.register(),false);
  const request=(route='probe.echo',payload={text:'hello'},type=IPC_TYPES.QUERY)=>createRendererRequest({route,payload,type});
  const good=await handle(event,request());
  assert.equal(good.META.STATUS,'SUCCESS');assert.deepEqual(good.PAYLOAD,{text:'hello'});
  for(const [evt,msg,code] of [
    [event,request('probe.echo',{text:12}),'IPC_REQUEST_CONTRACT_INVALID'],
    [event,request('probe.unknown'),'IPC_ROUTE_NOT_FOUND'],
    [event,request('probe.echo',{text:'x'},IPC_TYPES.COMMAND),'IPC_TYPE_NOT_PERMITTED'],
    [{...event,sender:{...sender,id:2}},request(),'IPC_SENDER_NOT_TRUSTED'],
    [{...event,senderFrame:{url:sender.getURL()}},request(),'IPC_SENDER_NOT_TRUSTED'],
    [event,request('probe.fail',null),'PROBE_EXPECTED'],
  ]) {const response=await handle(evt,msg);assert.notEqual(response.META.STATUS,'SUCCESS');assert.equal(response.PAYLOAD.ERROR.CODE,code);}
  assert.equal(runtime.dispose(),true);assert.equal(removed,'lopsta:ipc');assert.equal(runtime.dispose(),false);
});
