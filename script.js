// ========================================
// Kakeibo
// 家計簿アプリ 完成版
// ========================================


// データ
let transactions = loadTransactions();
let budgets = loadBudgets();
let currentType = "expense";
let editingId = null;
let displayDate = new Date();
let categoryChart = null;
let monthlyChart = null;

// HTML要素
const transactionForm =
    document.getElementById("transactionForm");
const amountInput =document.getElementById("amount");
const categoryInput =document.getElementById("category");
const dateInput =document.getElementById("date");
const memoInput = document.getElementById("memo");
const transactionContainer =document.getElementById("transactionContainer");
const categoryContainer =document.getElementById("categoryContainer");
const incomeTotal = document.getElementById("incomeTotal");
const expenseTotal = document.getElementById("expenseTotal");
const balanceTotal = document.getElementById("balanceTotal");
const currentMonthElement = document.getElementById("currentMonth");
const expenseButton =
    document.getElementById("expenseButton");
const incomeButton =
    document.getElementById("incomeButton");
const filterType =
    document.getElementById("filterType");
const searchInput =
    document.getElementById("searchInput");
const formTitle =
    document.getElementById("formTitle");

const submitButton =
    document.getElementById("submitButton");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const budgetAmount =
    document.getElementById("budgetAmount");

const budgetRemaining =
    document.getElementById("budgetRemaining");

const budgetProgress =
    document.getElementById("budgetProgress");

const budgetMessage =
    document.getElementById("budgetMessage");

const budgetModal =
    document.getElementById("budgetModal");

const budgetInput =
    document.getElementById("budgetInput");

const setBudgetButton =
    document.getElementById("setBudgetButton");

const closeModalButton =
    document.getElementById("closeModalButton");

const saveBudgetButton =
    document.getElementById("saveBudgetButton");

const previousMonthButton =
    document.getElementById("previousMonth");

const nextMonthButton =
    document.getElementById("nextMonth");

const csvButton =
    document.getElementById("csvButton");

const themeButton =
    document.getElementById("themeButton");


// ========================================
// 初期化
// ========================================

initialize();


function initialize() {

    dateInput.value = getTodayString();

    loadTheme();

    renderAll();

}


// ========================================
// localStorage
// ========================================

function loadTransactions() {

    try {

        const saved =
            localStorage.getItem("kakeibo_transactions");

        return saved
            ? JSON.parse(saved)
            : [];

    } catch (error) {

        console.error(
            "取引データの読み込みに失敗しました。",
            error
        );

        return [];

    }

}


function saveTransactions() {

    localStorage.setItem(
        "kakeibo_transactions",
        JSON.stringify(transactions)
    );

}


function loadBudgets() {

    try {

        const saved =
            localStorage.getItem("kakeibo_budgets");

        return saved
            ? JSON.parse(saved)
            : {};

    } catch (error) {

        console.error(
            "予算データの読み込みに失敗しました。",
            error
        );

        return {};

    }

}


function saveBudgets() {

    localStorage.setItem(
        "kakeibo_budgets",
        JSON.stringify(budgets)
    );

}


// ========================================
// 日付
// ========================================

function getTodayString() {

    const now = new Date();

    const year =
        now.getFullYear();

    const month =
        String(now.getMonth() + 1)
            .padStart(2, "0");

    const day =
        String(now.getDate())
            .padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function getMonthKey(date) {

    const year =
        date.getFullYear();

    const month =
        String(date.getMonth() + 1)
            .padStart(2, "0");

    return `${year}-${month}`;

}


function getTransactionMonth(transaction) {

    return transaction.date.slice(0, 7);

}


function formatMonth(date) {

    return `${date.getFullYear()}年${
        date.getMonth() + 1
    }月`;

}


// ========================================
// 金額
// ========================================

function formatMoney(amount) {

    return `¥${Number(amount).toLocaleString()}`;

}


// ========================================
// HTMLエスケープ
// ========================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;

}


// ========================================
// 表示月
// ========================================

