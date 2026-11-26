let wallImpactAnimation=null;
function wallImpact(event){
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const surface=renderer.domElement;
  if(wallImpactAnimation)wallImpactAnimation.cancel();
  if(surface.animate)wallImpactAnimation=surface.animate([
    {transform:'translate(0,0) scale(1.025)'},
    {transform:'translate(-7px,5px) scale(1.025)',offset:.15},
    {transform:'translate(6px,-4px) scale(1.02)',offset:.32},
    {transform:'translate(-3px,2px) scale(1.015)',offset:.55},
    {transform:'translate(1px,-1px) scale(1.008)',offset:.78},
    {transform:'translate(0,0) scale(1)'}
  ],{duration:250,easing:'ease-out'});
  const ring=document.createElement('div');
  Object.assign(ring.style,{position:'fixed',left:event.clientX+'px',top:event.clientY+'px',width:'50px',height:'50px',border:'2px solid #ffffffb0',borderRadius:'50%',pointerEvents:'none',zIndex:'100',boxShadow:'0 0 20px #ffffff55'});
  document.body.append(ring);
  if(ring.animate){const wave=ring.animate([{transform:'translate(-50%,-50%) scale(.15)',opacity:.8},{transform:'translate(-50%,-50%) scale(5)',opacity:0}],{duration:330,easing:'cubic-bezier(.1,.6,.3,1)'});wave.onfinish=()=>ring.remove()}else ring.remove();
}