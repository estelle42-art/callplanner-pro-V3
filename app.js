const $ = (s)=>document.querySelector(s); const $$=(s)=>Array.from(document.querySelectorAll(s));
const DB_KEY='cp_lite_state_v3', KEY_ACCESS='cp_lite_access', KEY_OWNER='cp_lite_owner';
let state={unitName:'',collaborators:[],planning:[],needs:[],wishes:[],recurringWishes:[],assignments:[],alerts:[]};
function save(){localStorage.setItem(DB_KEY,JSON.stringify(state));}
function load(){const s=localStorage.getItem(DB_KEY); if(s) state=JSON.parse(s);}
function renderUnits(){ $("#unitsView").innerHTML=`<table><tr><th>Unité</th><th>Collaborateurs</th></tr><tr><td>${state.unitName||'-'}</td><td>${state.collaborators.join(', ')||'-'}</td></tr></table>`;}
function renderNeeds(){ $("#needsView").innerHTML=`<table><tr><th>Date</th><th>Slot</th><th>Besoins TEL</th></tr>${state.needs.map(n=>`<tr><td>${n.date}</td><td>${n.slot}</td><td>${n.count}</td></tr>`).join('')}</table>`;}
function renderWishes(){ $("#wishesView").innerHTML=`<table><tr><th>Collaborateur</th><th>Date</th><th>Slot</th><th>Type</th></tr>${state.wishes.map(w=>`<tr><td>${w.collab}</td><td>${w.date}</td><td>${w.slot}</td><td>${w.type}</td></tr>`).join('')}</table>`;}
function renderRecurring(){ $("#recurringView").innerHTML = state.recurringWishes.length? (`<table><tr><th>Collaborateur</th><th>Jours</th><th>Slot</th><th>Type</th></tr>` + state.recurringWishes.map(r => {
  const dnames = r.days.map(d => ['','Lun','Mar','Mer','Jeu','Ven','Sam','Dim'][d]).join(', ');
  return `<tr><td>${r.collab}</td><td>${dnames}</td><td>${r.slot}</td><td>${r.type==='prefer'?'Préférer':'Éviter'}</td></tr>`;
}).join('') + `</table>`) : '<div class="hint">Aucune récurrence définie.</div>'; }
function renderAssignments(){ $("#assignmentsView").innerHTML=`<table><tr><th>Date</th><th>Collaborateur</th><th>Slot</th><th>Canal</th><th>Statut</th></tr>${state.assignments.map(a=>`<tr><td>${a.date}</td><td>${a.collab}</td><td>${a.slot}</td><td>${a.canal}</td><td>${a.status}</td></tr>`).join('')}</table>`;}
function renderAlerts(){ $("#alertsView").innerHTML= state.alerts.length? state.alerts.map(x=>`<li>${x}</li>`).join('') : '<li>Aucune alerte</li>'; }
function reset(){localStorage.removeItem(DB_KEY); state={unitName:'',collaborators:[],planning:[],needs:[],wishes:[],recurringWishes:[],assignments:[],alerts:[]}; renderAll();}
function renderAll(){renderUnits();renderNeeds();renderWishes();renderRecurring();renderAssignments();renderAlerts();}
function ensureKeys(){return {owner:localStorage.getItem(KEY_OWNER), access:localStorage.getItem(KEY_ACCESS)};}
function ownerSetup(){const k=prompt('Définissez la clé propriétaire (à garder secrète) :'); if(!k)return; localStorage.setItem(KEY_OWNER,k); const acc=prompt('Définissez la clé d\\'accès à partager :'); if(!acc)return; localStorage.setItem(KEY_ACCESS,acc); alert('Clés enregistrées.');}
function ownerChange(){const o=localStorage.getItem(KEY_OWNER); const test=prompt('Clé propriétaire ?'); if(test!==o){alert('Clé propriétaire invalide.');return;} const newAccess=prompt('Nouvelle clé d\\'accès ?'); if(!newAccess)return; localStorage.setItem(KEY_ACCESS,newAccess); alert('Clé d\\'accès mise à jour.');}
function accessCheck(){const expected=localStorage.getItem(KEY_ACCESS); const v=$("#accessInput").value.trim(); if(!expected){alert('Aucune clé définie. Cliquez sur Propriétaire.');return;} if(v===expected){$("#guard").classList.add('hidden'); $("#app").classList.remove('hidden');} else alert('Clé incorrecte');}
$$('nav button[data-tab]').forEach(b=>b.addEventListener('click',e=>{$$('.tab').forEach(x=>x.classList.add('hidden')); $("#tab-"+e.currentTarget.dataset.tab).classList.remove('hidden');}));
$("#btnTheme").addEventListener('click',()=>document.body.classList.toggle('light'));
$("#btnReset").addEventListener('click',()=>{ if(confirm('Réinitialiser toutes les données ?')) reset(); });
$("#btnOwner").addEventListener('click',()=>{const k=ensureKeys(); if(!k.owner) ownerSetup(); else ownerChange();});
$("#btnAccess").addEventListener('click',accessCheck);
$("#btnCreateUnit").addEventListener('click',()=>{state.unitName=$("#unitName").value.trim(); state.collaborators=$("#collabList").value.split(',').map(s=>s.trim()).filter(Boolean); save(); renderUnits(); alert('Unité mise à jour.');});
// Import planning CSV
$("#fileCSV").addEventListener('change',e=>{const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{const lines=r.result.split(/\r?\n/).filter(l=>l.trim().length); const head=lines[0].split(',').map(s=>s.trim()); const expected=['Date','Jour','Collaborateur','Slot','Canal','Statut','Commentaire']; const ok=expected.every((h,i)=> head[i] && head[i].toLowerCase()===expected[i].toLowerCase()); if(!ok){$("#importStatus").textContent='En-têtes invalides.'; return;} state.planning=lines.slice(1).map(l=>{const [Date,Jour,Collaborateur,Slot,Canal,Statut,Commentaire]=l.split(','); return {Date,Jour,Collaborateur,Slot,Canal,Statut,Commentaire};}); save(); $("#importStatus").textContent='Import: '+state.planning.length+' lignes.'; }; r.readAsText(f,'utf-8');});
// Besoins manuels
$("#btnAddNeed").addEventListener('click',()=>{const date=$("#needDate").value; const slot=$("#needSlot").value; const count=parseInt($("#needCount").value||'0',10); if(!date||!slot)return alert('Date & slot requis.'); state.needs.push({date,slot,count}); save(); renderNeeds();});
// Souhaits ponctuels
$("#btnAddWish").addEventListener('click',()=>{const collab=$("#wishCollab").value.trim(); const date=$("#wishDate").value; const slot=$("#wishSlot").value; const type=$("#wishType").value; if(!collab||!date)return alert('Collaborateur & date requis.'); state.wishes.push({collab,date,slot,type}); save(); renderWishes();});
// Récurrents : ajout
$("#btnAddRecurring").addEventListener('click',()=>{
  const collab = $("#rwCollab").value.trim();
  if(!collab) return alert('Collaborateur requis.');
  const days = $$("#tab-wishes .days input[type=checkbox]:checked").map(c=>parseInt(c.value,10));
  if(!days.length) return alert('Choisis au moins un jour.');
  const slot = $("#rwSlot").value;
  const type = $("#rwType").value;
  state.recurringWishes.push({collab, days, slot, type});
  save(); renderRecurring();
});
// Récurrents : appliquer aux dates du planning & besoins
function ymdToDow(ymd){ const d = new Date(ymd); let dow = d.getDay(); // 0:Dim..6:Sam
  // Convertir en 1..7 où 1=Lun
  return dow===0?7:dow; }
function uniq(arr){ return Array.from(new Set(arr)); }
$("#btnApplyRecurring").addEventListener('click',()=>{
  // Construit la liste des dates à partir du planning + besoins
  const datesP = state.planning.map(r=>r.Date).filter(Boolean);
  const datesN = state.needs.map(n=>n.date).filter(Boolean);
  const allDates = uniq([...datesP, ...datesN]).sort();
  if(!allDates.length) { alert("Aucune date détectée (import planning ou besoins)."); return; }
  let added = 0;
  state.recurringWishes.forEach(R => {
    allDates.forEach(d => {
      const dow = ymdToDow(d);
      if(R.days.includes(dow)) {
        const exists = state.wishes.find(w => w.collab===R.collab && w.date===d && w.slot===R.slot && w.type===R.type);
        if(!exists) { state.wishes.push({collab:R.collab, date:d, slot:R.slot, type:R.type}); added++; }
      }
    });
  });
  save(); renderWishes();
  alert(`Récurrences appliquées : ${added} souhait(s) ajouté(s).`);
});
// Calcul
$("#btnCompute").addEventListener('click',()=>{
  state.assignments=[]; state.alerts=[];
  const blocked=new Set();
  state.planning.forEach(r=>{const k=`${r.Date}|${r.Collaborateur}|${r.Slot}`;
    if(r.Canal && r.Canal!=='TEL') blocked.add(k);
    if(r.Statut && r.Statut.toLowerCase().match(/absence|maladie|reunion|formation/)) blocked.add(k);
  });
  const avoid=new Set(state.wishes.filter(w=>w.type==='avoid').map(w=>`${w.date}|${w.collab}|${w.slot}`));
  const preferBy={}; state.wishes.filter(w=>w.type==='prefer').forEach(w=>{const k=`${w.date}|${w.slot}`; (preferBy[k]=preferBy[k]||[]).push(w.collab);});
  const collabs=state.collaborators.slice();
  const isFree=(d,c,s)=>{const k=`${d}|${c}|${s}`; if(blocked.has(k)) return false; if(avoid.has(k)) return false; return !state.assignments.find(a=>a.date===d&&a.collab===c&&a.slot===s);};
  state.needs.forEach(n=>{let left=n.count; const key=`${n.date}|${n.slot}`; const pref=(preferBy[key]||[]).filter(c=>collabs.includes(c));
    for(const c of pref){ if(left<=0)break; if(isFree(n.date,c,n.slot)){ state.assignments.push({date:n.date,collab:c,slot:n.slot,canal:'TEL',status:'ASSIGNED'}); left--; } }
    for(const c of collabs){ if(left<=0)break; if(pref.includes(c)) continue; if(isFree(n.date,c,n.slot)){ state.assignments.push({date:n.date,collab:c,slot:n.slot,canal:'TEL',status:'ASSIGNED'}); left--; } }
    if(left>0) state.alerts.push(`Manque ${left} TEL pour ${n.date} ${n.slot}.`);
  });
  state.assignments.forEach(a=>{const k=`${a.date}|${a.collab}|${a.slot}`; if(blocked.has(k)) state.alerts.push(`Conflit: ${a.collab} déjà occupé (${a.date} ${a.slot}).`);});
  save(); renderAssignments(); renderAlerts();
});
// Export
$("#btnExport").addEventListener('click',()=>{
  const header='Date,Jour,Collaborateur,Slot,Canal,Statut,Commentaire'; const rows=[header];
  const day=(d)=>['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'][new Date(d).getDay()]||'';
  state.planning.forEach(r=>rows.push([r.Date,r.Jour,r.Collaborateur,r.Slot,r.Canal||'',r.Statut||'',r.Commentaire||''].join(',')));
  state.assignments.forEach(a=>rows.push([a.date,day(a.date),a.collab,a.slot,'TEL','PLANIF',''].join(',')));
  const blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='planning_final.csv'; a.click();
});
// --------- Import besoins (CSV / XLSX) ------------
function parseCSVNeeds(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length);
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const idxDate   = headers.findIndex(h => h === 'date');
  const idxSlot   = headers.findIndex(h => h === 'slot');
  let idxCount = headers.findIndex(h => ['besoin','count','tel'].includes(h));
  const idxUnit  = headers.findIndex(h => ['unité','unite','unit','unity'].includes(h));
  if (idxDate < 0 || idxSlot < 0 || idxCount < 0) return [];
  const rows = [];
  for (let i=1;i<lines.length;i++){
    const cols = lines[i].split(',');
    const rawDate = (cols[idxDate] || '').trim();
    const slot    = (cols[idxSlot] || '').trim().toUpperCase();
    const cntStr  = (cols[idxCount] || '0').toString().trim();
    const unitVal = idxUnit >= 0 ? (cols[idxUnit]||'').trim() : '';
    if (!rawDate || !/^T[1-5]$/.test(slot)) continue;
    const count = Number(cntStr.replace(',', '.')) || 0;
    rows.push({ Date: rawDate, Slot: slot, Count: count, Unit: unitVal });
  }
  return rows;
}
function parseXLSXNeeds(arrayBuffer){
  const wb = XLSX.read(arrayBuffer, { type:'array' });
  const sheetName = wb.SheetNames[0];
  const json = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
  const norm = s => s.toString().trim().toLowerCase().replace('é','e').replace('è','e').replace('ê','e').replace(/\s+/g,'');
  const out = [];
  json.forEach(r => {
    const map = {}; Object.keys(r).forEach(k => map[norm(k)] = r[k]);
    const date  = r.Date || r.date || map['date'] || '';
    const slot  = (r.Slot || r.slot || map['slot'] || '').toString().toUpperCase();
    const count = Number(r.Besoin ?? r.Count ?? r.TEL ?? map['besoin'] ?? map['count'] ?? map['tel'] ?? 0) || 0;
    const unit  = r.Unité ?? r.Unite ?? r.Unit ?? map['unite'] ?? map['unité'] ?? map['unit'] ?? '';
    if (!date || !/^T[1-5]$/.test(slot)) return;
    out.push({ Date: date, Slot: slot, Count: count, Unit: unit });
  });
  return out;
}
function aggregateNeeds(rows){
  const key = r => `${r.Date}|${r.Slot}`;
  const map = new Map();
  rows.forEach(r=>{ const k=key(r); map.set(k,(map.get(k)||0)+(r.Count||0)); });
  return Array.from(map.entries()).map(([k,c])=>{ const [Date,Slot]=k.split('|'); return {date:Date,slot:Slot,count:c}; });
}
function downloadNeedsTemplate(){
  const csv = ['Date,Slot,Besoin,Unité','2025-11-03,T1,2,Groupe 2 – Urssaf CESU','2025-11-03,T3,1,Groupe 2 – Urssaf CESU'].join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='modele_besoins_tel.csv'; a.click();
}
document.getElementById('btnDownloadNeedsTemplate').addEventListener('click', downloadNeedsTemplate);
document.getElementById('btnImportNeeds').addEventListener('click', async ()=>{
  const file = document.getElementById('needsFile').files[0]; if(!file) return alert('Sélectionne un fichier CSV ou XLSX.');
  const replace = document.getElementById('needsReplace').checked;
  const unitName = state.unitName?.trim();
  const ext = file.name.split('.').pop().toLowerCase(); const status=$("#needsImportStatus"); status.textContent='Import en cours…';
  try{
    let rows=[];
    if(ext==='csv'){ const txt=await file.text(); rows=parseCSVNeeds(txt); }
    else if(ext==='xlsx'){ const buf=await file.arrayBuffer(); rows=parseXLSXNeeds(buf); }
    else return alert('Format non supporté. Utilise .csv ou .xlsx');
    if(!rows.length){ status.textContent='Aucune ligne valide détectée.'; return; }
    const hasUnitCol = rows.some(r => r.Unit && r.Unit.toString().trim()!=='');
    let filtered = rows;
    if(hasUnitCol && unitName){ filtered = rows.filter(r => (r.Unit||'').toString().trim()===unitName); }
    const agg = aggregateNeeds(filtered);
    if(replace){ state.needs = agg; }
    else{ const concat=[...state.needs, ...agg]; const merged={}; concat.forEach(n=>{ const k=`${n.date}|${n.slot}`; merged[k]=(merged[k]||0)+(Number(n.count)||0); }); state.needs=Object.entries(merged).map(([k,c])=>{ const [date,slot]=k.split('|'); return {date,slot,count:c}; }); }
    save(); renderNeeds(); status.textContent=`Import réussi : ${agg.length} lignes intégrées.`;
  }catch(e){ console.error(e); status.textContent='Erreur pendant l\'import. Vérifie le fichier.'; }
});
load(); renderAll(); (function(){ $("#guard").classList.remove('hidden'); $("#app").classList.add('hidden'); })();
