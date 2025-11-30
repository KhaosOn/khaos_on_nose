// Enforce Epic theme only; remove any parchment toggle presence
(function(){
  const KEY='ui.sidebar.theme';
  try{ const v=localStorage.getItem(KEY); if(v && v!=='epic'){ localStorage.setItem(KEY,'epic'); } }catch{}
  function strip(){ document.body.classList.remove('theme-parchment'); const old=document.getElementById('sidebarThemeToggle'); if(old) old.remove(); }
  document.addEventListener('DOMContentLoaded', strip);
})();
