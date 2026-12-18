import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler,{readLocation} from '../api/location.js';
import {projectPoint} from '../src/lib/globe-geometry.js';
test('IP-derived location is coarse and excludes identifying headers',()=>{
 const data=readLocation({'x-vercel-ip-latitude':'-34.6037','x-vercel-ip-longitude':'-58.3816','x-vercel-ip-country':'AR','x-real-ip':'192.0.2.1','x-vercel-ip-city':'private city'});
 assert.deepEqual(data,{available:true,latitude:-34.6,longitude:-58.4,country:'AR'});
 assert.equal(JSON.stringify(data).includes('192.0.2.1'),false);
});
test('missing, blank, invalid and out-of-range coordinates never create a pin',()=>{
 for(const latitude of [undefined,'',' ','NaN','Infinity','91',['12']]) assert.deepEqual(readLocation({'x-vercel-ip-latitude':latitude,'x-vercel-ip-longitude':'10'}),{available:false});
 assert.deepEqual(readLocation({'x-vercel-ip-latitude':'1','x-vercel-ip-longitude':'181'}),{available:false});
});
test('zero latitude/longitude are legitimate',()=>assert.deepEqual(readLocation({'x-vercel-ip-latitude':'0','x-vercel-ip-longitude':'0'}),{available:true,latitude:0,longitude:0,country:null}));
test('location response cannot be shared-cached and only accepts GET',()=>{
 const result={headers:{}};const res={setHeader(k,v){result.headers[k]=v;},status(s){result.status=s;return this;},json(body){result.body=body;return this;}};
 handler({method:'GET',headers:{}},res);assert.match(result.headers['Cache-Control'],/private, no-store/);assert.equal(result.headers['Vercel-CDN-Cache-Control'],'no-store');assert.deepEqual(result.body,{available:false});
 handler({method:'POST',headers:{}},res);assert.equal(result.status,405);
});
test('globe projection keeps pin attached to sphere and hides its far side',()=>{
 const front=projectPoint(-58.4,-34.6,-58.4*Math.PI/180,0);
 assert.ok(Math.abs(front.x)<1e-10);assert.ok(front.y>0);assert.ok(front.depth>0);
 const back=projectPoint(-58.4,-34.6,(-58.4+180)*Math.PI/180,0);assert.ok(back.depth<0);
 const equator=projectPoint(0,0,0,0);assert.deepEqual(equator,{x:0,y:-0,depth:1});
});
