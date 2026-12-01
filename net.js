// =====================================================================
//  새생활 모험 — 온라인 연결 (Firebase)
//  firebase-config.js 에 프로젝트 설정을 넣으면 켜져요.
//  설정이 비어 있으면(예: Claude 링크) 아무것도 하지 않고, 게임은 예전처럼 동작해요.
//   · 로그인: 이메일 + PIN 4자리 (Firebase Authentication · 이메일/비밀번호)
//   · PIN 재설정: 이메일로 받은 링크 → 이 페이지에서 새 PIN 입력
//   · 저장: Realtime Database  saves/{uid}
//   · 같이 하기: Realtime Database  rooms/{맵}/{접속자}  (같은 맵에 있는 사람끼리만 주고받아요)
// =====================================================================
(function(){
  const CFG=window.FIREBASE_CONFIG||{};
  const enabled=!!(CFG.apiKey&&CFG.databaseURL);
  const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  // Firebase 비밀번호는 6자 이상이어야 해서, PIN 4자리를 정해진 틀에 끼워 넣어요.
  const pinPass=pin=>'NLA#'+pin+'#CCC';
  let ready=null,auth=null,db=null,user=null;
  const listeners=[];
  function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s)})}
  function init(){
    if(!enabled)return Promise.resolve(false);
    if(ready)return ready;
    ready=(async()=>{
      if(!window.firebase){for(const f of['firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js'])await loadScript(SDK+f)}
      const app=firebase.apps&&firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
      auth=firebase.auth();db=firebase.database();
      await new Promise(res=>{let first=true;auth.onAuthStateChanged(u=>{user=u;listeners.forEach(f=>f(u));if(first){first=false;res()}})});
      return true})();
    return ready}
  function errKey(e){const c=(e&&e.code)||'';
    if(c.includes('email-already-in-use'))return 'authTaken';
    if(c.includes('invalid-email'))return 'authBadEmail';
    if(c.includes('wrong-password')||c.includes('invalid-credential')||c.includes('invalid-login-credentials')||c.includes('user-not-found'))return 'authWrong';
    if(c.includes('too-many-requests'))return 'authTooMany';
    if(c.includes('network'))return 'authNetwork';
    if(c.includes('expired-action-code')||c.includes('invalid-action-code'))return 'authLinkOld';
    return 'authFail'}
  const NET={
    enabled,init,errKey,
    get user(){return user},
    get signedIn(){return !!(user&&!user.isAnonymous)},
    onAuth(f){listeners.push(f)},
    async signUp(email,pin){await init();const r=await auth.createUserWithEmailAndPassword(email.trim(),pinPass(pin));user=r.user;return user},
    async signIn(email,pin){await init();const r=await auth.signInWithEmailAndPassword(email.trim(),pinPass(pin));user=r.user;return user},
    async guest(){await init();if(!user){const r=await auth.signInAnonymously();user=r.user}return user},
    async signOut(){await init();await auth.signOut();user=null},
    async sendReset(email){await init();const url=location.origin+location.pathname;
      try{await auth.sendPasswordResetEmail(email.trim(),{url})}catch(e){if(String(e.code||'').includes('unauthorized-continue-uri')||String(e.code||'').includes('invalid-continue-uri'))await auth.sendPasswordResetEmail(email.trim());else throw e}},
    async verifyReset(code){await init();return auth.verifyPasswordResetCode(code)},
    async confirmReset(code,pin){await init();await auth.confirmPasswordReset(code,pinPass(pin))},
    // ---------- 저장 ----------
    async loadSave(){await init();if(!this.signedIn)return null;const s=await db.ref('saves/'+user.uid).get();const v=s.val();if(!v||!v.data)return null;try{return JSON.parse(v.data)}catch(e){return null}},
    _q:null,_busy:false,_t:null,
    queueSave(obj){if(!this.signedIn)return;this._q=JSON.stringify(obj);clearTimeout(this._t);this._t=setTimeout(()=>this.flush(),3000)},
    async flush(){this.flushRank();if(this._busy||!this._q||!this.signedIn)return;const data=this._q;this._q=null;this._busy=true;
      try{await db.ref('saves/'+user.uid).set({data,updated:firebase.database.ServerValue.TIMESTAMP,email:user.email||''})}catch(e){if(!this._q)this._q=data}
      finally{this._busy=false;if(this._q){clearTimeout(this._t);this._t=setTimeout(()=>this.flush(),3000)}}},
    // ---------- 닉네임 찜하기 ----------
    // names/{소문자 닉네임} = uid. 이미 다른 사람 것이면 false.
    async claimName(nick,old){await init();if(!this.signedIn)return true;const k=nick.toLowerCase(),uid=user.uid;
      const r=await db.ref('names/'+k).transaction(cur=>cur===null||cur===uid?uid:undefined);
      if(!r.committed)return false;
      if(old&&old.toLowerCase()!==k&&/^[A-Za-z0-9_]{2,12}$/.test(old)){try{const o=db.ref('names/'+old.toLowerCase());const s=await o.get();if(s.val()===uid)await o.remove()}catch(e){}}
      return true},
    // ---------- 랭킹 ----------
    // ranks/{uid} 에 내 요약 기록을 올려요 (가입한 사람만). 바뀔 때만, 10초에 한 번까지.
    _rk:null,_rkLast:'',_rkT:null,_rkWrite:null,
    pushRank(o){
      if(!this.signedIn)return;
      const uid=user.uid,key=JSON.stringify([uid,o]);
      this._rk=key===this._rkLast&&!this._rkWrite?null:{uid,key,row:o};
      if(this._rk&&!this._rkT)this._rkT=setTimeout(()=>{this._rkT=null;this.flushRank()},10000);
    },
    async flushRank(){
      if(this._rkWrite)return this._rkWrite;
      clearTimeout(this._rkT);this._rkT=null;
      const pending=this._rk;this._rk=null;
      if(!pending||!this.signedIn||pending.uid!==user.uid)return;
      this._rkWrite=(async()=>{
        const {uid,key,row}=pending;
        try{
          await db.ref('ranks/'+uid).transaction(current=>({
            ...row,sky:Math.max(Number.isSafeInteger(current?.sky)?current.sky:0,row.sky),
            t:firebase.database.ServerValue.TIMESTAMP
          }),undefined,false);
          this._rkLast=key;
        }catch(e){if(!this._rk&&user?.uid===uid)this._rk=pending}
        finally{
          this._rkWrite=null;
          if(this._rk&&!this._rkT)this._rkT=setTimeout(()=>{this._rkT=null;this.flushRank()},10000);
        }
      })();
      return this._rkWrite;
    },
    watchSkyRanks(callback){
      const ref=db.ref('ranks');
      const read=s=>{
        const rows=[];
        s.forEach(child=>{
          const {n,sky}=child.val()||{};
          if(typeof n==='string'&&n&&Number.isSafeInteger(sky)&&sky>0)rows.push({uid:child.key,n,sky});
        });
        rows.sort((a,b)=>b.sky-a.sky||a.uid.localeCompare(b.uid));
        callback(rows.slice(0,3));
      };
      ref.on('value',read,()=>callback([]));
      return ()=>ref.off('value',read);
    },
    async getRanks(){await init();if(!user)await this.guest();const s=await db.ref('ranks').get();const v=s.val()||{};
      return Object.entries(v).map(([uid,r])=>Object.assign({uid,me:uid===user.uid},r))},
    // ---------- 접속 표시 · 귓속말 ----------
    _onRef:null,
    setOnline(o){if(!this.signedIn)return;if(!this._onRef){this._onRef=db.ref('online/'+user.uid);this._onRef.onDisconnect().remove()}
      this._onRef.set({n:String(o.n||'').slice(0,12),m:String(o.m||''),t:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})},
    async getOnline(){await init();if(!user)return{};const s=await db.ref('online').get();return s.val()||{}},
    // 친구 추천: refBox/{추천인}/{새 친구} = 시각. 새 친구가 한 번만 써요.
    async sendRef(to){await init();if(!this.signedIn||!to||to===user.uid)return false;await db.ref('refBox/'+to+'/'+user.uid).set(firebase.database.ServerValue.TIMESTAMP);return true},
    async getRefBox(){await init();if(!this.signedIn)return {};const s=await db.ref('refBox/'+user.uid).get();return s.val()||{}},
    // 집: homes/{uid} = {d:JSON, t}. 누구나(로그인) 읽고, 본인만 써요.
    async saveHome(o){await init();if(!this.signedIn)return;await db.ref('homes/'+user.uid).set({d:JSON.stringify(o).slice(0,3900),t:firebase.database.ServerValue.TIMESTAMP})},
    async getHome(uid){await init();if(!user)await this.guest();const s=await db.ref('homes/'+uid).get();const v=s.val();if(!v||!v.d)return null;try{return JSON.parse(v.d)}catch(e){return null}},
    async uidOf(nick){await init();const s=await db.ref('names/'+String(nick).toLowerCase()).get();return s.val()||null},
    async sendDM(to,text,from){await init();if(!this.signedIn)throw Object.assign(new Error('sign'),{code:'need-sign'});
      await db.ref('dm/'+to).push({f:user.uid,n:String(from).slice(0,12),m:String(text).slice(0,80),t:firebase.database.ServerValue.TIMESTAMP})},
    listenDM(cb){if(!this.signedIn||this._dm)return;this._dm=true;const uid=user.uid,r=db.ref('dm/'+uid);
      r.on('child_added',s=>{const v=s.val();try{db.ref('dm/'+uid+'/'+s.key).remove()}catch(e){}if(v&&typeof v.m==='string')cb(v)})},
    async partyCreate(players){
      await init();
      if(!this.signedIn)throw Error('Sign in to create a party');
      const key='pd-'+db.ref('partyRuns').push().key,run=db.ref('partyRuns/'+key),uid=user.uid;
      const members=Object.fromEntries([uid,...players].map(id=>[id,true]));
      await run.set({leader:uid,members,created:firebase.database.ServerValue.TIMESTAMP});
      await Promise.all(Object.keys(members).map(id=>db.ref(`partyInbox/${id}/${run.key}`).set(uid)));
      return run.key;
    },
    async partyInbox(){
      await init();if(!this.signedIn)return {};
      return (await db.ref('partyInbox/'+user.uid).get()).val()||{};
    },
    async partyRun(id){
      await init();if(!this.signedIn)return null;
      return (await db.ref('partyRuns/'+id).get()).val();
    },
    partyWatch(id,callback){
      const ref=db.ref('partyRuns/'+id),listen=s=>callback(s.val());
      ref.on('value',listen);return ()=>ref.off('value',listen);
    },
    async partyReady(id){
      await init();await db.ref(`partyRuns/${id}/ready/${user.uid}`).set(true);
    },
    async partyDefeat(id,slot){
      await db.ref(`partyRuns/${id}/down/${slot}`).set(true);
    },
    // ---------- 같이 하기 ----------
    // 게임 코드가 쓰는 room 모양(presence · onPeers)을 그대로 흉내 내요.
    async room(){await init();if(!user)await this.guest();
      const peer=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      let mapId=null,ref=null,cb=null,peers=new Map(),detach=null,off=0;
      try{db.ref('.info/serverTimeOffset').on('value',s=>{off=Number(s.val())||0})}catch(e){}
      // 오래된 자리(꺼진 창, 다른 기기의 내 예전 세션)는 보이지 않게 걸러요
      const fresh=v=>v&&v._u!==user.uid&&(Date.now()+off-(Number(v._t)||0))<20000;
      const emit=left=>{if(!cb)return;const best=new Map();for(const[k,v]of peers){if(!fresh(v))continue;const o=best.get(v._u);if(!o||(Number(v._t)||0)>(Number(o[1]._t)||0))best.set(v._u,[k,v])}
        const list=[{peer,sameTab:true,presence:{}}];for(const[k,v]of best.values())list.push({peer:k,sameTab:false,presence:v});cb({peers:list,left:left||[]})};
      setInterval(()=>emit(),4000);
      function watch(m){if(detach)detach();const left=[...peers.keys()].map(k=>({peer:k,sameTab:false}));peers=new Map();emit(left);
        const r=db.ref('rooms/'+m);const put=s=>{if(s.key===peer)return;try{const v=s.val();peers.set(s.key,Object.assign(JSON.parse(v.p),{_u:v.u,_t:v.t}))}catch(e){}emit()};
        const del=s=>{if(peers.delete(s.key))emit([{peer:s.key,sameTab:false}])};
        r.on('child_added',put);r.on('child_changed',put);r.on('child_removed',del);
        detach=()=>{r.off('child_added',put);r.off('child_changed',put);r.off('child_removed',del)}}
      return{
        net:true,
        async presence(st){if(!user)return;if(st.m!==mapId){if(ref){ref.onDisconnect().cancel();ref.remove()}mapId=st.m;ref=db.ref('rooms/'+mapId+'/'+peer);ref.onDisconnect().remove();watch(mapId)}
          await ref.set({u:user.uid,p:JSON.stringify(st),t:firebase.database.ServerValue.TIMESTAMP})},
        onPeers(f){cb=f;emit()},
        leave(){if(ref)ref.remove();if(detach)detach()}
      }},
  };
  window.NET=NET;
})();
