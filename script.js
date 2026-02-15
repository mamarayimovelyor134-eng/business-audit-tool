// Application State
const state = {
    currentStep: 0,
    answers: {},
    totalSteps: 9
};

// DOM Elements
const views = {
    welcome: document.getElementById('welcome-view'),
    wizard: document.getElementById('wizard-view'),
    report: document.getElementById('report-view')
};

let dom = {}; // Populated in init to ensure elements exist

// Question Logic (Based on User Request)
const questions = [
    {
        id: 'isBusinessOwner',
        text: "Siz biznes egasimisiz?",
        type: 'choice',
        options: [
            { label: "Ha, biznes egasiman", value: true },
            { label: "Yo'q, menejerman", value: false }
        ]
    },
    {
        id: 'hasCRM',
        text: "Sizda CRM tizimi mavjudmi?",
        type: 'choice',
        options: [
            { label: "Ha, mavjud", value: true },
            { label: "Yo'q", value: false }
        ]
    },
    {
        id: 'hasSalesTeam',
        text: "Alohida sotuv bo'limi (Menejerlar) bormi?",
        type: 'choice',
        options: [
            { label: "Ha, bor", value: true },
            { label: "Yo'q, o'zim sotaman", value: false }
        ]
    },
    {
        id: 'socialStatus',
        text: "Ijtimoiy tarmoqlaringiz holati? (Upakovka)",
        type: 'choice',
        options: [
            { label: "Zo'r (Doimiy yuritiladi)", value: 'high' },
            { label: "O'rtacha", value: 'medium' },
            { label: "Yomon / Yo'q", value: 'low' }
        ]
    },
    {
        id: 'niche',
        text: "Biznesingiz qaysi sohada?",
        type: 'text',
        placeholder: "Masalan: O'quv markazi, Kiyim do'koni..."
    },
    {
        id: 'adPlatform',
        text: "Asosiy reklama platformangiz?",
        type: 'choice',
        options: [
            { label: "Instagram / Facebook", value: 'insta' },
            { label: "Telegram", value: 'tg' },
            { label: "Google / YouTube", value: 'google' },
            { label: "Boshqa / Yo'q", value: 'other' }
        ]
    },
    {
        id: 'incomeGoal',
        text: "Oylik DAROMAD maqsadingiz? ($ da)",
        type: 'number',
        placeholder: "10000"
    },
    {
        id: 'avgCheck',
        text: "O'rtacha chek qancha? ($ da)",
        type: 'number',
        placeholder: "60"
    },
    {
        id: 'conversion',
        text: "Sotuv konversiyasi necha foiz?",
        type: 'number',
        placeholder: "30"
    }
];

// Initialize
function init() {
    dom = {
        questionContainer: document.getElementById('question-container'),
        nextBtn: document.getElementById('next-btn'),
        prevBtn: document.getElementById('prev-btn'),
        progressBar: document.getElementById('progress-bar'),
        currentStepNum: document.getElementById('current-step-num'),
        totalStepsNum: document.getElementById('total-steps'),
        startBtn: document.getElementById('start-btn')
    };

    dom.totalStepsNum.textContent = questions.length;

    dom.startBtn.addEventListener('click', () => switchView('wizard'));

    dom.nextBtn.addEventListener('click', nextStep);
    dom.prevBtn.addEventListener('click', prevStep);
}

function switchView(viewName) {
    Object.values(views).forEach(el => {
        el.classList.remove('active');
        setTimeout(() => el.classList.add('hidden'), 300); // Wait for transition
    });

    // Small timeout to allow previous view to hide visually
    setTimeout(() => {
        Object.values(views).forEach(el => el.classList.add('hidden')); // Force hide all

        const target = views[viewName];
        target.classList.remove('hidden');
        // Small delay to allow display:block to apply before opacity transition
        setTimeout(() => target.classList.add('active'), 50);

        if (viewName === 'wizard') renderStep();
    }, 300);
}

