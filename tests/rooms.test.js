'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {create,act}=require('../src/room');
function duel(hero='queen',enemy='bear') {
  const game=create('123456','a',hero,0);
  let seq=0;
  const call=(id,at,op='state',args={})=>act(game,id,{op,seq:++seq,round:game.round,match:game.match,...args},at);
  const a=(t,...args)=>call('a',t,...args);
  const b=(t,...args)=>call('b',t,...args);
  b(0,'join',{hero:enemy});
  a(0,'ready',{ready:true});
  b(0,'ready',{ready:true});
  return {a,b,game,call};
}
test('a disconnected lobby player frees their seat and resets the other player’s readiness',()=>{
  const g=create('123456','a','mantis',0);
  act(g,'b',{op:'join',hero:'bear'},100);
  act(g,'a',{op:'ready',match:0,ready:true},150);
  const fresh=act(g,'a',{op:'state'},15500);
  assert.equal(fresh.seats[0].ready,false);
  assert.equal(fresh.seats[1],null);
  assert.equal(act(g,'c',{op:'join',hero:'queen'},15555).seats[1].hero,'mantis');
});
test('seat privacy, prep lockout, changes until 3s, mirrored results',()=>{
  const {a,b,call}=duel();
  assert.ok(call('guest',100,'join').error);
  assert.ok(call('guest',100,'state').error);
  assert.equal(a(2999,'move',{move:4}).choice,null);
  assert.equal(a(3000,'move',{move:0}).choice,0);
  const fromB=b(3030);
  assert.equal(fromB.choice,null);
  assert.equal(fromB.moves,undefined);
  assert.equal(fromB.seats[1].id,undefined);
  assert.equal(fromB.players[0].hero,'bear');
  b(3050,'move',{move:1});
  a(5800,'move',{move:4});
  assert.equal(a(5999,'move',{move:3}).choice,4);
  assert.equal(a(6000).stage,'show');
  assert.deepEqual(b(6002).result.used,[1,4]);
  assert.equal(a(6060).players[0].blocked,1);
  assert.equal(a(7100,'move',{move:4,round:1}).choice,null);
});
test('grace locks the early side; missing player can finish instantly',()=>{
  const {a,b}=duel();
  a(3333,'move',{move:4});
  assert.equal(a(6020,'move',{move:0}).choice,4);
  assert.equal(b(6300).limit,9000);
  const r=b(6450,'move',{move:0});
  assert.equal(r.stage,'show');
  assert.equal(r.start,6450);
  assert.equal(r.result.hit,0);
  assert.equal(a(6451).result.hit,1);
  assert.deepEqual(a(6451).players.map(p=>p.life),[3,2]);
});
test('both may be late; at exactly 6s missing moves become charge',()=>{
  const {a,b}=duel();
  assert.equal(a(6000).stage,'play');
  assert.equal(b(7200,'move',{move:1}).choice,1);
  assert.equal(b(7201,'move',{move:0}).choice,1);
  assert.equal(a(8999).stage,'play');
  assert.deepEqual(a(9000,'move',{move:4}).result.used,[0,1]);
  assert.equal(a(10100).round,2);
  assert.deepEqual(b(16100).result.used,[0,0]);
});
test('poison, rematch, no stale inputs and fresh life for a new match',()=>{
  const {a,b}=duel();
  for(const t of [3000,7100]) {
    a(t); // receive the new round before sending its ID
    a(t,'move',{move:4});
    b(t,'move',{move:1});
  }
  assert.equal(a(11200).winner,1);
  assert.equal(b(11200).winner,0);
  a(12000,'hero',{hero:'mantis'});
  a(12000,'ready',{ready:true});
  const v=b(12004,'ready',{ready:true});
  assert.equal(v.match,2);
  assert.equal(v.players[1].hero,'mantis');
  assert.equal(v.players[1].life,3);
  assert.equal(a(15050,'move',{move:1,match:1}).choice,null);
});
test('rejoining retains identity; leaving, disconnection and inactivity have a bounded lifetime',()=>{
  const {a,b}=duel();
  a(3350,'move',{move:4});
  assert.equal(a(3400,'join').choice,4);
  b(10000);
  assert.equal(b(18400).reason,'offline');
  assert.equal(b(18401).winner,0);
  assert.ok(b(1900000).error);
  const next=duel();
  next.a(4555,'leave');
  assert.equal(next.b(4600).winner,0);
  assert.equal(next.b(4600).reason,'left');
});
test('one room code, two distinct clients and no credential in the invitation',async()=>{
  const host=require('../scripts/play.cjs').service();
  const url=await host.listen('127.0.0.1',0);
  const send=async(id,op,code)=> (await fetch(url+'/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,id:id.repeat(32),code})})).json();
  try {
    const r=await send('b','create');
    assert.match(r.code,/^[1-9]\d{5}$/);
    assert.equal(r.invite,url);
    assert.equal(JSON.stringify(r).includes('b'.repeat(32)),false);
    assert.equal((await send('a','join',r.code)).seats[1].hero,'queen');
    assert.ok((await send('f','join',r.code)).error);
    assert.equal((await fetch(url+'/.git/config')).status,404);
    assert.equal((await fetch(url+'/src/room.js')).status,404);
  } finally {host.close();}
});
