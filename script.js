/* =========================================================
   IRONTRACK — lógica do app
   ========================================================= */

const STORAGE_PREFIX = "irontrack_";

/* ---------- dados padrão dos usuários ---------- */
function exercicio(nome, series, reps, carga){
  return {
    id: "ex_" + Math.random().toString(36).slice(2,9),
    nome, series, reps, carga: carga || "",
    feito:false
  };
}

/* configuração dos 5 dias da semana (treino compartilhado do casal) */
const DIAS = [
  { key:"seg", label:"SEG", emoji:"💪", nome:"Segunda", foco:"Peito + Ombros + Tríceps" },
  { key:"ter", label:"TER", emoji:"🍑", nome:"Terça",   foco:"Glúteos + Posterior" },
  { key:"qua", label:"QUA", emoji:"💪", nome:"Quarta",  foco:"Costas + Bíceps + Ombros" },
  { key:"qui", label:"QUI", emoji:"🍑", nome:"Quinta",  foco:"Glúteos + Pernas" },
  { key:"sex", label:"SEX", emoji:"🦋", nome:"Sexta",   foco:"Peito + Ombros + Braços" },
];

function defaultData(){
  return {
    peso:null, altura:null, historico:[],
    diaAtivo:"seg",
    treino:{
      seg:{ exercicios:[
        exercicio("Supino reto", 3, "8–10"),
        exercicio("Supino inclinado", 3, "10–12"),
        exercicio("Crucifixo / Peck Deck", 3, "12"),
        exercicio("Desenvolvimento de ombros", 3, "10"),
        exercicio("Elevação lateral", 4, "12–15"),
        exercicio("Tríceps na polia", 3, "12"),
        exercicio("Tríceps francês", 3, "12"),
        exercicio("Cardio", "", "10–15 min"),
      ]},
      ter:{ exercicios:[
        exercicio("Elevação pélvica", 4, "10"),
        exercicio("Agachamento livre", 4, "10"),
        exercicio("Stiff", 4, "10"),
        exercicio("Leg press 45°", 3, "12"),
        exercicio("Mesa flexora unilateral", 3, "12"),
        exercicio("Abdução", 4, "15"),
        exercicio("Cardio", "", "15–20 min"),
      ]},
      qua:{ exercicios:[
        exercicio("Puxada frente", 3, "10"),
        exercicio("Remada baixa", 3, "12"),
        exercicio("Remada unilateral", 3, "12"),
        exercicio("Face Pull", 3, "12–15"),
        exercicio("Elevação lateral", 4, "12–15"),
        exercicio("Rosca direta", 3, "12"),
        exercicio("Rosca martelo", 3, "12"),
        exercicio("Cardio", "", "10–15 min"),
      ]},
      qui:{ exercicios:[
        exercicio("Elevação pélvica pesada", 4, "8–10"),
        exercicio("Agachamento sumô", 4, "10"),
        exercicio("Leg press", 3, "12"),
        exercicio("Stiff", 3, "10"),
        exercicio("Glúteo máquina", 3, "12"),
        exercicio("Abdução", 4, "15"),
        exercicio("Panturrilha", 3, "15"),
        exercicio("Cardio", "", "10–15 min"),
      ]},
      sex:{ exercicios:[
        exercicio("Supino inclinado", 3, "10"),
        exercicio("Supino máquina/halteres", 3, "10–12"),
        exercicio("Crucifixo", 3, "12"),
        exercicio("Desenvolvimento de ombros", 3, "10"),
        exercicio("Elevação lateral", 4, "12–15"),
        exercicio("Elevação frontal", 3, "12"),
        exercicio("Rosca bíceps", 3, "12"),
        exercicio("Tríceps corda", 3, "12"),
        exercicio("Abdômen", "", ""),
        exercicio("Cardio", "", "15–20 min"),
      ]},
    }
  };
}

const PERFIS = {
  michel:{
    key:"michel",
    nome:"Michel Henrique",
    objetivo:"Hipertrofia",
    foto:"assets/michel.jpg",
    plate:"MH"
  },
  evillyn:{
    key:"evillyn",
    nome:"Evillyn Vitória",
    objetivo:"Definição e tonificação",
    foto:"assets/evillyn.jpg",
    plate:"EV"
  }
};

