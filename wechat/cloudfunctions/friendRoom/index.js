'use strict';
const cloud=require('wx-server-sdk');
// An initial deployment may precede WeChat registration. Allow the operator
// to supply the AppID later in the function configuration, never via event.
const allowed=require('./generated/appid') || process.env.DUMB_CLAP_APPID;
const {handle}=require('./service');
cloud.init({env:cloud.DYNAMIC_CURRENT_ENV});
exports.main=async function main(event) {
  try {
    const {APPID,OPENID}=cloud.getWXContext();
    if(!allowed)return {error:'好友房尚未绑定微信小游戏'};
    if(APPID!==allowed || !OPENID) return {error:'请在本游戏的微信客户端中进入房间'};
    const db=cloud.database();
    return await handle(db,OPENID,event);
  } catch(error) {
    // Never log the event, OpenID, hidden moves or database contents.
    console.error('friendRoom',Number(error.errCode)||'unavailable');
    throw new Error('房间暂时无法同步，请稍后重试');
  }
};
