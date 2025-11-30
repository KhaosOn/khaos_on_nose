// Copied minimal flat/grouped mode visual helper (flat default)
(function(){
  const KEY='ui.sidebar.mode';
  function load(){ try{return localStorage.getItem(KEY)||'flat';}catch{return'flat';} }
  function save(v){ try{localStorage.setItem(KEY,v);}catch{} }
  function apply(m){ document.body.classList.toggle('sidebar-flat', m==='flat'); }
  document.addEventListener('DOMContentLoaded',()=>{ apply(load()); });
})();
