/* Hide the static Home header while a refresh restores another page */
(function(){
  var p = history.state && history.state.qxPage;
  if(!p || p.mode === "home") return;
  document.body.classList.add("qx-restoring");
  setTimeout(function(){ document.body.classList.remove("qx-restoring"); }, 6000);
})();