function renderStep() {
    const q = questions[state.currentStep];

    // Update Progress
    const progress = ((state.currentStep + 1) / questions.length) * 100;
    dom.progressBar.style.width = `${progress}%`;
    dom.currentStepNum.textContent = state.currentStep + 1;

    // Reset Container
    dom.questionContainer.innerHTML = `
        <h2>${q.text}</h2>
        <div class="input-group" id="input-group"></div>
    `;

    const group = document.getElementById('input-group');
    dom.nextBtn.disabled = true; // Disable until input flow

    if (q.type === 'choice') {
        q.options.forEach(opt => {
            const card = document.createElement('div');
            card.className = 'option-card';
            // Check if already selected (for back navigation)
            if (state.answers[q.id] === opt.value) {
                card.classList.add('selected');
                dom.nextBtn.disabled = false;
            }

            card.innerHTML = `
                <div class="radio-circle">
                    ${state.answers[q.id] === opt.value ? '<i data-lucide="check-circle"></i>' : '<i data-lucide="circle"></i>'}
                </div>
                <span>${opt.label}</span>
            `;

            card.onclick = () => {
                state.answers[q.id] = opt.value;
                // Visual update
                document.querySelectorAll('.option-card').forEach(c => {
                    c.classList.remove('selected');
                    c.querySelector('.radio-circle').innerHTML = '<i data-lucide="circle"></i>';
                });
                card.classList.add('selected');
                card.querySelector('.radio-circle').innerHTML = '<i data-lucide="check-circle"></i>';

                dom.nextBtn.disabled = false;
                lucide.createIcons();

                // Auto advance for better UX on choice
                setTimeout(nextStep, 400);
            };

            group.appendChild(card);
        });
    } else {
        const input = document.createElement('input');
        input.type = q.type === 'number' ? 'number' : 'text';
        input.className = 'form-input';
        input.placeholder = q.placeholder || '';
        input.value = state.answers[q.id] || '';

        // Enable next if already filled (back nav)
        if (input.value) dom.nextBtn.disabled = false;

        input.oninput = (e) => {
            state.answers[q.id] = e.target.value;
            dom.nextBtn.disabled = e.target.value.trim() === '';
        };

        // Allow Enter key
        input.onkeydown = (e) => {
            if (e.key === 'Enter' && !dom.nextBtn.disabled) nextStep();
        };

        group.appendChild(input);

        // Focus input
        setTimeout(() => input.focus(), 100);
    }

    // Back button visibility
    if (state.currentStep > 0) {
        dom.prevBtn.classList.remove('hidden');
    } else {
        dom.prevBtn.classList.add('hidden');
    }

    lucide.createIcons();
}

function nextStep() {
    if (state.currentStep < questions.length - 1) {
        state.currentStep++;
        renderStep();
    } else {
        calculateAndShowReport();
    }
}

function prevStep() {
    if (state.currentStep > 0) {
        state.currentStep--;
        renderStep();
    }
}

function formatMoney(num) {
    return '$' + Math.floor(num).toLocaleString();
}