function renderCurrentMonth() {

    currentMonthElement.textContent =
        formatMonth(displayDate);

}


// ========================================
// 表示月の取引
// ========================================

function getCurrentMonthTransactions() {

    const monthKey =
        getMonthKey(displayDate);

    return transactions.filter(
        function (transaction) {

            return (
                getTransactionMonth(transaction)
                === monthKey
            );

        }
    );

}


// ========================================
// 支出 / 収入切り替え
// ========================================

expenseButton.addEventListener(
    "click",
    function () {

        currentType = "expense";

        expenseButton.classList.add("active");

        incomeButton.classList.remove("active");

    }
);


incomeButton.addEventListener(
    "click",
    function () {

        currentType = "income";

        incomeButton.classList.add("active");

        expenseButton.classList.remove("active");

    }
);


// ========================================
// 登録 / 編集
// ========================================

transactionForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const amount =
            Number(amountInput.value);

        const category =
            categoryInput.value;

        const date =
            dateInput.value;

        const memo =
            memoInput.value.trim();


        if (
            !amount ||
            amount <= 0 ||
            !category ||
            !date
        ) {

            alert(
                "金額・カテゴリ・日付を入力してください。"
            );

            return;

        }


        // 編集中

        if (editingId !== null) {

            const transaction =
                transactions.find(
                    function (item) {

                        return item.id === editingId;

                    }
                );


            if (transaction) {

                transaction.type =
                    currentType;

                transaction.amount =
                    amount;

                transaction.category =
                    category;

                transaction.date =
                    date;

                transaction.memo =
                    memo;

            }


            editingId = null;

            formTitle.textContent =
                "収支を登録";

            submitButton.textContent =
                "登録する";

            cancelEditButton.classList.add(
                "hidden"
            );

        }


        // 新規登録

        else {

            const transaction = {

                id:
                    Date.now(),

                type:
                    currentType,

                amount:
                    amount,

                category:
                    category,

                date:
                    date,

                memo:
                    memo

            };


            transactions.push(
                transaction
            );

        }


        saveTransactions();

        renderAll();

        resetForm();

    }
);


// ========================================
// フォームリセット
// ========================================

function resetForm() {

    transactionForm.reset();

    dateInput.value =
        getTodayString();

    currentType = "expense";

    expenseButton.classList.add("active");

    incomeButton.classList.remove("active");

    editingId = null;

    formTitle.textContent =
        "収支を登録";

    submitButton.textContent =
        "登録する";

    cancelEditButton.classList.add(
        "hidden"
    );

}


// ========================================
// 編集
// ========================================

function editTransaction(id) {

    const transaction =
        transactions.find(
            function (item) {

                return item.id === id;

            }
        );


    if (!transaction) {
        return;
    }


    editingId = id;

    currentType =
        transaction.type;

    amountInput.value =
        transaction.amount;

    categoryInput.value =
        transaction.category;

    dateInput.value =
        transaction.date;

    memoInput.value =
        transaction.memo;


    if (currentType === "expense") {

        expenseButton.classList.add("active");

        incomeButton.classList.remove("active");

    } else {

        incomeButton.classList.add("active");

        expenseButton.classList.remove("active");

    }


    formTitle.textContent =
        "収支を編集";

    submitButton.textContent =
        "更新する";

    cancelEditButton.classList.remove(
        "hidden"
    );


    window.scrollTo({

        top:
            document.querySelector(
                ".form-section"
            ).offsetTop - 20,

        behavior:
            "smooth"

    });

}


cancelEditButton.addEventListener(
    "click",
    function () {

        resetForm();

    }
);


// ========================================
// 削除
// ========================================

function deleteTransaction(id) {

    const transaction =
        transactions.find(
            function (item) {

                return item.id === id;

            }
        );


    if (!transaction) {
        return;
    }


    const confirmed =
        confirm(
            `${formatMoney(transaction.amount)}の取引を削除しますか？`
        );


    if (!confirmed) {
        return;
    }


    transactions =
        transactions.filter(
            function (item) {

                return item.id !== id;

            }
        );


    saveTransactions();

    renderAll();

}


