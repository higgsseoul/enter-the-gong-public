// One step back, to wherever the visitor came from. Opened directly, there is nowhere behind, so it leads to the stones.
const back=document.getElementById('back');let tongue='ko';try{tongue=localStorage.getItem('gong-language')||'ko'}catch{}
back.setAttribute('aria-label',{en:'Back',ja:'戻る','zh-Hans':'返回',ru:'Назад'}[tongue]??'뒤로 가기');
back.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey)return;
 let inside=false;try{inside=window.navigation?navigation.canGoBack:sessionStorage.getItem('gong-inside')==='1'&&history.length>1}catch{}
 if(inside){e.preventDefault();history.back()}
});
