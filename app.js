let mode="male",idx=0,answers=[],gender="",own="",lastText="";
const $=id=>document.getElementById(id);
function home(){["home","quiz","results"].forEach(x=>$(x).classList.add("hidden"));$("home").classList.remove("hidden");window.scrollTo(0,0)}
function start(m){if(!["male","female","compat"].includes(m))return;mode=m;idx=0;answers=Array(24).fill(null);gender="";own="";lastText="";const oldStatus=$("copyStatus");if(oldStatus)oldStatus.remove();$("home").classList.add("hidden");$("results").classList.add("hidden");$("quiz").classList.remove("hidden");render()}
function restart(){start(mode)}
function render(){
 const title=mode==="male"?"Test masculino":mode==="female"?"Test femenino":"Test de compatibilidad";
 $("quizTitle").textContent=title;$("counter").textContent=`${idx+1} / 24`;$("bar").style.width=((idx+1)/24*100)+"%";$("progress").setAttribute("aria-valuemax","24");$("progress").setAttribute("aria-valuenow",String(idx+1));$("previous").disabled=idx===0;
 let q,html="";
 if(mode==="compat"&&idx===0){
  $("dimension").textContent="Identificación inicial";$("question").textContent="1. ¿Cuál es tu género y cuál de los cuatro arquetipos consideras que representa mejor tu personalidad?";
  const optsM=["Caballero","Samurái","Vaquero","Pirata"],optsF=["Hada","Sirena","Bruja","Vampiro"];
  html=`<div class="mb-4"><label class="smallcap block mb-2">Género</label><select id="genderInput" aria-label="Selecciona tu género" onchange="setGender()"><option value="">Selecciona…</option><option value="hombre">Hombre</option><option value="mujer">Mujer</option></select></div><div><label class="smallcap block mb-2">Arquetipo declarado</label><select id="ownInput" aria-label="Selecciona tu arquetipo" onchange="setOwn()"><option value="">Primero selecciona género…</option></select></div>`;
 }else{
  const list=mode==="male"?maleQs:mode==="female"?femaleQs:compatQs;
  const qi=mode==="compat"?idx-1:idx;q=list[qi];$("dimension").textContent=mode==="compat"?"Necesidades y preferencias sentimentales":mode==="male"?"Personalidad y estilo de vida":"Personalidad y estilo de vida";
  $("question").textContent=(idx+1)+". "+q[0];
  html=q[1].map((a,j)=>`<button class="option ${answers[idx]===j?"selected":""} rounded-xl p-4 text-left w-full text-sm leading-6" onclick="choose(${j})" aria-pressed="${answers[idx]===j?"true":"false"}"><span class="text-yellow-200 mr-2">${"ABCD"[j]}.</span>${a}</button>`).join("");
 }
 $("answers").innerHTML=html;
 if(mode==="compat"&&idx===0){if(gender)$("genderInput").value=gender;setIdentityUI()}
 $("next").disabled=idx===0&&mode==="compat"?(!gender||!own):answers[idx]===null;
 $("next").textContent=idx===23?"Ver resultado →":"Siguiente →";
}
function setIdentityUI(){const s=$("ownInput");if(!s)return;const arr=gender==="hombre"?["Caballero","Samurái","Vaquero","Pirata"]:gender==="mujer"?["Hada","Sirena","Bruja","Vampiro"]:[];s.innerHTML='<option value="">Selecciona…</option>'+arr.map(x=>`<option>${x}</option>`).join("");if(own)s.value=own}
function setGender(){gender=$("genderInput").value;own="";setIdentityUI();$("next").disabled=!gender||!own}
function setOwn(){own=$("ownInput").value;$("next").disabled=!gender||!own}
function choose(v){if(!Number.isInteger(v)||v<0||v>3||idx===0&&mode==="compat")return;const list=mode==="male"?maleQs:mode==="female"?femaleQs:compatQs;const qi=mode==="compat"?idx-1:idx;if(!list[qi]||!list[qi][1][v])return;answers[idx]=v;render()}
function move(dir){if(dir!==-1&&dir!==1)return;if(dir===-1){idx=Math.max(0,idx-1);render();return}if($("next").disabled)return;if(idx<23){idx++;render()}else analyze()}
function scoreTraits(list,kind){const keys=kind==="male"?keysM:keysF,s=Object.fromEntries(keys.map(k=>[k,0]));list.forEach((a,i)=>{if(a!==null)s[keys[a]]++});return s}
function scorePolarity(list,matrix){
 let dark=0,max=0,items=0;
 matrix.forEach((weights,i)=>{if(!weights)return;const answer=list[i];if(!Number.isInteger(answer)||answer<0||answer>3)return;dark+=weights[answer];max+=2;items++});
 return {dark,good:max-dark,max,items,darkPct:max?Math.round(dark/max*100):0,goodPct:max?Math.round((max-dark)/max*100):0};
}