// ========================================
// 履歴表示
// ========================================

function renderTransactions() {

    transactionContainer.innerHTML = "";


    let filtered =
        getCurrentMonthTransactions();


    // 種類フィルター

    if (filterType.value !== "all") {

        filtered =
            filtered.filter(
                function (transaction) {

                    return (
                        transaction.type
                        === filterType.value
                    );

                }
            );

    }


    // 検索

    const keyword =
        searchInput.value
            .trim()
            .toLowerCase();


    if (keyword) {

        filtered =
            filtered.filter(
                function (transaction) {

                    return (

                        transaction.category
                            .toLowerCase()
                            .includes(keyword)

                        ||

                        transaction.memo
                            .toLowerCase()
                            .includes(keyword)

                    );

                }
            );

    }


    // 新しい順

    filtered.sort(
        function (a, b) {

            if (a.date === b.date) {

                return b.id - a.id;

            }

            return b.date.localeCompare(a.date);

        }
    );


    if (filtered.length === 0) {

        transactionContainer.innerHTML = `
            <p class="empty-message">
                該当する履歴がありません
            </p>
        `;

        return;

    }


    filtered.forEach(
        function (transaction) {

            const item =
                document.createElement("div");

            item.className =
                "transaction-item";


            const sign =
                transaction.type === "income"
                    ? "+"
                    : "-";


            const typeClass =
                transaction.type === "income"
                    ? "income"
                    : "expense";


            item.innerHTML = `

                <div class="transaction-info">

                    <div class="transaction-main">

                        <span
                            class="transaction-amount ${typeClass}"
                        >
                            ${sign}${formatMoney(
                                transaction.amount
                            )}
                        </span>

                        <span class="transaction-category">
                            ${escapeHTML(
                                transaction.category
                            )}
                        </span>

                    </div>

                    <div class="transaction-date">
                        ${escapeHTML(
                            transaction.date
                        )}
                    </div>

                    <div class="transaction-memo">
                        ${escapeHTML(
                            transaction.memo
                        )}
                    </div>

                </div>

                <div class="transaction-actions">

                    <button
                        class="edit-button"
                        type="button"
                        data-action="edit"
                        data-id="${transaction.id}"
                    >
                        編集
                    </button>

                    <button
                        class="delete-button"
                        type="button"
                        data-action="delete"
                        data-id="${transaction.id}"
                    >
                        削除
                    </button>

                </div>

            `;


            transactionContainer.appendChild(
                item
            );

        }
    );

}


// ========================================
// 履歴ボタン
// ========================================

transactionContainer.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest("button");


        if (!button) {
            return;
        }


        const id =
            Number(button.dataset.id);


        if (
            button.dataset.action
            === "edit"
        ) {

            editTransaction(id);

        }


        if (
            button.dataset.action
            === "delete"
        ) {

            deleteTransaction(id);

        }

    }
);


// ========================================
// 検索・フィルター
// ========================================

searchInput.addEventListener(
    "input",
    function () {

        renderTransactions();

    }
);


filterType.addEventListener(
    "change",
    function () {

        renderTransactions();

    }
);


// ========================================
// 月の集計
// ========================================

function renderSummary() {

    const currentTransactions =
        getCurrentMonthTransactions();


    let income = 0;

    let expense = 0;


    currentTransactions.forEach(
        function (transaction) {

            if (
                transaction.type
                === "income"
            ) {

                income +=
                    transaction.amount;

            } else {

                expense +=
                    transaction.amount;

            }

        }
    );


    const balance =
        income - expense;


    incomeTotal.textContent =
        formatMoney(income);

    expenseTotal.textContent =
        formatMoney(expense);

    balanceTotal.textContent =
        formatMoney(balance);


    if (balance < 0) {

        balanceTotal.classList.add(
            "expense"
        );

    } else {

        balanceTotal.classList.remove(
            "expense"
        );

    }

}


// ========================================
// カテゴリ集計
// ========================================