/* ---------- persistência ---------- */
function loadUser(key){
  try{
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if(raw) return JSON.parse(raw);
  }catch(e){ /* localStorage indisponível — segue com padrão em memória */ }
  return defaultData();
}
function saveUser(key, data){
  try{
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
  }catch(e){ /* silencioso: continua funcionando apenas na sessão atual */ }
}

/* ---------- estado ---------- */
let currentKey = null;
let currentData = null;

/* ---------- elementos ---------- */
const screenSelect = document.getElementById("screen-select");
const screenDash = document.getElementById("screen-dashboard");
const profileGrid = document.getElementById("profile-grid");

/* ================= TELA DE SELEÇÃO ================= */
function renderProfileGrid(){
  profileGrid.innerHTML = "";
  Object.values(PERFIS).forEach(p=>{
    const btn = document.createElement("button");
    btn.className = "profile-card";
    btn.innerHTML = `
      <div class="profile-photo-wrap">
        <img src="${p.foto}" alt="Foto de ${p.nome}" loading="lazy" />
        <span class="profile-tag">${p.plate}</span>
      </div>
      <div class="profile-info">
        <h3>${p.nome}</h3>
        <p class="role">${p.objetivo}</p>
        <span class="profile-cta">
          Ver minha ficha
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg>
        </span>
      </div>
    `;
    btn.addEventListener("click", ()=> openDashboard(p.key));
    profileGrid.appendChild(btn);
  });
}

/* ================= ABRIR DASHBOARD ================= */
function openDashboard(key){
  currentKey = key;
  currentData = loadUser(key);
  const p = PERFIS[key];

  document.getElementById("dash-photo").src = p.foto;
  document.getElementById("dash-photo").alt = "Foto de " + p.nome;
  document.getElementById("dash-name").textContent = p.nome;
  document.getElementById("dash-goal").textContent = p.objetivo;
  document.getElementById("dash-plate").textContent = p.plate;
  document.getElementById("dash-plate").title = "Treino compartilhado — 5x por semana";

  // preencher inputs de peso/altura se já existir
  document.getElementById("input-peso").value = currentData.peso || "";
  document.getElementById("input-altura").value = currentData.altura || "";

  screenSelect.classList.remove("is-active");
  screenDash.classList.add("is-active");
  window.scrollTo(0,0);

  switchTab("painel");
  renderDiaTabbar();
  renderTreino();
  renderStats();
  if(currentData.peso && currentData.altura){
    renderImcResult(calcularImc(currentData.peso, currentData.altura), false);
  }
  renderEvolucao();
}

document.getElementById("btn-back").addEventListener("click", ()=>{
  screenDash.classList.remove("is-active");
  screenSelect.classList.add("is-active");
  window.scrollTo(0,0);
});

/* ================= TABS PRINCIPAIS ================= */
document.querySelectorAll(".tab-btn").forEach(btn=>{
  btn.addEventListener("click", ()=> switchTab(btn.dataset.tab));
});
function switchTab(tab){
  document.querySelectorAll(".tab-btn").forEach(b=> b.classList.toggle("is-active", b.dataset.tab === tab));
  document.querySelectorAll(".tab-panel").forEach(p=> p.classList.toggle("is-active", p.id === "tab-"+tab));
}

/* ================= IMC ================= */
function calcularImc(peso, altura){
  if(!peso || !altura) return null;
  return peso / (altura*altura);
}
function classificarImc(imc){
  if(imc < 18.5) return {label:"Abaixo do peso", cls:"warn",
    note:"Seu IMC está abaixo da faixa recomendada. Considere ajustar a alimentação junto de um profissional."};
  if(imc < 25) return {label:"Peso normal", cls:"good",
    note:"Seu IMC está dentro da faixa considerada saudável. Continue com o acompanhamento."};
  if(imc < 30) return {label:"Sobrepeso", cls:"warn",
    note:"Seu IMC indica sobrepeso. Um treino consistente ajuda a reequilibrar a composição corporal."};
  if(imc < 35) return {label:"Obesidade grau I", cls:"warn",
    note:"Procure alinhar treino e nutrição com acompanhamento profissional."};
  if(imc < 40) return {label:"Obesidade grau II", cls:"warn",
    note:"Recomendado acompanhamento médico e nutricional junto ao treino."};
  return {label:"Obesidade grau III", cls:"warn",
    note:"Recomendado acompanhamento médico próximo junto ao seu treino."};
}