const ARCHETYPE_PROFILES={
 caballero:{motivation:"Actuar con honor, proteger lo valioso y construir vínculos confiables.",relations:"Suele demostrar afecto con presencia, lealtad y acciones concretas. Busca reciprocidad, claridad y compromiso.",conflict:"Puede asumir demasiada responsabilidad, intentar resolverlo todo o frustrarse cuando otros no comparten sus principios.",growth:"Aprender a poner límites, pedir apoyo y distinguir entre cuidar a alguien y decidir por esa persona.",advice:"Expresa tus necesidades con la misma claridad con la que ofreces apoyo. Mantén tus valores sin convertirlos en exigencias rígidas."},
 samurai:{motivation:"Dominarse, mejorar continuamente y actuar con criterio incluso bajo presión.",relations:"Valora la confianza construida con tiempo, el respeto mutuo y la estabilidad. Puede expresar cariño de forma reservada pero constante.",conflict:"Tiende a contener lo que siente, aislarse o analizar tanto una situación que posterga la conversación emocional.",growth:"Practicar vulnerabilidad, flexibilidad y comunicación afectiva; no confundir autocontrol con silencio.",advice:"Comparte lo que sientes antes de que se acumule. Permítete cambiar de opinión y aceptar ayuda sin verlo como una pérdida de autonomía."},
 vaquero:{motivation:"Conservar la libertad, actuar con autenticidad y elegir un camino propio.",relations:"Necesita confianza, espacio personal y una relación donde la cercanía no se convierta en control. Suele valorar la sencillez y la lealtad.",conflict:"Puede reaccionar impulsivamente, evitar conversaciones incómodas o alejarse cuando percibe demasiadas restricciones.",growth:"Equilibrar independencia y responsabilidad; comunicar límites sin desaparecer y sostener los acuerdos importantes.",advice:"Antes de tomar distancia, explica qué necesitas. La libertad también se fortalece cuando cumples lo que eliges y cuidas los vínculos."},
 pirata:{motivation:"Explorar, vivir experiencias intensas y abrir oportunidades con audacia y creatividad.",relations:"Aporta espontaneidad, humor y pasión. Necesita complicidad y movimiento, pero también acuerdos que den seguridad.",conflict:"Puede priorizar la emoción del momento, dispersarse o buscar salidas rápidas cuando una situación exige constancia.",growth:"Convertir el entusiasmo en compromiso sostenible y considerar el impacto de sus decisiones en los demás.",advice:"No prometas desde la emoción lo que no podrás sostener. Cultiva rutinas compartidas y habla con honestidad cuando cambien tus prioridades."},
 hada:{motivation:"Compartir alegría, crear belleza en lo cotidiano y mantener viva la curiosidad.",relations:"Suele aportar calidez, juego y entusiasmo. Busca espontaneidad, ternura y sentirse apreciada sin perder su individualidad.",conflict:"Puede evitar conversaciones difíciles, tomar ciertas críticas como rechazo o perder constancia cuando baja el entusiasmo.",growth:"Desarrollar paciencia, responsabilidad emocional y capacidad para sostener conversaciones incómodas.",advice:"No minimices lo que te preocupa por mantener un ambiente agradable. Pide lo que necesitas y acompaña la ilusión con acciones constantes."},
 sirena:{motivation:"Crear conexión emocional, comprender lo que siente y vivir vínculos significativos.",relations:"Valora la intimidad, la sensibilidad y los gestos de cariño. Suele percibir matices emocionales y buscar profundidad.",conflict:"Puede idealizar, interpretar silencios como señales de rechazo o buscar seguridad mediante celos y comprobaciones.",growth:"Fortalecer la autonomía afectiva, verificar antes de suponer y expresar necesidades sin recurrir a indirectas.",advice:"Cuida tu mundo propio además de la relación. Habla directamente de tus emociones y diferencia intuición de evidencia."},
 bruja:{motivation:"Comprender, aprender y transformar su vida desde el conocimiento y el criterio propio.",relations:"Busca conversaciones profundas, independencia y respeto por sus espacios. Suele valorar la honestidad y la inteligencia emocional.",conflict:"Puede intelectualizar las emociones, mostrarse distante o intentar controlar la incertidumbre mediante análisis excesivo.",growth:"Dar lugar a la espontaneidad, expresar afecto de manera visible y aceptar que no todo puede anticiparse.",advice:"No conviertas cada desacuerdo en un problema que debes descifrar. Escucha, comparte lo que sientes y deja espacio para la confianza."},
 vampiro:{motivation:"Expresar presencia, ambición y magnetismo; perseguir objetivos con determinación.",relations:"Puede aportar intensidad, seguridad y pasión. Necesita admiración mutua, deseo y reconocimiento sin perder la reciprocidad.",conflict:"Puede buscar validación constante, competir por el control o usar el encanto para evitar conversaciones vulnerables.",growth:"Construir autoestima menos dependiente de la atención externa y practicar transparencia, empatía y reciprocidad.",advice:"Permite que te conozcan más allá de la imagen que proyectas. Pide reconocimiento sin manipular y comparte el poder en la relación."}
};
function profileFor(key){return ARCHETYPE_PROFILES[key]||{motivation:"Expresar sus cualidades centrales y encontrar un modo propio de actuar.",relations:"Busca vínculos coherentes con sus valores y necesidades.",conflict:"Puede exagerar sus rasgos dominantes cuando siente presión.",growth:"Equilibrar sus fortalezas con flexibilidad y consideración por otras perspectivas.",advice:"Observa tus patrones, conversa con honestidad y convierte tus valores en acciones concretas."}}

