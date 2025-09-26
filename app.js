
// La Mente Maestra - Juego para 7 jugadores
const VIEWS = {
  cover: document.getElementById('cover'),
  setup: document.getElementById('setup'),
  game: document.getElementById('game')
};
const playerForm = document.getElementById('playerForm');
const btnStart = document.getElementById('btnStart');
const btnBackCover = document.getElementById('btnBackCover');
const btnStartGame = document.getElementById('btnStartGame');
const boardEl = document.getElementById('board');
const diceEl = document.getElementById('dice');
const btnRoll = document.getElementById('btnRoll');
const btnSpin = document.getElementById('btnSpin');
const rouletteWheel = document.querySelector('.wheel');
const scoreList = document.getElementById('scoreList');
const turnName = document.getElementById('turnName');
const roundNum = document.getElementById('roundNum');
const btnRestart = document.getElementById('btnRestart');
const rulesModal = document.getElementById('rulesModal');
const btnShowRules = document.getElementById('btnShowRules');
const btnCloseRules = document.getElementById('btnCloseRules');

// Modal carta
const cardModal = document.getElementById('cardModal');
const cardTitle = document.getElementById('cardTitle');
const cardQuestion = document.getElementById('cardQuestion');
const cardOptions = document.getElementById('cardOptions');
const cardFeedback = document.getElementById('cardFeedback');
const btnSubmitAnswer = document.getElementById('btnSubmitAnswer');
const btnCloseCard = document.getElementById('btnCloseCard');

const CATEGORIES = ["Lógico","Memoria","Creatividad","Estrategia"];
const SPECIAL_CELLS = [3,6,9,12,15,18,21,24,27,30,33,36,39]; // casillas que activan ruleta
const BOARD_SIZE = 42; // 6x7 grid circular aprox
const MAX_ROUNDS = 15;
const WIN_POINTS = 50;

let players = [];
let pawns = [];
let current = 0;
let round = 1;
let state = 'awaiting-roll'; // 'awaiting-roll' | 'awaiting-spin' | 'awaiting-answer'
let currentCategory = null;
let currentCard = null;
let cardsDB = null;

function show(view){
  Object.values(VIEWS).forEach(v => v.classList.remove('active'));
  VIEWS[view].classList.add('active');
}

// Inicializar formulario de jugadores
function initForm(){
  playerForm.innerHTML = '';
  const baseColors = ["#ff6b6b","#ffd166","#4f9cf9","#00d4b3","#d977ff","#34d399","#f472b6"];
  for(let i=0;i<7;i++){
    const card = document.createElement('div');
    card.className = 'player-card';
    card.innerHTML = `
      <label>Jugador ${i+1}</label>
      <input type="text" value="Jugador ${i+1}" id="pname_${i}" />
      <div style="margin-top:.4rem">
        Color <span class="color-dot" style="background:${baseColors[i]}"></span>
      </div>
    `;
    playerForm.appendChild(card);
  }
}

// Generar tablero
function initBoard(){
  boardEl.innerHTML = '';
  for(let i=0;i<BOARD_SIZE;i++){
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.textContent = i===0 ? 'Inicio' : i+1;
    if(i===0) cell.classList.add('start');
    if(SPECIAL_CELLS.includes(i)) cell.classList.add('special');
    boardEl.appendChild(cell);
  }
}

// Crear jugadores
function createPlayers(){
  const colors = ["#ff6b6b","#ffd166","#4f9cf9","#00d4b3","#d977ff","#34d399","#f472b6"];
  players = [];
  for(let i=0;i<7;i++){
    const name = document.getElementById(`pname_${i}`).value.trim() || `Jugador ${i+1}`;
    players.push({name, color: colors[i], pos: 0, score: 0});
  }
}