function renderImcResult(imc, animate){
  const wrap = document.getElementById("imc-result");
  wrap.hidden = false;

  const info = classificarImc(imc);
  document.getElementById("imc-number").textContent = imc.toFixed(1);
  const badge = document.getElementById("imc-badge");
  badge.textContent = info.label;
  badge.className = "badge " + info.cls;
  document.getElementById("imc-note").textContent = info.note;

  // gauge: mapeia IMC de 15 a 40 numa faixa de -90 a 90 graus
  const frac = Math.max(0, Math.min(1, (imc - 15) / (40 - 15)));
  const arcLen = 251.2;
  const fillEl = document.getElementById("gauge-fill");
  const needleEl = document.getElementById("gauge-needle");

  requestAnimationFrame(()=>{
    fillEl.style.strokeDashoffset = String(arcLen * (1 - frac));
    needleEl.style.transform = `rotate(${ -90 + frac*180 }deg)`;
  });

  // cor do gauge conforme faixa
  fillEl.style.stroke = frac < 0.14 || frac > 0.4 ? "var(--ember)" : "var(--gold)";
}

document.getElementById("imc-form").addEventListener("submit", (e)=>{
  e.preventDefault();
  const peso = parseFloat(document.getElementById("input-peso").value);
  const altura = parseFloat(document.getElementById("input-altura").value);
  if(!peso || !altura) return;

  currentData.peso = peso;
  currentData.altura = altura;
  const imc = calcularImc(peso, altura);

  currentData.historico.push({
    data: new Date().toISOString(),
    peso, altura, imc: Number(imc.toFixed(1))
  });

  saveUser(currentKey, currentData);
  renderImcResult(imc, true);
  renderStats();
  renderEvolucao();
});

function renderStats(){
  document.getElementById("stat-peso").textContent = currentData.peso ? currentData.peso.toFixed(1) + " kg" : "-- kg";
  document.getElementById("stat-altura").textContent = currentData.altura ? currentData.altura.toFixed(2) + " m" : "-- m";
  document.getElementById("stat-registros").textContent = currentData.historico.length;
}

/* ================= FICHA DE TREINO ================= */
function renderDiaTabbar(){
  const tabbar = document.getElementById("dia-tabbar");
  tabbar.innerHTML = "";
  DIAS.forEach(dia=>{
    const btn = document.createElement("button");
    btn.className = "dia-btn" + (currentData.diaAtivo === dia.key ? " is-active" : "");
    btn.innerHTML = `<span class="dia-emoji">${dia.emoji}</span> ${dia.label}`;
    btn.addEventListener("click", ()=>{
      currentData.diaAtivo = dia.key;
      saveUser(currentKey, currentData);
      renderDiaTabbar();
      renderTreino();
    });
    tabbar.appendChild(btn);
  });
}

function renderTreino(){
  const diaKey = currentData.diaAtivo;
  const diaInfo = DIAS.find(d=> d.key === diaKey);
  const treinoDia = currentData.treino[diaKey];

  document.getElementById("treino-titulo").textContent = `${diaInfo.emoji} ${diaInfo.nome}`;
  document.getElementById("treino-foco").textContent = diaInfo.foco;

  const list = document.getElementById("exercicios-list");
  list.innerHTML = "";

  treinoDia.exercicios.forEach(ex=>{
    const item = document.createElement("div");
    item.className = "exercicio-item";
    item.innerHTML = `
      <div class="exercicio-top">
        <button class="exercicio-check ${ex.feito ? "is-done":""}" aria-label="Marcar como concluído">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>
        </button>
        <input class="exercicio-nome ${ex.feito ? "is-done":""}" value="${escapeAttr(ex.nome)}" />
        <button class="btn-remove" aria-label="Remover exercício">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="exercicio-grid">
        <label class="mini-field"><span>Séries</span><input data-f="series" value="${escapeAttr(ex.series)}" /></label>
        <label class="mini-field"><span>Reps</span><input data-f="reps" value="${escapeAttr(ex.reps)}" /></label>
        <label class="mini-field"><span>Carga (kg)</span><input data-f="carga" value="${escapeAttr(ex.carga)}" /></label>
      </div>
    `;

    item.querySelector(".exercicio-check").addEventListener("click", ()=>{
      ex.feito = !ex.feito;
      saveUser(currentKey, currentData);
      renderTreino();
    });
    item.querySelector(".exercicio-nome").addEventListener("input", (e)=>{
      ex.nome = e.target.value;
      saveUser(currentKey, currentData);
    });
    item.querySelector(".btn-remove").addEventListener("click", ()=>{
      treinoDia.exercicios = treinoDia.exercicios.filter(x=> x.id !== ex.id);
      saveUser(currentKey, currentData);
      renderTreino();
    });
    item.querySelectorAll(".mini-field input").forEach(inp=>{
      inp.addEventListener("input", (e)=>{
        ex[e.target.dataset.f] = e.target.value;
        saveUser(currentKey, currentData);
      });
    });

    list.appendChild(item);
  });
}