// Nombre histórico y carácter de la runa asociado a cada arquetipo.
const ARCHETYPE_RUNES={
 caballero:{name:"Raidho",symbol:"ᚱ"},
 samurai:{name:"Tiwaz",symbol:"ᛏ"},
 vaquero:{name:"Ehwaz",symbol:"ᛖ"},
 pirata:{name:"Fehu",symbol:"ᚠ"},
 hada:{name:"Berkano",symbol:"ᛒ"},
 sirena:{name:"Laguz",symbol:"ᛚ"},
 bruja:{name:"Perthro",symbol:"ᛈ"},
 vampiro:{name:"Isa",symbol:"ᛁ"}
};

// Emblemas vectoriales originales inspirados en las ocho runas seleccionadas.
function runeMarkup(keys, data){
 return `<div class="rune-list">${keys.map(key=>{const r=ARCHETYPE_RUNES[key]||{};return `<figure class="rune-emblem"><img src="./assets/runes/${key}.png" alt="Runa ${r.name||"simbólica"} ${r.symbol||""} del arquetipo ${data[key].n}" loading="eager" decoding="async"><figcaption><span class="rune-archetype">${data[key].n}</span><span class="rune-name">${r.name||"Runa"} · ${r.symbol||""}</span></figcaption></figure>`}).join("")}</div>`;
}

// Correspondencias simbólicas de los ocho arquetipos con los Arcanos Mayores.
const ARCHETYPE_ARCANA={
 caballero:{light:"IV · El Emperador",shadow:"XV · El Diablo"},
 samurai:{light:"VIII · La Fuerza",shadow:"IX · El Ermitaño"},
 vaquero:{light:"0 · El Loco",shadow:"XVI · La Torre"},
 pirata:{light:"VII · El Carro",shadow:"I · El Mago"},
 hada:{light:"XVII · La Estrella",shadow:"XVIII · La Luna"},
 sirena:{light:"III · La Emperatriz",shadow:"VI · Los Enamorados"},
 bruja:{light:"II · La Sacerdotisa",shadow:"V · El Sumo Sacerdote"},
 vampiro:{light:"XIX · El Sol",shadow:"XIII · La Muerte"}
};
function arcanaMarkup(keys,data){
 return `<div class="arcana-pair">${keys.map(key=>{const a=ARCHETYPE_ARCANA[key];return a?`<div class="arcana-pair-item"><p class="smallcap">Correspondencia con el tarot</p><div class="arcana-cards-grid"><figure class="arcana-artwork arcana-light"><span class="arcana-badge arcana-badge-light">Arcano luminoso</span><img src="./assets/arcanas/${key}.webp" alt="Arcano luminoso: ${a.light}, carta representativa del arquetipo ${data[key].n}" loading="eager" decoding="async"><figcaption>${a.light}</figcaption></figure><figure class="arcana-artwork arcana-shadow"><span class="arcana-badge arcana-badge-shadow">Arcano de sombra</span><img src="./assets/arcanas-sombra/${key}.webp" alt="Arcano de sombra: ${a.shadow}, carta de sombra del arquetipo ${data[key].n}" loading="eager" decoding="async"><figcaption>${a.shadow}</figcaption></figure></div></div>`:""}).join("")}</div>`;
}
function arcanaText(keys,data){return keys.map(key=>{const a=ARCHETYPE_ARCANA[key];return a?`${data[key].n}: ${a.light} (representación luminosa) / ${a.shadow} (sombra o desafío)`:""}).filter(Boolean).join("; ")}