function getCategoryTotals() {

    const totals = {};

    const currentTransactions =
        getCurrentMonthTransactions();


    currentTransactions.forEach(
        function (transaction) {

            if (
                transaction.type
                !== "expense"
            ) {

                return;

            }


            const category =
                transaction.category;


            if (!totals[category]) {

                totals[category] = 0;

            }


            totals[category] +=
                transaction.amount;

        }
    );


    return totals;

}


// ========================================
// カテゴリ表示
// ========================================

function renderCategories() {

    categoryContainer.innerHTML = "";


    const totals =
        getCategoryTotals();


    const categories =
        Object.entries(totals);


    if (categories.length === 0) {

        categoryContainer.innerHTML = `
            <p class="empty-message">
                データがありません
            </p>
        `;

        return;

    }


    categories.sort(
        function (a, b) {

            return b[1] - a[1];

        }
    );


    const maxAmount =
        categories[0][1];


    categories.forEach(
        function ([category, amount]) {

            const percentage =
                (amount / maxAmount) * 100;


            const item =
                document.createElement("div");

            item.className =
                "category-item";


            item.innerHTML = `

                <div class="category-header">

                    <span class="category-name">
                        ${escapeHTML(category)}
                    </span>

                    <span class="category-amount">
                        ${formatMoney(amount)}
                    </span>

                </div>

                <div class="category-bar">

                    <div
                        class="category-progress"
                        style="width: ${percentage}%"
                    ></div>

                </div>

            `;


            categoryContainer.appendChild(
                item
            );

        }
    );

}


// ========================================
// 予算
// ========================================

function getCurrentBudget() {

    const monthKey =
        getMonthKey(displayDate);

    return Number(
        budgets[monthKey] || 0
    );

}


setBudgetButton.addEventListener(
    "click",
    function () {

        budgetInput.value =
            getCurrentBudget() || "";

        budgetModal.classList.remove(
            "hidden"
        );

        budgetInput.focus();

    }
);


closeModalButton.addEventListener(
    "click",
    function () {

        budgetModal.classList.add(
            "hidden"
        );

    }
);


budgetModal.addEventListener(
    "click",
    function (event) {

        if (
            event.target === budgetModal
        ) {

            budgetModal.classList.add(
                "hidden"
            );

        }

    }
);


saveBudgetButton.addEventListener(
    "click",
    function () {

        const amount =
            Number(budgetInput.value);


        if (
            Number.isNaN(amount)
            || amount < 0
        ) {

            alert(
                "正しい予算金額を入力してください。"
            );

            return;

        }


        const monthKey =
            getMonthKey(displayDate);


        budgets[monthKey] =
            amount;


        saveBudgets();

        budgetModal.classList.add(
            "hidden"
        );

        renderBudget();

    }
);


function renderBudget() {

    const budget =
        getCurrentBudget();


    const currentTransactions =
        getCurrentMonthTransactions();


    let expense = 0;


    currentTransactions.forEach(
        function (transaction) {

            if (
                transaction.type
                === "expense"
            ) {

                expense +=
                    transaction.amount;

            }

        }
    );


    budgetAmount.textContent =
        formatMoney(budget);


    if (budget === 0) {

        budgetRemaining.textContent =
            "¥0";

        budgetProgress.style.width =
            "0%";

        budgetMessage.textContent =
            "予算が設定されていません";

        return;

    }


    const remaining =
        budget - expense;


    budgetRemaining.textContent =
        formatMoney(remaining);


    const percentage =
        Math.min(
            (expense / budget) * 100,
            100
        );


    budgetProgress.style.width =
        `${percentage}%`;


    if (remaining < 0) {

        budgetMessage.textContent =
            `予算を${formatMoney(
                Math.abs(remaining)
            )}超えています`;

    } else {

        budgetMessage.textContent =
            `予算の${Math.round(
                percentage
            )}%を使用しています`;

    }

}


// ========================================
// 月移動
// ========================================

previousMonthButton.addEventListener(
    "click",
    function () {

        displayDate.setMonth(
            displayDate.getMonth() - 1
        );

        renderAll();

    }
);