function calculateAndShowReport() {
    try {
        // 1. Get Values
        const goal = parseFloat(state.answers.incomeGoal) || 0;
        const check = parseFloat(state.answers.avgCheck) || 1; // avoid div by 0
        const conv = parseFloat(state.answers.conversion) || 1; // avoid div by 0

        // 2. Core Math
        const neededClients = Math.ceil(goal / check);
        const neededLeads = Math.ceil(neededClients / (conv / 100)); // e.g. 167 / 0.3

        // Budget
        const cplMin = 0.8;
        const cplOpt = 1.5;
        let budgetMin = neededLeads * cplMin; // Minimal budget
        let budgetOpt = neededLeads * cplOpt; // Optimal budget

        // 3. Risk & Penalty Logic
        let riskScore = 0; // 0-3
        const recommendations = [];

        if (state.answers.hasCRM === false) {
            riskScore++;
            recommendations.push("CRM tizimi (AmoCRM/Bitrix24) o'rnating. Bu lidlar yo'qolishini oldini oladi va nazoratni kuchaytiradi.");
        }

        if (state.answers.hasSalesTeam === false) {
            riskScore++;
            recommendations.push("Sotuv menejeri yollang. 500+ lidni bir o'zingiz sifatli qayta ishlash imkonsiz.");
        }

        if (state.answers.socialStatus === 'low' || state.answers.socialStatus === 'medium') {
            riskScore += (state.answers.socialStatus === 'low' ? 1 : 0);
            recommendations.push("Ijtimoiy tarmoqlardagi 'Upakovka'ni kuchaytiring. Ishonchli brend reklamasi arzonroq tushadi.");
        }

        // 4. Update DOM
        document.getElementById('res-income').textContent = formatMoney(goal);
        document.getElementById('res-clients').textContent = neededClients + " ta";
        document.getElementById('res-leads').textContent = neededLeads + " ta";

        document.getElementById('res-budget-min').textContent = formatMoney(budgetMin);
        document.getElementById('res-budget-opt').textContent = formatMoney(budgetOpt);

        // Risk UI
        const riskEl = document.getElementById('risk-level');
        const riskDesc = document.getElementById('risk-desc');
        const riskIcon = document.getElementById('risk-icon');
        const riskCard = document.getElementById('risk-card');

        // Reset classes
        riskCard.className = 'risk-card';

        if (riskScore >= 2) {
            riskEl.textContent = "🔴 Yuqori";
            riskEl.style.color = "#ef4444"; // Red
            riskDesc.textContent = "Sizda muhim tizimlar (CRM/Sotuv) mavjud emas. Reklama byudjeti samarasiz sarflanishi xavfi katta.";
            riskCard.style.background = "rgba(239, 68, 68, 0.1)";
            riskCard.style.borderColor = "rgba(239, 68, 68, 0.3)";
        } else if (riskScore === 1) {
            riskEl.textContent = "🟡 O'rta";
            riskEl.style.color = "#fbbf24"; // Amber
            riskDesc.textContent = "Biznesingizda ba'zi tizimlar yetishmayapti. Samaradorlikni oshirish uchun tavsiyalarga amal qiling.";
            riskCard.style.background = "rgba(251, 191, 36, 0.1)";
            riskCard.style.borderColor = "rgba(251, 191, 36, 0.3)";
        } else {
            riskEl.textContent = "🟢 Past";
            riskEl.style.color = "#10b981"; // Emerald
            riskIcon.setAttribute('data-lucide', 'shield-check');
            riskDesc.textContent = "Tabriklaymiz! Sizning biznesingiz marketingga tayyor.";
            riskCard.style.background = "rgba(16, 185, 129, 0.1)";
            riskCard.style.borderColor = "rgba(16, 185, 129, 0.3)";
        }

        // Populate Recommendations
        const recList = document.getElementById('rec-list');
        recList.innerHTML = '';

        recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.textContent = rec;
            recList.appendChild(li);
        });

        // Default rec if none
        if (recommendations.length === 0) {
            const li = document.createElement('li');
            li.textContent = "Barchasi ajoyib! O'sishda davom eting.";
            recList.appendChild(li);
        }

        // --- CHART LOGIC ---
        const ctx = document.getElementById('growthChart').getContext('2d');

        // Calculate "Projected" vs "Target"
        let projectionFactor = 1;
        if (riskScore >= 2) projectionFactor = 0.6; // High risk = 40% loss
        else if (riskScore === 1) projectionFactor = 0.8; // Medium risk = 20% loss
        else projectionFactor = 1.05; // Growth potential

        const projectedIncome = goal * projectionFactor;

        // Destroy existing chart if any
        if (window.myAuditChart) {
            window.myAuditChart.destroy();
        }

        // Must register the plugin if using Chart.js > 3 globally or locally
        Chart.register(ChartDataLabels);

        window.myAuditChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Hozirgi Holat (Kutilma)', 'Maqsad (Ideal Tizim)'],
                datasets: [{
                    label: 'Oylik Daromad ($)',
                    data: [projectedIncome, goal],
                    backgroundColor: [
                        riskScore >= 2 ? 'rgba(239, 68, 68, 0.8)' : (riskScore === 1 ? 'rgba(251, 191, 36, 0.8)' : 'rgba(16, 185, 129, 0.8)'),
                        'rgba(99, 102, 241, 0.8)'
                    ],
                    borderColor: [
                        riskScore >= 2 ? 'rgba(239, 68, 68, 1)' : (riskScore === 1 ? 'rgba(251, 191, 36, 1)' : 'rgba(16, 185, 129, 1)'),
                        'rgba(99, 102, 241, 1)'
                    ],
                    borderWidth: 1,
                    borderRadius: 8,
                    barPercentage: 0.6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 30 // Extra padding for labels
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: false // disable tooltip since we show labels
                    },
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        color: '#f8fafc',
                        font: {
                            weight: 'bold',
                            size: 14,
                            family: 'Outfit'
                        },
                        formatter: function (value) {
                            return '$' + Math.round(value).toLocaleString();
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: {
                            color: '#94a3b8',
                            callback: function (value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#f8fafc', font: { family: 'Outfit', size: 14 } }
                    }
                }
            }
        });

        switchView('report');
        lucide.createIcons();
    } catch (e) {
        console.error("Calculation Error", e);
        alert("Xatolik yuz berdi. Iltimos barcha maydonlarni to'g'ri to'ldiring.");
    }
}

// Start
document.addEventListener('DOMContentLoaded', init);