document.getElementById("btn-add-exercicio").addEventListener("click", ()=>{
  const diaKey = currentData.diaAtivo;
  currentData.treino[diaKey].exercicios.push(exercicio("Novo exercício", 3, "12", ""));
  saveUser(currentKey, currentData);
  renderTreino();
});

function escapeAttr(str){
  return String(str ?? "").replace(/"/g,"&quot;");
}

/* ================= EVOLUÇÃO ================= */
function renderEvolucao(){
  const hist = currentData.historico;
  const emptyNote = document.getElementById("history-empty");
  const list = document.getElementById("history-list");
  const svg = document.getElementById("chart-svg");
  const varEl = document.getElementById("evolucao-variacao");

  list.innerHTML = "";
  svg.innerHTML = "";

  if(hist.length === 0){
    emptyNote.hidden = false;
    varEl.textContent = "—";
    return;
  }
  emptyNote.hidden = true;

  // variação entre primeiro e último registro
  const diff = hist[hist.length-1].peso - hist[0].peso;
  varEl.textContent = (diff >= 0 ? "+" : "") + diff.toFixed(1) + " kg desde o início";

  // gráfico simples (polyline) baseado no peso
  const pesos = hist.map(h=> h.peso);
  const min = Math.min(...pesos), max = Math.max(...pesos);
  const range = (max - min) || 1;
  const w = 300, h = 120, padY = 14;

  const pts = hist.map((rec, i)=>{
    const x = hist.length === 1 ? w/2 : (i/(hist.length-1)) * (w-10) + 5;
    const y = (h - padY) - ((rec.peso - min)/range) * (h - padY*2);
    return {x, y};
  });

  const defs = document.createElementNS("http://www.w3.org/2000/svg","defs");
  defs.innerHTML = `<linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--gold)" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="var(--gold)" stop-opacity="0"/>
    </linearGradient>`;
  svg.appendChild(defs);

  const linePath = pts.map((p,i)=> (i===0? "M":"L") + p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
  const areaPath = linePath + ` L${pts[pts.length-1].x.toFixed(1)},120 L${pts[0].x.toFixed(1)},120 Z`;

  const areaEl = document.createElementNS("http://www.w3.org/2000/svg","path");
  areaEl.setAttribute("d", areaPath);
  areaEl.setAttribute("class","chart-area");
  svg.appendChild(areaEl);

  const lineEl = document.createElementNS("http://www.w3.org/2000/svg","path");
  lineEl.setAttribute("d", linePath);
  lineEl.setAttribute("class","chart-line");
  svg.appendChild(lineEl);

  pts.forEach(p=>{
    const dot = document.createElementNS("http://www.w3.org/2000/svg","circle");
    dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); dot.setAttribute("r","3.2");
    dot.setAttribute("class","chart-dot");
    svg.appendChild(dot);
  });

  // lista (mais recente primeiro)
  [...hist].reverse().forEach(h=>{
    const li = document.createElement("li");
    li.className = "history-item";
    const date = new Date(h.data);
    const dateStr = date.toLocaleDateString("pt-BR", {day:"2-digit", month:"short"});
    li.innerHTML = `
      <span class="h-date">${dateStr}</span>
      <span class="h-vals">
        <span>${h.peso.toFixed(1)} kg</span>
        <span class="h-imc">IMC ${h.imc.toFixed(1)}</span>
      </span>
    `;
    list.appendChild(li);
  });
}

/* ================= PWA: instalar na tela inicial ================= */
let deferredPrompt = null;
const installBtn = document.getElementById("install-btn");

window.addEventListener("beforeinstallprompt", (e)=>{
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async ()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

if("serviceWorker" in navigator){
  window.addEventListener("load", ()=>{
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  });
}

/* ================= INIT ================= */
renderProfileGrid();