function analyze(){
 if(mode==="compat")return analyzeCompat();
 const kind=mode,list=answers,expected=kind==="male"?maleQs:kind==="female"?femaleQs:null;
 if(!expected||answers.length!==24||answers.some(a=>!Number.isInteger(a)||a<0||a>3)){alert("Responde las 24 preguntas antes de calcular el resultado.");return}
 const sc=scoreTraits(list,kind),data=kind==="male"?M:F;
 const ranked=Object.entries(sc).sort((a,b)=>b[1]-a[1]||Object.keys(data).indexOf(a[0])-Object.keys(data).indexOf(b[0]));
 const max=ranked[0][1],leaders=ranked.filter(([,v])=>v===max),dominant=leaders[0][0],d=data[dominant];
 const secondScore=ranked.find(([,v])=>v<max)?.[1]??null;
 const secondaries=secondScore===null?[]:ranked.filter(([,v])=>v===secondScore);
 const secondary=secondaries[0]?.[0]||null,s=secondary?data[secondary]:null;
 const tied=leaders.length>1,polarity=scorePolarity(list,kind==="male"?polarityM:polarityF);
 const tendency=polarity.goodPct>=55?"Bondadosa":polarity.darkPct>=55?"Malvada":"Equilibrada";
 const tendencyText=tendency==="Bondadosa"?"En las respuestas que miden esta dimensión predominan las conductas constructivas: responsabilidad, consideración, cooperación y cuidado.":tendency==="Malvada"?"En las respuestas que miden esta dimensión predominan elecciones de conveniencia propia, control u oportunismo, por encima de la consideración por otras personas.":"Tus elecciones combinan respuestas constructivas y sombrías sin una inclinación suficientemente marcada hacia uno de los extremos.";
 const mainProfile=profileFor(dominant),secondaryProfile=secondary?profileFor(secondary):null;
 const leaderNames=leaders.map(([k])=>data[k].n).join(" / ");
 const secondNames=secondaries.map(([k])=>data[k].n).join(" / ");
 const rankLine=ranked.map(([k,v])=>`${data[k].n}: ${v}/24`).join("; ");
 const analysisText=`${tied?`Existe un empate en el primer lugar entre ${leaderNames}.`: `${d.n} es el arquetipo con mayor frecuencia de elección.`} ${s?`El segundo nivel corresponde a ${secondNames}, que introduce matices de ${s.good.toLowerCase()}`:"No aparece un segundo nivel diferenciado: las demás afinidades tienen la misma puntuación o no destacan."} La combinación sugiere un perfil simbólico que reúne motivaciones, recursos y posibles puntos ciegos; no describe una identidad fija.`;
 const recs=[mainProfile.advice,secondaryProfile?`Integra el aporte de ${s.n}: ${secondaryProfile.advice}`:"Explora otros estilos sin forzarte a encajar en una sola categoría.","Contrasta esta lectura con situaciones reales y con la opinión de personas de confianza; conserva únicamente lo que te resulte útil."];
 lastText=`ARCANA BATS · ${kind==="male"?"TEST MASCULINO":"TEST FEMENINO"}\nARQUETIPO DOMINANTE: ${leaderNames}${tied?" (empate)":""}\nCATEGORÍA DEL DOMINANTE: ${tendency}\nContraparte sombría: ${d.d}\nÍndice simbólico: ${polarity.goodPct}% constructiva / ${polarity.darkPct}% sombría\nSEGUNDO ARQUETIPO: ${s?secondNames:"No diferenciado"}\n\nANÁLISIS: ${analysisText}\n\nRASGOS DEL DOMINANTE\nFortalezas: ${d.good}\nAspectos a vigilar: ${d.dark}\nMotivación: ${mainProfile.motivation}\nRelaciones: ${mainProfile.relations}\nConflictos: ${mainProfile.conflict}\nCrecimiento: ${mainProfile.growth}\n\nSEGUNDO ARQUETIPO\n${s?`${s.good} Posibles sombras: ${s.dark} ${secondaryProfile.motivation} ${secondaryProfile.relations}`:"No se identifica un segundo arquetipo claramente diferenciado."}\n\nCONCLUSIÓN: ${analysisText}\nRECOMENDACIONES: ${recs.join(" ")}\n\nPUNTUACIONES: ${rankLine}`;
 result(`
 <div class="panel rounded-2xl p-6 sm:p-8"><p class="smallcap">Resultado de tu test</p><h2 class="display text-3xl mt-3">${leaderNames}</h2><p class="serif italic text-yellow-200 text-lg mt-2">${tied?"Empate en arquetipos dominantes":"Arquetipo dominante"}</p><p class="text-sm text-stone-300 leading-7 mt-4">${tied?"Tus respuestas comparten el primer lugar entre varios arquetipos; por eso se conserva el empate en lugar de elegir un ganador arbitrario.":`Tu arquetipo principal es ${d.n}.`}</p></div>
 <div class="grid sm:grid-cols-2 gap-4"><div class="result-card"><p class="smallcap mb-2">Arquetipo dominante</p>${runeMarkup(leaders.map(([k])=>k),data)}${arcanaMarkup(leaders.map(([k])=>k),data)}<h3 class="display text-xl">${leaderNames}</h3><p class="text-sm text-stone-300 leading-7 mt-3"><strong>Fortalezas:</strong> ${d.good}</p><p class="text-sm text-stone-400 leading-7 mt-2"><strong>Contraparte oscura:</strong> ${d.d} — ${d.dark}</p><p class="text-xs text-stone-500 mt-3">Puntuación: ${max}/24 elecciones.</p></div><div class="result-card"><p class="smallcap mb-2">Segundo arquetipo</p>${s?runeMarkup(secondaries.map(([k])=>k),data):'<div class="rune-list rune-placeholder" aria-hidden="true">✧</div>'}${s?arcanaMarkup(secondaries.map(([k])=>k),data):""}<h3 class="display text-xl">${s?secondNames:"No diferenciado"}</h3><p class="text-sm text-stone-300 leading-7 mt-3">${s?`Aporta estos rasgos: ${s.good}`:"No hay un segundo arquetipo con una puntuación distinta y suficiente para destacarlo."}</p>${s?`<p class="text-sm text-stone-400 leading-7 mt-2"><strong>Posible sombra:</strong> ${s.dark}</p><p class="text-xs text-stone-500 mt-3">Puntuación: ${secondScore}/24 elecciones.</p>`:""}</div></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Tendencia del arquetipo dominante</p><h3 class="display text-2xl">${tendency} · ${d.n}${tied?" (referencia principal del empate)":""}</h3><p class="text-sm text-stone-300 leading-7 mt-3">${tendencyText}</p><p class="text-xs text-stone-400 mt-2">Contraparte sombría de ${d.n}: ${d.d}. La tendencia se calcula con 12 preguntas existentes; no modifica la puntuación del arquetipo.</p><div class="mt-4"><div class="flex justify-between text-xs mb-1"><span>Constructiva</span><strong>${polarity.goodPct}%</strong></div><div class="h-2 bg-stone-800 rounded overflow-hidden"><div class="h-2 bg-yellow-600 rounded" style="width:${polarity.goodPct}%"></div></div><div class="flex justify-between text-xs mt-3 mb-1"><span>Sombría</span><strong>${polarity.darkPct}%</strong></div><div class="h-2 bg-stone-800 rounded overflow-hidden"><div class="h-2 bg-red-900 rounded" style="width:${polarity.darkPct}%"></div></div></div><p class="text-xs text-stone-500 mt-3">Índice simbólico de las respuestas; no es una medición científica de la moralidad ni un diagnóstico.</p></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-3">Análisis general del perfil</p><p class="text-sm text-stone-300 leading-7">${analysisText}</p><p class="text-sm text-stone-300 leading-7 mt-3"><strong>Motivación central:</strong> ${mainProfile.motivation}</p><p class="text-sm text-stone-300 leading-7 mt-2"><strong>Cómo tiendes a vincularte:</strong> ${mainProfile.relations}</p><p class="text-sm text-stone-300 leading-7 mt-2"><strong>Ante los conflictos:</strong> ${mainProfile.conflict}</p><p class="text-sm text-stone-300 leading-7 mt-2"><strong>Aspecto de crecimiento:</strong> ${mainProfile.growth}</p></div>
 ${s?`<div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Cómo influye tu segundo arquetipo</p><h3 class="display text-xl">${secondNames} como complemento</h3><p class="text-sm text-stone-300 leading-7 mt-3">${s.good}</p><p class="text-sm text-stone-300 leading-7 mt-2">En la combinación, este segundo arquetipo puede suavizar o matizar la expresión del dominante: ${secondaryProfile.motivation} En los vínculos: ${secondaryProfile.relations}</p><p class="text-sm text-stone-400 leading-7 mt-2"><strong>Aspecto que conviene vigilar:</strong> ${secondaryProfile.conflict}</p></div>`:""}
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-3">Rasgos detallados</p><div class="space-y-3"><p class="text-sm text-stone-300 leading-7"><strong>Virtudes y recursos:</strong> ${d.good}</p><p class="text-sm text-stone-300 leading-7"><strong>Riesgos o sombras:</strong> ${d.dark}</p><p class="text-sm text-stone-300 leading-7"><strong>En relaciones:</strong> ${mainProfile.relations}</p><p class="text-sm text-stone-300 leading-7"><strong>En situaciones difíciles:</strong> ${mainProfile.conflict}</p><p class="text-sm text-stone-300 leading-7"><strong>Desarrollo personal:</strong> ${mainProfile.growth}</p></div></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-3">Conclusiones</p><p class="serif italic text-lg text-yellow-100 leading-8">${analysisText}</p><p class="text-sm text-stone-400 leading-7 mt-3">La tendencia ${tendency.toLowerCase()} describe únicamente las respuestas de polaridad asociadas al arquetipo dominante. No significa que seas una persona buena o mala: representa una lectura lúdica de las opciones elegidas y puede cambiar según el contexto y las decisiones.</p></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-3">Recomendaciones</p><ol class="list-decimal pl-5 space-y-3 text-sm text-stone-300 leading-7">${recs.map(x=>`<li>${x}</li>`).join("")}</ol></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-3">Puntuaciones de afinidad</p>${ranked.map(([k,v])=>`<div class="mb-3"><div class="flex justify-between text-xs mb-1"><span>${data[k].n}${leaders.some(([leader])=>leader===k)?" · dominante":secondaries.some(([secKey])=>secKey===k)?" · segundo nivel":""}</span><span>${v}/24</span></div><div class="h-2 bg-stone-800 rounded"><div class="h-2 bg-yellow-600 rounded" style="width:${v/24*100}%"></div></div></div>`).join("")}<p class="text-xs text-stone-500 mt-3">Las frecuencias describen elecciones dentro de este cuestionario, no porcentajes de personalidad.</p></div>
 <p class="text-xs text-stone-500 leading-6">Nota: Arcana Bats es una herramienta simbólica de entretenimiento y reflexión. Sus descripciones no son una evaluación psicológica validada ni determinan de forma objetiva la personalidad.</p>`);
}

