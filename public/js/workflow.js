let WF=JSON.parse(localStorage.getItem('sentinel.wf')||'null')||{nodes:[],edges:[],seq:1},pend=null;
const NT={input:['Input','play'],tool:['Tool','wrench'],delay:['Delay','timer'],mail:['Email','mail'],out:['Output','flag']};
const wfSave=()=>localStorage.setItem('sentinel.wf',JSON.stringify(WF));
function nodeBody(n){const c=n.cfg,i=(k,p)=>`<input data-k=${k} placeholder="${p}" value="${esc(c[k]||'')}">`;
  return {input:`<textarea data-k=text rows=2 placeholder="Teks awal">${esc(c.text||'')}</textarea>`,tool:`<select data-k=tool>${T.map(t=>`<option value=${t.id} ${c.tool==t.id?'selected':''}>${t.name}</option>`).join('')}</select>`,delay:i('ms','ms (500)'),mail:i('to','email tujuan')+i('subject','subjek')+i('token','APP_TOKEN'),out:'<small>Hasil akhir</small>'}[n.type]}
function links(){const s=$('#ln');s.innerHTML='';WF.edges.forEach((e,k)=>{const a=WF.nodes.find(n=>n.id==e.from),b=WF.nodes.find(n=>n.id==e.to);if(!a||!b)return;
  const x1=a.x+200,y1=a.y+18,x2=b.x,y2=b.y+18,p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',`M${x1} ${y1}C${x1+70} ${y1},${x2-70} ${y2},${x2} ${y2}`);p.onclick=()=>{WF.edges.splice(k,1);wfSave();links()};s.appendChild(p)})}
function wfDraw(){const cv=$('#cv');cv.querySelectorAll('.nd').forEach(e=>e.remove());
  WF.nodes.forEach(n=>{const d=document.createElement('div');d.className='nd';d.style.cssText=`left:${n.x}px;top:${n.y}px`;
    d.innerHTML=`<div class=hd><i data-lucide=${NT[n.type][1]}></i>${NT[n.type][0]}<button class=x title=Hapus>x</button></div><div class=bd>${nodeBody(n)}</div><span class="pt in"></span><span class="pt out"></span>`;
    d.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{n.cfg[i.dataset.k]=i.value;wfSave()});
    d.querySelector('.x').onclick=()=>{WF.nodes=WF.nodes.filter(x=>x!=n);WF.edges=WF.edges.filter(e=>e.from!=n.id&&e.to!=n.id);wfSave();wfDraw()};
    d.querySelector('.hd').onpointerdown=e=>{if(e.target.closest('button'))return;const ox=e.clientX-n.x,oy=e.clientY-n.y;
      const mv=m=>{n.x=Math.max(0,m.clientX-ox);n.y=Math.max(0,m.clientY-oy);d.style.left=n.x+'px';d.style.top=n.y+'px';links()},up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);wfSave()};
      document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up)};
    d.querySelector('.out').onclick=e=>{pend=n.id;document.querySelectorAll('.pt.sel').forEach(x=>x.classList.remove('sel'));e.target.classList.add('sel')};
    d.querySelector('.in').onclick=()=>{if(pend&&pend!=n.id&&!WF.edges.some(e=>e.from==pend&&e.to==n.id)){WF.edges.push({from:pend,to:n.id});wfSave()}pend=null;wfDraw()};
    cv.appendChild(d)});links();lucide.createIcons()}
async function wfExec(n,inp){const c=n.cfg;
  if(n.type=='input')return c.text||'';
  if(n.type=='tool')return runTool(c.tool||T[0].id,inp);
  if(n.type=='delay'){await new Promise(r=>setTimeout(r,+c.ms||500));return inp}
  if(n.type=='mail'){await post('/mail',{to:c.to,subject:c.subject||'Workflow Sentinel',text:inp},{'x-app-token':c.token||''});return 'Email terkirim ke '+c.to}
  return inp}
async function wfRun(){const lg=$('#lg');lg.className='';lg.textContent='';const log=s=>lg.textContent+=s+'\n';
  const walk=async(id,inp,d)=>{if(d>30)return log('Berhenti: loop terlalu dalam');const n=WF.nodes.find(x=>x.id==id);let o;
    try{o=await wfExec(n,inp);log(`[OK]  ${NT[n.type][0]}: ${String(o).slice(0,200)}`)}catch(e){return log(`[ERR] ${NT[n.type][0]}: ${e.message}`)}
    for(const e of WF.edges.filter(e=>e.from==id))await walk(e.to,o,d+1)};
  const st=WF.nodes.filter(n=>n.type=='input');if(!st.length)return log('Tambahkan node Input terlebih dulu.');
  for(const n of st)await walk(n.id,'',0);lg.className='ok'}
function wfView(){
  main.innerHTML=`<h1>Node Workflow</h1><div class=bar>${Object.entries(NT).map(([k,[n,i]])=>`<button data-add=${k}><i data-lucide=${i}></i>${n}</button>`).join('')}<button id=run class=pri><i data-lucide=play-circle></i>Jalankan</button><button id=clr><i data-lucide=trash-2></i>Reset</button></div><div id=cv><svg id=ln></svg></div><pre id=lg>Hubungkan node: klik titik kanan sebuah node, lalu titik kiri node lain. Klik garis untuk menghapusnya.</pre>`;
  main.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const s=WF.seq++;WF.nodes.push({id:s,type:b.dataset.add,x:30+(s*45)%420,y:30+(s*70)%360,cfg:{}});wfSave();wfDraw()});
  $('#run').onclick=wfRun;$('#clr').onclick=()=>{WF={nodes:[],edges:[],seq:1};wfSave();wfDraw()};wfDraw()}
