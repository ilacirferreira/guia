// Voz sem internet: reconhecedor Vosk rodando dentro do celular
(function(){
const GRAM=["onde tem posto","posto","gasolina","etanol","diesel","abastecer","hospital","medico","pronto socorro","socorro","telefone","telefones","bombeiros","policia","samu","serra","morro","direita","esquerda","passageiro novo","conte tudo","seja sucinto","resumo","essencial","modo normal","normal","novidades","fica quieto","quieto","pausa","espera","continua","pode falar","repete","repita","pula","outro assunto","quanto falta","chuva","cachoeira","restaurante","comida","o que tem perto","vai chover","tempo","falta muito","[unk]"];
let modelo=null,carregando=null;
function script(){return new Promise((ok,er)=>{if(window.Vosk)return ok();const s=document.createElement('script');s.src='vosk.js';s.onload=ok;s.onerror=()=>er(new Error('Não consegui carregar o reconhecedor.'));document.head.appendChild(s);});}
function carrega(){if(modelo)return Promise.resolve(modelo);if(carregando)return carregando;
 carregando=script().then(()=>Vosk.createModel(new URL('modelo-pt.tar.gz',location.href).href)).then(m=>{modelo=m;try{localStorage.setItem('guia_vosk','1');}catch(e){}return m;}).catch(e=>{carregando=null;throw e;});return carregando;}
async function ouvir(aoOuvir,aviso){
 const m=await carrega();
 const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});
 const ctx=new AudioContext(),src=ctx.createMediaStreamSource(st),pr=ctx.createScriptProcessor(4096,1,1);
 const rec=new m.KaldiRecognizer(ctx.sampleRate,JSON.stringify(GRAM));let acabou=false,tFim;
 const fecha=txt=>{if(acabou)return;acabou=true;clearTimeout(tFim);try{pr.disconnect();src.disconnect();}catch(e){}st.getTracks().forEach(t=>t.stop());ctx.close();setTimeout(()=>{try{rec.remove();}catch(e){}},300);aoOuvir((txt||'').replace(/\[unk\]/g,'').trim());};
 rec.on('result',msg=>{const t=msg.result.text;if(t&&t.replace(/\[unk\]/g,'').trim())fecha(t);});
 pr.onaudioprocess=e=>{if(!acabou)try{rec.acceptWaveform(e.inputBuffer);}catch(x){}};
 src.connect(pr);pr.connect(ctx.destination);if(aviso)aviso();
 tFim=setTimeout(()=>{rec.retrieveFinalResult();setTimeout(()=>fecha(''),900);},6000);
}
window.VozOff={ouvir,carrega,baixada:()=>{try{return localStorage.getItem('guia_vosk')==='1';}catch(e){return false;}}};
})();
