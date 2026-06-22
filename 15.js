document.addEventListener('DOMContentLoaded', function() {

    // ----- عناصر الشاشة -----
    const setupScreen = document.getElementById('setupScreen');
    const gameScreen = document.getElementById('gameScreen');
    const startBtn = document.getElementById('startGameBtn');
    const p1Input = document.getElementById('player1Name');
    const p2Input = document.getElementById('player2Name');
    const p1NameDisplay = document.getElementById('p1NameDisplay');
    const p2NameDisplay = document.getElementById('p2NameDisplay');
    const p1ScoreSpan = document.getElementById('p1Score');
    const p2ScoreSpan = document.getElementById('p2Score');
    const status = document.getElementById('status');
    const board = document.getElementById('board');
    const nextRoundBtn = document.getElementById('nextRoundBtn');
    const resetGameBtn = document.getElementById('resetGameBtn');

    // ----- متغيرات اللعبة -----
    let players = {};
    let currentPlayerId = 1; // 1 أو 2
    let boardState = ['', '', '', '', '', '', '', '', ''];
    let gameActive = false;
    let p1Score = 0;
    let p2Score = 0;

    const winPatterns = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];

    // ----- دوال العرض -----
    function renderBoard() {
        board.innerHTML = '';
        boardState.forEach((value, index) => {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = index;
            if (value === 'X') cell.classList.add('x');
            else if (value === 'O') cell.classList.add('o');
            cell.textContent = value;
            cell.addEventListener('click', () => handleCellClick(index));
            board.appendChild(cell);
        });
    }

    function updateUI() {
        // تحديث أسماء اللاعبين
        p1NameDisplay.textContent = players[1]?.name || 'P1';
        p2NameDisplay.textContent = players[2]?.name || 'P2';
        // تحديث النقاط
        p1ScoreSpan.textContent = p1Score;
        p2ScoreSpan.textContent = p2Score;
        // تحديث الحالة (دور مين)
        if (gameActive) {
            const symbol = currentPlayerId === 1 ? 'X' : 'O';
            const name =` players[currentPlayerId]?.name || Player ${currentPlayerId}`;
            status.textContent = `${name}'s Turn (${symbol})`;
            status.style.color = currentPlayerId === 1 ? '#f97316' : '#4ade80';
        }
    }

    // ----- منطق اللعبة -----
    function handleCellClick(index) {
        if (!gameActive) return;
        if (boardState[index] !== '') return;

        // وضع العلامة
        const symbol = currentPlayerId === 1 ? 'X' : 'O';
        boardState[index] = symbol;
        renderBoard();

        // التحقق من الفوز
        const winner = checkWinner();
        if (winner) {
            gameActive = false;
            const winnerName = `players[winner]?.name || Player ${winner}`;
            status.textContent = `🏆 ${winnerName} Wins! 🎉`;
            status.style.color = '#fbbf24';
            highlightWinner(winner);
            // تحديث النقاط
            if (winner === 1) {
                p1Score++;
                p1ScoreSpan.textContent = p1Score;
            } else {
                p2Score++;
                p2ScoreSpan.textContent = p2Score;
            }
            return;
        }

        // التحقق من التعادل
        if (!boardState.includes('')) {
            gameActive = false;
            status.textContent = "🤝 It's a Draw!";
            status.style.color = '#a88b7a';
            return;
        }

        // تبديل الدور
        currentPlayerId = currentPlayerId === 1 ? 2 : 1;
        updateUI();
    }

    function checkWinner() {
        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
                // بترجع رقم اللاعب الفائز (1 لو X، 2 لو O)
                return boardState[a] === 'X' ? 1 : 2;
            }
        }
        return null;
    }
function highlightWinner(winnerId) {
        const symbol = winnerId === 1 ? 'X' : 'O';
        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (boardState[a] === symbol && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
                const cells = document.querySelectorAll('.cell');
                cells[a].classList.add('win');
                cells[b].classList.add('win');
                cells[c].classList.add('win');
                return;
            }
        }
    }

    // ----- إدارة الجولات -----
    function startNewRound() {
        boardState = ['', '', '', '', '', '', '', '', ''];
        gameActive = true;
        currentPlayerId = 1; // X يبدأ أولاً
        renderBoard();
        updateUI();
        // إزالة أي تأثيرات فوز سابقة من الـ UI (الكلاس win)
        document.querySelectorAll('.cell').forEach(c => c.classList.remove('win'));
    }

    function resetFullGame() {
        p1Score = 0;
        p2Score = 0;
        startNewRound();
    }

    // ----- بدء اللعبة من شاشة الإعداد -----
    function initGame() {
        const name1 = p1Input.value.trim() || 'Player 1';
        const name2 = p2Input.value.trim() || 'Player 2';
        players = {
            1: { name: name1, symbol: 'X' },
            2: { name: name2, symbol: 'O' }
        };
        // إخفاء شاشة الإعداد وإظهار اللعبة
        setupScreen.style.display = 'none';
        gameScreen.style.display = 'block';
        // بدأ الجولة الأولى
        startNewRound();
    }

    // ----- مستمعات الأحداث -----
    startBtn.addEventListener('click', initGame);
    nextRoundBtn.addEventListener('click', startNewRound);
    resetGameBtn.addEventListener('click', resetFullGame);

    // السماح بالضغط على Enter في حقول الإدخال
    p1Input.addEventListener('keypress', (e) => { if (e.key === 'Enter') initGame(); });
    p2Input.addEventListener('keypress', (e) => { if (e.key === 'Enter') initGame(); });

    const aiBtn = document.getElementById('aiBtn');
let isAIMode = false;

function getAIMove() {
    for (let i = 0; i < 9; i++) {
        if (boardState[i] === '') {
            boardState[i] = 'O';
            if (checkWinner() === 2) {
                boardState[i] = '';
                return i;
            }
            boardState[i] = '';
        }
    }
    for (let i = 0; i < 9; i++) {
        if (boardState[i] === '') {
            boardState[i] = 'X';
            if (checkWinner() === 1) {
                boardState[i] = '';
                return i;
            }
            boardState[i] = '';
        }
    }
    const empty = boardState.map((v, i) => v === '' ? i : null).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}

aiBtn.addEventListener('click', function() {
    isAIMode = !isAIMode;
    aiBtn.textContent = isAIMode ? 'AI: ON' : 'Play vs Computer';
    resetFullGame();
});

const originalHandleCellClick = handleCellClick;
handleCellClick = function(index) {
    originalHandleCellClick(index);
    if (isAIMode && gameActive && currentPlayerId === 2) {
        setTimeout(() => {
            const move = getAIMove();
            if (move !== undefined) {
                const cell = document.querySelector(`.cell[data-index="${move}"]`);
                if (cell) cell.click();
            }
        }, 300);
    }
};

});
