// Check configuration
if (!isConfigured()) {
    const errorMsg = "Firebase not configured. Please edit firebase-config.js";
    console.error(errorMsg);
    document.getElementById('connection-status').textContent = "Config Error";
    document.getElementById('connection-status').className = "status-badge error";
    alert(errorMsg);
}

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// --- Globals & Utils ---
let myPlayerId = getOrSetPlayerId();
let gameId = getGameIdFromUrl();
let playerRole = null; // 'X' or 'O' or 'SPECTATOR'
let gameRef = database.ref('games/' + gameId);

// DOM Elements
const els = {
    status: document.getElementById('connection-status'),
    role: document.getElementById('player-role'),
    turn: document.getElementById('turn-indicator'),
    board: document.getElementById('game-board'),
    cells: Array.from(document.querySelectorAll('.cell')),
    result: document.getElementById('game-result'),
    resultMsg: document.getElementById('result-message'),
    restartBtn: document.getElementById('restart-btn'),
    shareLink: document.getElementById('share-link'),
    copyBtn: document.getElementById('copy-btn')
};

// Setup Share Link
els.shareLink.value = window.location.href;
els.copyBtn.addEventListener('click', () => {
    els.shareLink.select();
    document.execCommand('copy');
    els.copyBtn.textContent = 'Copied!';
    setTimeout(() => els.copyBtn.textContent = 'Copy', 2000);
});

// --- Initialization ---

function init() {
    console.log(`Initializing Game: ${gameId} for Player: ${myPlayerId}`);

    // Join Game
    gameRef.child('players').transaction((players) => {
        if (!players) {
            // New game
            return { x: myPlayerId };
        } else if (players.x === myPlayerId) {
            // I am already X
            return players;
        } else if (players.o === myPlayerId) {
            // I am already O
            return players;
        } else if (!players.x) {
            // X slot open
            players.x = myPlayerId;
            return players;
        } else if (!players.o) {
            // O slot open
            players.o = myPlayerId;
            return players;
        } else {
            // Full
            return players;
        }
    }, (error, committed, snapshot) => {
        if (error) {
            console.error("Transaction failed", error);
            els.status.textContent = "Error";
            els.status.className = "status-badge error";
        } else if (committed) {
            const players = snapshot.val();
            determineRole(players);
            setupListeners();
            els.status.textContent = "Connected";
            els.status.className = "status-badge connected";
        }
    });

    // Handle Restart Click
    els.restartBtn.addEventListener('click', restartGame);
}

function determineRole(players) {
    if (players.x === myPlayerId) {
        playerRole = 'X';
    } else if (players.o === myPlayerId) {
        playerRole = 'O';
    } else {
        playerRole = 'SPECTATOR';
    }

    els.role.textContent = playerRole === 'SPECTATOR' ? "Spectating" : `You are Player ${playerRole}`;

    // Initialize default state loop if new game
    if (playerRole === 'X') {
        gameRef.child('state').transaction(state => {
            if (!state) {
                return {
                    board: ["", "", "", "", "", "", "", "", ""],
                    turn: "X",
                    winner: null
                };
            }
            return state;
        });
    }
}

// --- Logic & Listeners ---

function setupListeners() {
    // Listen for Game State
    gameRef.child('state').on('value', (snapshot) => {
        const state = snapshot.val();
        if (state) {
            renderBoard(state.board);
            updateStatus(state);
        }
    });

    // Listen for Board Clicks
    els.board.addEventListener('click', handleCellClick);
}

function handleCellClick(e) {
    if (playerRole === 'SPECTATOR') return;

    const cell = e.target;
    const index = cell.dataset.index;
    if (index === undefined) return;

    // We need current state to validate move
    gameRef.child('state').transaction((state) => {
        if (!state) return state; // Should trigger init
        if (state.winner) return state; // Game over
        if (state.turn !== playerRole) return; // Not your turn
        if (state.board[index] !== "") return; // Taken

        // Make Move
        state.board[index] = playerRole;

        // Check Win
        const win = checkWin(state.board);
        if (win) {
            state.winner = playerRole;
            state.winningLine = win;
        } else if (!state.board.includes("")) {
            state.winner = "DRAW";
        } else {
            // Switch Turn
            state.turn = playerRole === 'X' ? 'O' : 'X';
        }

        return state;
    });
}

function renderBoard(board) {
    els.cells.forEach((cell, i) => {
        cell.className = 'cell'; // Reset
        const val = board[i];
        if (val) {
            cell.classList.add(val.toLowerCase());
            cell.classList.add('taken');
            cell.textContent = val;
        } else {
            cell.textContent = '';
        }
    });
}

function updateStatus(state) {
    // Win/Lose/Draw
    if (state.winner) {
        els.result.classList.remove('hidden');
        if (state.winner === 'DRAW') {
            els.resultMsg.textContent = "It's a Draw!";
            els.turn.textContent = "Game Over";
        } else {
            if (state.winner === playerRole) {
                els.resultMsg.textContent = "You Won! 🎉";
            } else if (playerRole === 'SPECTATOR') {
                els.resultMsg.textContent = `Player ${state.winner} Won!`;
            } else {
                els.resultMsg.textContent = "You Lost 😔";
            }
            els.turn.textContent = `Winner: ${state.winner}`;

            // Highlight winning cells
            if (state.winningLine) {
                state.winningLine.forEach(idx => {
                    els.cells[idx].classList.add('win');
                });
            }
        }
    } else {
        els.result.classList.add('hidden');
        if (state.turn === playerRole) {
            els.turn.textContent = "Your Turn";
            els.turn.style.color = "var(--success)";
        } else {
            els.turn.textContent = `Waiting for ${state.turn}...`;
            els.turn.style.color = "#888";
        }
    }
}

function restartGame() {
    gameRef.child('state').set({
        board: ["", "", "", "", "", "", "", "", ""],
        turn: "X", // X always starts new game? Or loser starts? Let's stick to X.
        winner: null
    });
}

// --- Utils ---

function checkWin(board) {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    for (const line of lines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return line;
        }
    }
    return null;
}

function getOrSetPlayerId() {
    let id = sessionStorage.getItem('playerId');
    if (!id) {
        id = 'player-' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('playerId', id);
    }
    return id;
}

function getGameIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    let id = params.get('game');
    if (!id) {
        id = Math.random().toString(36).substr(2, 6);
        // Update URL without reload
        const newUrl = window.location.pathname + '?game=' + id;
        window.history.replaceState({ path: newUrl }, '', newUrl);
    }
    return id;
}

// Start
init();
