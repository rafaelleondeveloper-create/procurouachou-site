const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('#main-nav');
function setMenu(open){nav?.classList.toggle('is-open',open);menuButton?.setAttribute('aria-expanded',String(open));menuButton?.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')}
menuButton?.addEventListener('click',()=>setMenu(!nav.classList.contains('is-open')));
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
document.querySelector('#year').textContent=new Date().getFullYear();

// Quem já entrou neste navegador vê "Minha conta". Só confere se existe uma
// sessão guardada; nenhum dado da conta é lido.
async function hasSession(){
  const name='firebaseLocalStorageDb',store='firebaseLocalStorage';
  if(!indexedDB.databases||!(await indexedDB.databases()).some(d=>d.name===name))return false;
  const db=await new Promise((ok,no)=>{const r=indexedDB.open(name);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  try{
    if(!db.objectStoreNames.contains(store))return false;
    const keys=await new Promise((ok,no)=>{const r=db.transaction(store).objectStore(store).getAllKeys();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
    return keys.some(k=>String(k).startsWith('firebase:authUser:'));
  }finally{db.close()}
}
async function updateLogin(){
  const logged=await hasSession().catch(()=>false);
  document.querySelectorAll('[data-conta]').forEach(a=>{a.dataset.entrar??=a.textContent;a.textContent=logged?a.dataset.conta:a.dataset.entrar});
}
updateLogin();
addEventListener('pageshow',e=>{if(e.persisted)updateLogin()});
