const $ = id => document.getElementById(id);
const video = $('camera'), overlay = $('overlay'), stage = $('stage');
let stream = null, facing = 'environment', imageUrl = null;
let x = 0, y = 0, scale = 100, rotation = 0, dragging = false, startX = 0, startY = 0, originX = 0, originY = 0;

function renderOverlay(){
  overlay.style.left = `calc(50% + ${x}px)`;
  overlay.style.top = `calc(50% + ${y}px)`;
  overlay.style.width = `${70 * scale / 100}%`;
  overlay.style.opacity = Number($('opacity').value)/100;
  overlay.style.transform = `translate(-50%,-50%) rotate(${rotation}deg)`;
}
function updateControlLabels(){
  $('opacityValue').textContent = `${$('opacity').value}%`;
  $('scaleValue').textContent = `${scale}%`;
  $('rotationValue').textContent = `${rotation}°`;
}
async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia){alert('Цей браузер не підтримує доступ до камери. Відкрий сайт у Chrome через HTTPS.');return}
  try{
    if(stream) stream.getTracks().forEach(t=>t.stop());
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing}},audio:false});
    video.srcObject = stream; video.style.display='block';
    $('cameraPlaceholder').style.display='none';
    $('cameraBtn').textContent='Вимкнути камеру'; $('flipBtn').disabled=false;
  }catch(err){
    alert(err.name==='NotAllowedError'?'Немає дозволу на камеру. Дозволь доступ у налаштуваннях браузера.':'Не вдалося відкрити камеру: '+err.message);
  }
}
function stopCamera(){
  if(stream) stream.getTracks().forEach(t=>t.stop());
  stream=null; video.srcObject=null; video.style.display='none';
  $('cameraPlaceholder').style.display='flex'; $('cameraBtn').textContent='Увімкнути камеру'; $('flipBtn').disabled=true;
}
$('cameraBtn').addEventListener('click',()=>stream?stopCamera():startCamera());
$('flipBtn').addEventListener('click',()=>{facing=facing==='environment'?'user':'environment';startCamera()});
$('imageInput').addEventListener('change',e=>{
  const file=e.target.files?.[0]; if(!file)return;
  if(!file.type.startsWith('image/')){alert('Будь ласка, обери файл зображення.');return}
  if(imageUrl)URL.revokeObjectURL(imageUrl);
  imageUrl=URL.createObjectURL(file); overlay.src=imageUrl; overlay.style.display='block';
  $('fileName').textContent=file.name; $('stageHint').textContent='Перетягни зображення, щоб розмістити його на папері';
  x=0;y=0;scale=100;rotation=0;$('scale').value=100;$('rotation').value=0;
  ['rotateLeft','rotateRight','resetBtn'].forEach(id=>$(id).disabled=false);
  updateControlLabels();renderOverlay();
});
$('opacity').addEventListener('input',()=>{updateControlLabels();renderOverlay()});
$('scale').addEventListener('input',e=>{scale=Number(e.target.value);updateControlLabels();renderOverlay()});
$('rotation').addEventListener('input',e=>{rotation=Number(e.target.value);updateControlLabels();renderOverlay()});
$('rotateLeft').addEventListener('click',()=>setRotation(rotation-90));
$('rotateRight').addEventListener('click',()=>setRotation(rotation+90));
function setRotation(v){rotation=((v+180)%360+360)%360-180;$('rotation').value=rotation;updateControlLabels();renderOverlay()}
$('resetBtn').addEventListener('click',()=>{x=0;y=0;scale=100;rotation=0;$('scale').value=100;$('rotation').value=0;updateControlLabels();renderOverlay()});
overlay.addEventListener('pointerdown',e=>{dragging=true;overlay.setPointerCapture(e.pointerId);startX=e.clientX;startY=e.clientY;originX=x;originY=y});
overlay.addEventListener('pointermove',e=>{if(!dragging)return;x=originX+e.clientX-startX;y=originY+e.clientY-startY;renderOverlay()});
overlay.addEventListener('pointerup',()=>dragging=false);
overlay.addEventListener('pointercancel',()=>dragging=false);
$('helpBtn').addEventListener('click',()=>$('helpDialog').showModal());
$('closeHelp').addEventListener('click',()=>$('helpDialog').close());
window.addEventListener('beforeunload',()=>{if(stream)stream.getTracks().forEach(t=>t.stop());if(imageUrl)URL.revokeObjectURL(imageUrl)});
updateControlLabels();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