nextMonthButton.addEventListener(
    "click",
    function () {

        displayDate.setMonth(
            displayDate.getMonth() + 1
        );

        renderAll();

    }
);


// ========================================
// Chart.js
// ========================================

function renderCategoryChart() {

    const ctx =
        document.getElementById(
            "categoryChart"
        );


    const totals =
        getCategoryTotals();


    const labels =
        Object.keys(totals);


    const data =
        Object.values(totals);


    if (categoryChart) {

        categoryChart.destroy();

    }


    categoryChart =
        new Chart(
            ctx,
            {

                type: "doughnut",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            data: data,

                            borderWidth: 0

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom"

                        }

                    }

                }

            }
        );

}


function renderMonthlyChart() {

    const ctx =
        document.getElementById(
            "monthlyChart"
        );


    const year =
        displayDate.getFullYear();


    const labels = [];

    const data = [];


    for (
        let month = 1;
        month <= 12;
        month++
    ) {

        const monthKey =
            `${year}-${String(month)
                .padStart(2, "0")}`;


        labels.push(
            `${month}月`
        );


        const total =
            transactions
                .filter(
                    function (transaction) {

                        return (
                            getTransactionMonth(
                                transaction
                            )
                            === monthKey
                            &&
                            transaction.type
                            === "expense"
                        );

                    }
                )
                .reduce(
                    function (
                        sum,
                        transaction
                    ) {

                        return (
                            sum +
                            transaction.amount
                        );

                    },
                    0
                );


        data.push(total);

    }


    if (monthlyChart) {

        monthlyChart.destroy();

    }


    monthlyChart =
        new Chart(
            ctx,
            {

                type: "bar",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label: "支出",

                            data: data,

                            borderWidth: 1

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            beginAtZero: true

                        }

                    }

                }

            }
        );

}


// ========================================
// CSV出力
// ========================================

csvButton.addEventListener(
    "click",
    function () {

        const currentTransactions =
            getCurrentMonthTransactions();


        if (
            currentTransactions.length
            === 0
        ) {

            alert(
                "出力するデータがありません。"
            );

            return;

        }


        const header = [
            "日付",
            "種類",
            "カテゴリ",
            "金額",
            "メモ"
        ];


        const rows =
            currentTransactions.map(
                function (transaction) {

                    return [

                        transaction.date,

                        transaction.type
                            === "income"
                            ? "収入"
                            : "支出",

                        transaction.category,

                        transaction.amount,

                        transaction.memo

                    ];

                }
            );


        const csv =
            [header, ...rows]
                .map(
                    function (row) {

                        return row
                            .map(
                                function (value) {

                                    return `"${String(
                                        value
                                    ).replace(
                                        /"/g,
                                        '""'
                                    )}"`;

                                }
                            )
                            .join(",");

                    }
                )
                .join("\n");


        const blob =
            new Blob(
                [
                    "\uFEFF" + csv
                ],
                {
                    type:
                        "text/csv;charset=utf-8;"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href = url;

        link.download =
            `kakeibo_${getMonthKey(
                displayDate
            )}.csv`;


        link.click();


        URL.revokeObjectURL(url);

    }
);


// ========================================
// ダークモード
// ========================================

themeButton.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "dark"
        );


        const isDark =
            document.body.classList.contains(
                "dark"
            );


        localStorage.setItem(
            "kakeibo_theme",
            isDark
                ? "dark"
                : "light"
        );


        themeButton.textContent =
            isDark
                ? "☀️"
                : "🌙";

    }
);


function loadTheme() {

    const theme =
        localStorage.getItem(
            "kakeibo_theme"
        );


    if (theme === "dark") {

        document.body.classList.add(
            "dark"
        );

        themeButton.textContent =
            "☀️";

    }

}

// 全体更新
function renderAll() {
    renderCurrentMonth();
    renderSummary();
    renderBudget();
    renderTransactions();
    renderCategories();
    renderCategoryChart();
    renderMonthlyChart();
}