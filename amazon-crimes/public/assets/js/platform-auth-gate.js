import {initializeApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,sendEmailVerification,reload} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,doc,getDocFromServer,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import {firebaseConfig} from "https://wcsbrintel.github.io/iwt_globalobservatory/restricted/firebase-config.js?v=internal-storage-20261016";
const $=id=>document.getElementById(id),accessHome=new URL("https://wcsbrintel.github.io/iwt_globalobservatory/restricted/secure.html");
const site=document.body.dataset.site;
const auth=getAuth(initializeApp(firebaseConfig)),db=getFirestore();
const payload=document.body.dataset.payload;
const texts={"sgi":{"pt":["Sistema de Gestão Inteligente para Captação de Financiamentos (SGI)","Prospecção de oportunidades, planejamento e gestão de financiamentos para a conservação.","Acesso restrito","Entre com sua conta autorizada.","E-mail","Senha","Entrar no SGI","Solicitar acesso","Esqueci minha senha","Verificar novamente","Sair","Verificando autorização…","Conta ainda não aprovada. Solicite acesso pelo NIMF.","Confirme seu e-mail.","Reenviar confirmação","Não foi possível verificar a autorização. Tente novamente.","Não foi possível entrar. Confira seus dados.","Se a conta existir, você receberá instruções por e-mail.","Link de confirmação solicitado.","Prospecção de financiamentos","Gestão de oportunidades","Planejamento institucional","Programa de Inteligência para Conservação","Administração de acessos"],"en":["Intelligent Funding Management System (SGI)","Funding opportunity research, planning and management for conservation.","Restricted access","Sign in with your approved account.","Email","Password","Access SGI","Request access","Forgot password","Check again","Sign out","Checking authorization…","Account not approved yet. Request access through NIMF.","Verify your email.","Resend verification","Authorization could not be verified. Try again.","Could not sign in. Check your credentials.","If the account exists, you will receive email instructions.","Verification link requested.","Funding opportunities","Opportunity management","Institutional planning","Conservation Intelligence Program","Access administration"],"es":["Sistema de Gestión Inteligente para la Captación de Financiamiento (SGI)","Prospección de oportunidades, planificación y gestión del financiamiento para la conservación.","Acceso restringido","Ingrese con su cuenta autorizada.","Correo electrónico","Contraseña","Ingresar al SGI","Solicitar acceso","Olvidé mi contraseña","Verificar nuevamente","Salir","Verificando autorización…","Cuenta aún no aprobada. Solicite acceso por NIMF.","Verifique su correo.","Reenviar confirmación","No se pudo verificar la autorización. Inténtelo de nuevo.","No se pudo ingresar. Compruebe sus credenciales.","Si la cuenta existe, recibirá instrucciones por correo.","Enlace de confirmación solicitado.","Prospección de financiamiento","Gestión de oportunidades","Planificación institucional","Programa de Inteligencia para la Conservación","Administración de acceso"]},"amazon":{"pt":["Observatório de Crimes Ambientais na Amazônia","Monitoramento e análise de crimes ambientais, dados oficiais e inteligência territorial.","Acesso restrito","Entre com sua conta autorizada.","E-mail","Senha","Entrar no Observatório","Solicitar acesso","Esqueci minha senha","Verificar novamente","Sair","Verificando autorização…","Conta ainda não aprovada. Solicite acesso pelo NIMF.","Confirme seu e-mail.","Reenviar confirmação","Não foi possível verificar a autorização. Tente novamente.","Não foi possível entrar. Confira seus dados.","Se a conta existir, você receberá instruções por e-mail.","Link de confirmação solicitado.","Monitoramento amazônico","Dados oficiais e abertos","Inteligência territorial","Programa de Inteligência para Conservação","Administração de acessos"],"en":["Amazon Environmental Crime Observatory","Environmental crime monitoring and analysis, official data and territorial intelligence.","Restricted access","Sign in with your approved account.","Email","Password","Access the Observatory","Request access","Forgot password","Check again","Sign out","Checking authorization…","Account not approved yet. Request access through NIMF.","Verify your email.","Resend verification","Authorization could not be verified. Try again.","Could not sign in. Check your credentials.","If the account exists, you will receive email instructions.","Verification link requested.","Amazon monitoring","Official and open data","Territorial intelligence","Conservation Intelligence Program","Access administration"],"es":["Observatorio de Delitos Ambientales en la Amazonía","Monitoreo y análisis de delitos ambientales, datos oficiales e inteligencia territorial.","Acceso restringido","Ingrese con su cuenta autorizada.","Correo electrónico","Contraseña","Ingresar al Observatorio","Solicitar acceso","Olvidé mi contraseña","Verificar nuevamente","Salir","Verificando autorización…","Cuenta aún no aprobada. Solicite acceso por NIMF.","Verifique su correo.","Reenviar confirmación","No se pudo verificar la autorización. Inténtelo de nuevo.","No se pudo ingresar. Compruebe sus credenciales.","Si la cuenta existe, recibirá instrucciones por correo.","Enlace de confirmación solicitado.","Monitoreo amazónico","Datos oficiales y abiertos","Inteligencia territorial","Programa de Inteligencia para la Conservación","Administración de acceso"]}}[site];
const valid=v=>Object.hasOwn(texts,v);
const langKey=site==="amazon"?"amazon-observatory-language":"sgi-auth-language";
let lang=site==="sgi"?"pt":"en";try{const p=new URL(location.href).searchParams.get("lang"),s=localStorage.getItem(langKey),shared=localStorage.getItem("observatory-language");lang=valid(p)?p:valid(s)?s:valid(shared)?shared:lang;}catch{}
let status=11,epoch=0,rendered=false,expectedUid=null,unwatch,interval,checking=false,locking=false;
const t=i=>texts[lang][i];
function message(i){status=i;if($("gate-status"))$("gate-status").textContent=i==null?"":t(i);}
function translate(){document.documentElement.lang=lang;document.title=t(0);document.querySelectorAll("[data-txt]").forEach(el=>el.textContent=t(Number(el.dataset.txt)));$("gate-lang").value=lang;message(status);}
function waiting(user,i){$("gate-form").hidden=!!user;$("gate-account").hidden=!user;$("gate-resend").hidden=!user||user.emailVerified;message(i);}
function approved(s){return s.exists()&&s.data().approved===true;}
function lock(){if(!rendered||locking)return;locking=true;unwatch?.();clearInterval(interval);document.documentElement.style.visibility="hidden";location.reload();}
async function evaluate(user){
 const e=++epoch;
 if(rendered){if(!user||user.uid!==expectedUid||!user.emailVerified)lock();return;}
 if(!user){waiting(null,null);return;}
 waiting(user,11);if(!user.emailVerified){waiting(user,13);return;}
 try{
 const ref=doc(db,"access",user.uid),snap=await getDocFromServer(ref);
 if(e!==epoch||auth.currentUser?.uid!==user.uid)return;
 if(!approved(snap)){waiting(user,12);return;}
 const response=await fetch(new URL(payload,location.href),{cache:"no-store"});
 if(!response.ok)throw Error("Payload unavailable");
 const html=await response.text();
 if(!html.toLowerCase().includes("<html"))throw Error("Invalid payload");
 const fresh=await getDocFromServer(ref);
 if(e!==epoch||auth.currentUser?.uid!==user.uid)return;
 if(!approved(fresh)){waiting(user,12);return;}
 unlock(user,fresh.data(),html);
 }catch{if(e===epoch&&!rendered)waiting(user,15);}
}
function unlock(user,access,html){
 expectedUid=user.uid;rendered=true;try{localStorage.setItem(langKey,lang);}catch{}
 document.open();document.write(html);document.close();
 const setup=()=>{
 if(!document.body)return;
 const bar=document.createElement("div");bar.id="observatory-session-controls";bar.style.cssText="position:fixed;bottom:12px;left:12px;z-index:2147483000;display:flex;gap:5px;align-items:center;padding:5px;background:#10251e;border:1px solid #45675a;border-radius:8px;color:white;font:12px system-ui";
 const existing=site==="sgi"?document.getElementById("signOut"):null;
 const button=existing||document.createElement("button");button.type="button";button.textContent=t(10);
 if(!existing)button.style.cssText="background:#285e49;color:white;border:0;border-radius:5px;padding:8px 12px;cursor:pointer";
 button.addEventListener("click",async()=>{document.documentElement.style.visibility="hidden";try{await signOut(auth);}finally{lock();}});
 if(!existing)bar.append(button);
 if(access.admin===true&&user.email?.trim().toLowerCase()==="acarvalho@wcs.org"){const a=document.createElement("a");a.href=accessHome.href;a.textContent=t(23);a.style.cssText="color:white;padding:6px";bar.append(a);}
 if(bar.childElementCount)document.body.append(bar);
 const ref=doc(db,"access",user.uid);
 unwatch=onSnapshot(ref,{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache&&!approved(s))lock();},()=>lock());
 const recheck=async()=>{if(checking||!rendered)return;checking=true;try{if(auth.currentUser?.uid!==expectedUid)throw Error("Session ended");await reload(auth.currentUser);if(!auth.currentUser?.emailVerified||!approved(await getDocFromServer(ref)))throw Error("Access revoked");}catch{lock();}finally{checking=false;}};
 interval=setInterval(recheck,60000);window.addEventListener("focus",recheck);
 window.addEventListener("pagehide",e=>{if(e.persisted)document.documentElement.style.visibility="hidden";});window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
 const syncLanguage=()=>{try{const v=localStorage.getItem(langKey);if(valid(v)){lang=v;button.textContent=t(10);if(bar.querySelector("a"))bar.querySelector("a").textContent=t(23);}}catch{}};
 if(site==="amazon"){document.addEventListener("click",()=>setTimeout(syncLanguage,0));window.addEventListener("storage",syncLanguage);}
 void recheck();
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
}
$("gate-lang").addEventListener("change",e=>{lang=e.target.value;try{localStorage.setItem(langKey,lang);}catch{}translate();});
$("gate-form").addEventListener("submit",async e=>{e.preventDefault();const b=$("gate-submit");b.disabled=true;message(11);try{await signInWithEmailAndPassword(auth,$("gate-email").value.trim(),$("gate-password").value);if($("gate-password"))$("gate-password").value="";}catch{message(16);}finally{b.disabled=false;}});
$("gate-reset").addEventListener("click",async()=>{const email=$("gate-email").value.trim();if(!email){$("gate-email").focus();return;}try{await sendPasswordResetEmail(auth,email);}catch{}message(17);});
$("gate-refresh").addEventListener("click",async()=>{const u=auth.currentUser;if(!u)return;try{await reload(u);await u.getIdToken(true);await evaluate(u);}catch{waiting(u,15);}});
$("gate-resend").addEventListener("click",async()=>{try{if(auth.currentUser)await sendEmailVerification(auth.currentUser);message(18);}catch{message(15);}});
$("gate-logout").addEventListener("click",async()=>{try{await signOut(auth);}catch{message(15);}});
translate();window.__platformAuthReady=true;$("gate-submit").disabled=false;onAuthStateChanged(auth,u=>void evaluate(u),()=>{if(rendered)lock();else waiting(null,15);});