function analyzeCompat(){
 const target=gender==="hombre"?F:M,keys=gender==="hombre"?keysF:keysM;
 // Cada columna representa una preferencia relacional expresada por la respuesta.
 // Las correspondencias son reglas editoriales del modelo simbólico, no datos clínicos.
 const mapFemale=[
 ["vampiro","hada","sirena","bruja"],["vampiro","hada","sirena","vampiro"],["sirena","bruja","vampiro","hada"],
 ["bruja","sirena","vampiro","hada"],["sirena","vampiro","vampiro","hada"],["bruja","vampiro","sirena","sirena"],
 ["sirena","vampiro","sirena","bruja"],["sirena","vampiro","hada","bruja"],["vampiro","vampiro","sirena","hada"],
 ["bruja","sirena","bruja","vampiro"],["vampiro","bruja","sirena","vampiro"],["vampiro","hada","sirena","bruja"],
 ["bruja","vampiro","vampiro","hada"],["vampiro","sirena","bruja","vampiro"],["hada","vampiro","bruja","sirena"],
 ["hada","sirena","sirena","bruja"],["hada","vampiro","hada","bruja"],["vampiro","vampiro","bruja","hada"],
 ["sirena","bruja","vampiro","hada"],["sirena","vampiro","hada","bruja"],["vampiro","hada","sirena","bruja"],
 ["vampiro","sirena","bruja","hada"],["bruja","vampiro","sirena","bruja"]
 ];
 const mapMale=[
 ["caballero","pirata","samurai","vaquero"],["caballero","pirata","samurai","pirata"],["samurai","caballero","vaquero","pirata"],
 ["samurai","caballero","vaquero","pirata"],["samurai","caballero","pirata","vaquero"],["samurai","caballero","vaquero","samurai"],
 ["samurai","caballero","samurai","vaquero"],["samurai","caballero","pirata","samurai"],["pirata","caballero","samurai","pirata"],
 ["vaquero","samurai","vaquero","caballero"],["caballero","samurai","vaquero","pirata"],["caballero","pirata","samurai","vaquero"],
 ["samurai","caballero","caballero","vaquero"],["caballero","samurai","vaquero","caballero"],["pirata","caballero","samurai","pirata"],
 ["pirata","samurai","vaquero","caballero"],["pirata","caballero","pirata","samurai"],["samurai","caballero","samurai","vaquero"],
 ["samurai","vaquero","caballero","pirata"],["caballero","samurai","pirata","vaquero"],["caballero","pirata","samurai","vaquero"],
 ["pirata","caballero","samurai","vaquero"],["samurai","vaquero","samurai","caballero"]
 ];
 const map=gender==="hombre"?mapFemale:mapMale,identityKey=gender==="hombre"?keysM.find(k=>M[k].n===own):keysF.find(k=>F[k].n===own);
 if(!["hombre","mujer"].includes(gender)||!identityKey||answers.length!==24||answers[0]!==null||answers.slice(1).length!==23||map.length!==23||map.some(row=>!Array.isArray(row)||row.length!==4||row.some(k=>!keys.includes(k)))||answers.slice(1).some(a=>!Number.isInteger(a)||a<0||a>3)){alert("Completa la identificación y las 23 preguntas antes de calcular el resultado.");return}
 const sc=Object.fromEntries(keys.map(k=>[k,0]));
 answers.slice(1).forEach((a,i)=>{const k=map[i][a];if(sc[k]!==undefined)sc[k]+=1});
 // El arquetipo declarado aporta un ajuste moderado de complementariedad, nunca determina por sí solo el resultado.
 const pairings=gender==="hombre"?{caballero:"sirena",samurai:"bruja",vaquero:"hada",pirata:"vampiro"}:{hada:"vaquero",sirena:"caballero",bruja:"samurai",vampiro:"pirata"};
 const preferred=pairings[identityKey];
 // Ajuste explícito y pequeño: +1 punto por la complementariedad simbólica declarada.
 // Las 23 respuestas siguen teniendo el mayor peso y el ajuste se muestra en el resultado.
 if(preferred&&sc[preferred]!==undefined)sc[preferred]+=1;
 const max=Math.max(...Object.values(sc)),leaders=keys.filter(k=>sc[k]===max),ranked=keys.map(k=>[k,sc[k]]).sort((a,b)=>b[1]-a[1]),best=leaders[0],second=ranked.find(([k])=>!leaders.includes(k));
 const data=target[best],sec=second?target[second[0]]:null,identity=gender==="hombre"?M[identityKey]:F[identityKey];
 const names=leaders.map(k=>target[k].n),tie=leaders.length>1;
 lastText=`Arcana Bats · Compatibilidad sentimental\nArquetipo declarado: ${own}\nAfinidad principal: ${names.join(" / ")}\nSegunda alternativa: ${sec?sec.n:"No diferenciada"}\nAjuste por arquetipo declarado: ${preferred?target[preferred].n+" (+1 punto)":"ninguno"}
Puntuaciones orientativas: ${ranked.map(([k,v])=>target[k].n+": "+v).join("; ")}`;
 result(`<p class="smallcap">Tu mapa de compatibilidad</p><h2 class="display text-3xl mt-2">${own} + ${names.join(" / ")}</h2><p class="serif italic text-yellow-200 text-lg">${tie?"Empate en afinidad: no hay un ganador único":"Afinidad más alta según el modelo simbólico"}</p>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Por qué destaca esta combinación</p><h3 class="display text-xl">${names.join(" / ")}</h3><p class="text-sm text-stone-300 leading-7 mt-3">${tie?"Tus preferencias producen un empate entre estas opciones. Comparten la puntuación más alta; no sería correcto forzar una única recomendación.":data.good+" Esta opción combina las preferencias que marcaste con un ajuste simbólico de un punto por tu arquetipo declarado."} El resultado es una lectura simbólica, no una predicción ni una garantía de compatibilidad con una persona concreta.</p><p class="text-sm text-stone-400 mt-3">Tu arquetipo declarado es ${own}. Su faceta constructiva: ${identity.good}</p></div>
 <div class="grid md:grid-cols-2 gap-4"><div class="result-card"><p class="smallcap mb-2">Atracción</p><p class="text-sm text-stone-300 leading-7">La afinidad refleja los rasgos que elegiste como atractivos. La química inicial no equivale por sí sola a compatibilidad.</p></div><div class="result-card"><p class="smallcap mb-2">Complementariedad</p><p class="text-sm text-stone-300 leading-7">La comparación considera tanto tus preferencias declaradas como un ajuste simbólico de un punto por tu arquetipo declarado. La complementariedad real requiere reciprocidad y acuerdos explícitos.</p></div><div class="result-card"><p class="smallcap mb-2">Conflictos potenciales</p><p class="text-sm text-stone-300 leading-7">Las diferencias pueden aparecer en la necesidad de cercanía, independencia, comunicación y manejo de desacuerdos. El test no diagnostica conflictos de una pareja real.</p></div><div class="result-card"><p class="smallcap mb-2">Potencial a largo plazo</p><p class="text-sm text-stone-300 leading-7">La estabilidad depende de conductas sostenidas, respeto, reparación de conflictos y proyectos compatibles. Ningún arquetipo garantiza una relación duradera.</p></div></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Segunda alternativa</p><h3 class="display text-xl">${sec?sec.n:"No diferenciada"}</h3><p class="text-sm text-stone-300 mt-2">${sec?sec.good:"No aparece una segunda opción con puntuación inferior claramente diferenciada."}</p></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Puntuaciones de afinidad</p>${ranked.map(([k,v])=>`<div class="mb-3"><div class="flex justify-between text-xs mb-1"><span>${target[k].n}</span><span>${v} puntos</span></div><div class="h-2 bg-stone-800 rounded"><div class="h-2 bg-yellow-600 rounded" style="width:${Math.min(100,v/24*100)}%"></div></div></div>`).join("")}<p class="text-xs text-stone-500 mt-3">Las puntuaciones son índices internos del cuestionario, no probabilidades ni porcentajes de éxito amoroso.</p></div>
 <div class="panel rounded-2xl p-6"><p class="smallcap mb-2">Sobre las polaridades</p><p class="text-sm text-stone-300 leading-7">Este test mide preferencias de compatibilidad. No puede determinar si una persona desconocida expresa la faceta bondadosa u oscura de su arquetipo. Para explorar facetas constructivas y sombras, observa conductas reales como respeto, honestidad, reciprocidad y responsabilidad.</p></div>
 <div class="result-card"><p class="smallcap mb-2">Conclusión</p><p class="serif italic text-lg text-yellow-100 leading-8">La mejor compatibilidad no es una figura perfecta, sino una relación donde la atracción, el cuidado, la libertad y la responsabilidad puedan convivir.</p></div>`);
}

