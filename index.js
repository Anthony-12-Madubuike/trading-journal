 // File input display logic
        const setupImageInput = document.getElementById('setupImage');
        const fileNameSpan = document.getElementById('fileName');
        setupImageInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                fileNameSpan.textContent = this.files[0].name;
            } else {
                fileNameSpan.textContent = 'No file chosen';
            }
        });
        const form = document.getElementById('tradeForm');
        const journal = document.getElementById('journal').querySelector('tbody');
        let trades = JSON.parse(localStorage.getItem('trades') || '[]');

        function renderTrades() {
            journal.innerHTML = '';
            let totalPL = 0;
            let winCount = 0;
            let pipSum = 0;
            trades.forEach((trade, idx) => {
                const row = document.createElement('tr');
                // Determine pip size: 0.01 for JPY pairs, else 0.0001
                const isJPY = /JPY$/i.test(trade.symbol);
                const pipSize = isJPY ? 0.01 : 0.0001;
                // Calculate pip move
                let pipMove = ((trade.exit - trade.entry) / pipSize) * (trade.direction === 'Buy' ? 1 : -1);
                // Calculate pip value per lot (1 lot = $10 per pip)
                let pipValue = 10 * trade.lotsize;
                // Calculate P/L
                let pl = pipMove * pipValue;
                totalPL += pl;
                pipSum += pipMove;
                if (pl > 0) winCount++;
                row.innerHTML = `
                    <td>${trade.date}</td>
                    <td>${trade.symbol}</td>
                    <td>${trade.direction}</td>
                    <td>${trade.entry}</td>
                    <td>${trade.exit}</td>
                    <td>${trade.lotsize !== undefined ? trade.lotsize : ''}</td>
                    <td>${pipMove.toFixed(2)}</td>
                    <td class="${pl >= 0 ? 'profit' : 'loss'}">${pl.toFixed(2)}</td>
                    <td>${trade.setupImage ? `<img src="${trade.setupImage}" alt="Setup" class="setup-img-thumb" data-img="${trade.setupImage}">` : ''}</td>
                    <td><button data-idx="${idx}" class="delete-btn">Delete</button></td>
                `;
                row.style.animation = 'rowFadeIn 0.7s cubic-bezier(.68,-0.55,.27,1.55)';
                row.style.opacity = 0;
                setTimeout(() => { row.style.opacity = 1; }, 10 + idx * 40);
                journal.appendChild(row);
            });
            // Summary stats
            const tradeCount = trades.length;
            const winRate = tradeCount ? (winCount / tradeCount * 100).toFixed(1) : '0.0';
            const avgPL = tradeCount ? (totalPL / tradeCount).toFixed(2) : '0.00';
            document.getElementById('summaryStats').innerHTML =
                `<span>Total P/L:  $<b style='color:${totalPL >= 0 ? '#388e3c' : '#d32f2f'}'>${totalPL.toFixed(2)}</b></span> &nbsp; | &nbsp; ` +
                `<span>Win Rate: <b>${winRate}%</b></span> &nbsp; | &nbsp; ` +
                `<span>Average P/L: <b>${avgPL}</b></span>`;
            // Add delete event listeners
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const idx = parseInt(this.getAttribute('data-idx'), 10);
                    trades.splice(idx, 1);
                    localStorage.setItem('trades', JSON.stringify(trades));
                    renderTrades();
                });
            });
            // Add image click event listeners
            document.querySelectorAll('.setup-img-thumb').forEach(img => {
                img.addEventListener('click', function() {
                    document.getElementById('modalImg').src = this.getAttribute('data-img');
                    document.getElementById('imgModal').classList.add('active');
                });
            });
        }

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const setupImageInput = document.getElementById('setupImage');
            const addTrade = (imageData) => {
                const trade = {
                    date: document.getElementById('date').value,
                    symbol: document.getElementById('symbol').value.toUpperCase(),
                    direction: document.getElementById('direction').value,
                    entry: parseFloat(document.getElementById('entry').value),
                    exit: parseFloat(document.getElementById('exit').value),
                    // size removed
                    lotsize: parseFloat(document.getElementById('lotsize').value),
                    setupImage: imageData || ''
                };
                trades.push(trade);
                localStorage.setItem('trades', JSON.stringify(trades));
                renderTrades();
                form.reset();
            };
            if (setupImageInput.files && setupImageInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    addTrade(e.target.result);
                };
                reader.readAsDataURL(setupImageInput.files[0]);
            } else {
                addTrade();
            }
        });

        // Theme toggle logic
        const themeToggle = document.getElementById('themeToggle');
        function setTheme(theme) {
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
            themeToggle.innerHTML = theme === 'dark' ? '☀️' : '🌙';
        }
        themeToggle.addEventListener('click', () => {
            const current = document.body.getAttribute('data-theme') || 'light';
            setTheme(current === 'light' ? 'dark' : 'light');
        });
        // On load, set theme from localStorage or system
        (function() {
            const saved = localStorage.getItem('theme');
            if (saved) setTheme(saved);
            else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');
            else setTheme('light');
        })();

        // Modal logic
        const imgModal = document.getElementById('imgModal');
        const closeModal = document.getElementById('closeModal');
        closeModal.addEventListener('click', () => {
            imgModal.classList.remove('active');
            document.getElementById('modalImg').src = '';
        });
        imgModal.addEventListener('click', (e) => {
            if (e.target === imgModal) {
                imgModal.classList.remove('active');
                document.getElementById('modalImg').src = '';
            }
        });

        // Initial render
        renderTrades();