// Dibujar marcadores
function renderScores(){
  scoreList.innerHTML = '';
  players.forEach((p,idx)=>{
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="player">
        <span class="color-dot" style="background:${p.color}; border-color:rgba(0,0,0,.6)"></span>
        <strong>${p.name}</strong>
      </div>
      <span class="badge">${p.score} pts</span>
    `;
    scoreList.appendChild(li);
  });
}

// Crear peones
function createPawns(){
  pawns = [];
  const cells = [...boardEl.querySelectorAll('.cell')];
  players.forEach((p, idx)=>{
    const pawn = document.createElement('div');
    pawn.className = 'pawn';
    pawn.style.background = p.color;
    boardEl.appendChild(pawn);
    pawns.push(pawn);
    placePawn(idx, p.pos);
  });
}

function placePawn(playerIndex, pos){
  const cells = [...boardEl.querySelectorAll('.cell')];
  const cell = cells[pos % BOARD_SIZE];
  const rect = cell.getBoundingClientRect();
  const boardRect = boardEl.getBoundingClientRect();
  // Layout local con offset para apilar peones
  const cellCenterX = cell.offsetLeft + cell.offsetWidth/2;
  const cellCenterY = cell.offsetTop + cell.offsetHeight/2;
  const ring = 22;
  const angle = (playerIndex / players.length) * Math.PI * 2;
  pawns[playerIndex].style.left = (cellCenterX + Math.cos(angle)*ring) + 'px';
  pawns[playerIndex].style.top  = (cellCenterY + Math.sin(angle)*ring) + 'px';
}

// Avanzar jugador
function movePlayer(steps){
  const p = players[current];
  p.pos = (p.pos + steps) % BOARD_SIZE;
  placePawn(current, p.pos);
  // ¿casilla especial?
  if(SPECIAL_CELLS.includes(p.pos)){
    state = 'awaiting-spin';
    btnSpin.disabled = false;
  }else{
    nextTurn();
  }
}

// Turnos y rondas
function nextTurn(){
  current = (current + 1) % players.length;
  if(current === 0){
    round++;
    if(round > MAX_ROUNDS){
      endGame();
      return;
    }
    roundNum.textContent = round;
  }
  turnName.textContent = players[current].name;
  state = 'awaiting-roll';
  btnRoll.disabled = false;
  btnSpin.disabled = true;
}

function endGame(){
  // Ganador por puntos
  const winner = players.slice().sort((a,b)=>b.score-a.score)[0];
  alert(`¡Fin de la partida!\nGanó ${winner.name} con ${winner.score} puntos.`);
  btnRoll.disabled = true;
  btnSpin.disabled = true;
}

// Cargar cartas
async function loadCards(){
  const res = await fetch('cards.json');
  cardsDB = await res.json();
}

// Elegir carta
function pickCard(category){
  const pool = cardsDB[category] || [];
  if(pool.length===0) return null;
  const idx = Math.floor(Math.random()*pool.length);
  return pool[idx];
}

// Mostrar carta
function showCard(card){
  if(!card) return;
  cardTitle.textContent = `Reto: ${card.category}`;
  cardQuestion.textContent = card.question;
  cardOptions.innerHTML = '';
  card.options.forEach((opt, i)=>{
    const row = document.createElement('label');
    row.className = 'option';
    row.innerHTML = `<input type="radio" name="opt" value="${i}"/> <span>${opt}</span>`;
    cardOptions.appendChild(row);
  });
  cardFeedback.textContent = '';
  cardModal.classList.remove('hidden');
}

// Validar respuesta
function submitAnswer(){
  const selected = document.querySelector('input[name="opt"]:checked');
  if(!selected){ cardFeedback.textContent = 'Selecciona una opción 👇'; return; }
  const idx = parseInt(selected.value,10);
  const correct = idx === currentCard.answer;
  if(correct){
    const gain = currentCard.points || 10;
    players[current].score += gain;
    renderScores();
    cardFeedback.textContent = `¡Correcto! +${gain} puntos 🎉`;
    // victoria instantánea
    if(players[current].score >= WIN_POINTS){
      setTimeout(()=>{ cardModal.classList.add('hidden'); endGame(); }, 700);
      return;
    }
  }else{
    cardFeedback.textContent = `Incorrecto. Respuesta correcta: ${currentCard.options[currentCard.answer]}`;
  }
  setTimeout(()=>{
    cardModal.classList.add('hidden');
    nextTurn();
  }, 800);
}

// Eventos
btnStart.addEventListener('click', ()=>{
  show('setup');
  initForm();
});

btnBackCover.addEventListener('click', ()=>{
  show('cover');
});

btnStartGame.addEventListener('click', async ()=>{
  createPlayers();
  initBoard();
  await loadCards();
  createPawns();
  renderScores();
  turnName.textContent = players[current].name;
  roundNum.textContent = round;
  show('game');
});

btnRoll.addEventListener('click', ()=>{
  if(state!=='awaiting-roll') return;
  const val = Math.floor(Math.random()*6)+1;
  diceEl.textContent = val;
  btnRoll.disabled = true;
  state = 'moving';
  setTimeout(()=>{
    movePlayer(val);
  }, 200);
});

btnSpin.addEventListener('click', ()=>{
  if(state!=='awaiting-spin') return;
  // Spin animation
  rouletteWheel.style.transition = 'transform 1.2s ease-out';
  const turns = 6 + Math.random()*2;
  const angle = turns * 360;
  rouletteWheel.style.transform = `rotate(${angle}deg)`;
  btnSpin.disabled = true;
  setTimeout(()=>{
    rouletteWheel.style.transition = 'none';
    const sector = Math.floor(Math.random()*4); // 0..3
    currentCategory = CATEGORIES[sector];
    currentCard = pickCard(currentCategory);
    showCard(currentCard);
    state = 'awaiting-answer';
  }, 1250);
});

btnSubmitAnswer.addEventListener('click', submitAnswer);
btnCloseCard.addEventListener('click', ()=>{
  cardModal.classList.add('hidden');
});
btnShowRules.addEventListener('click', ()=> rulesModal.classList.remove('hidden'));
btnCloseRules.addEventListener('click', ()=> rulesModal.classList.add('hidden'));
btnRestart.addEventListener('click', ()=> window.location.reload());