function result(content){$("quiz").classList.add("hidden");$("results").classList.remove("hidden");$("resultBody").innerHTML=content;window.scrollTo(0,0)}
async function copyResult(){
 const notify=msg=>{let el=$("copyStatus");if(!el){el=document.createElement("p");el.id="copyStatus";el.className="text-center text-xs text-yellow-200 mt-3";$("results").appendChild(el)}el.textContent=msg};
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(lastText);notify("Resultado copiado al portapapeles.");return}}catch(e){}
 try{const area=document.createElement("textarea");area.value=lastText;area.setAttribute("readonly","");area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();const ok=document.execCommand("copy");area.remove();if(ok){notify("Resultado copiado al portapapeles.");return}}catch(e){}
 notify("No se pudo copiar automáticamente. Selecciona y copia el texto del resultado.");
}
function setup(){ $("menList").innerHTML=Object.values(M).map(x=>`<div class="result-card"><b class="display">${x.n}</b><p class="text-xs text-stone-400 mt-1">Oscuro: ${x.d}</p><p class="text-xs text-stone-300 mt-1">${x.good}</p></div>`).join("");$("womenList").innerHTML=Object.values(F).map(x=>`<div class="result-card"><b class="display">${x.n}</b><p class="text-xs text-stone-400 mt-1">Oscuro: ${x.d}</p><p class="text-xs text-stone-300 mt-1">${x.good}</p></div>`).join("")}
// Integridad básica: las rutas deben contener 24 pantallas y cuatro opciones por pregunta.
if(maleQs.length!==24||femaleQs.length!==24||compatQs.length!==23||[...maleQs,...femaleQs,...compatQs].some(q=>q[1].length!==4)){
 console.error("Arcana Bats: estructura de preguntas incompleta o inválida.");
}
setup();
