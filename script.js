// ======================================
// EXPENSE TRACKER
// ======================================


// DOM Elements

const transactionForm =
    document.getElementById("transactionForm");

const descriptionInput =
    document.getElementById("description");

const amountInput =
    document.getElementById("amount");

const typeInput =
    document.getElementById("type");

const categoryInput =
    document.getElementById("category");

const dateInput =
    document.getElementById("date");

const transactionList =
    document.getElementById("transactionList");

const emptyMessage =
    document.getElementById("emptyMessage");

const categoryFilter =
    document.getElementById("categoryFilter");

const totalIncome =
    document.getElementById("totalIncome");

const totalExpense =
    document.getElementById("totalExpense");

const balance =
    document.getElementById("balance");

const errorMessage =
    document.getElementById("errorMessage");

const submitBtn =
    document.getElementById("submitBtn");

const cancelBtn =
    document.getElementById("cancelBtn");

const formTitle =
    document.getElementById("formTitle");


// ======================================
// VARIABLES
// ======================================

let transactions =
    JSON.parse(
        localStorage.getItem("transactions")
    ) || [];

let editingId = null;


// ======================================
// DEFAULT DATE
// ======================================

dateInput.value =
    new Date().toISOString().split("T")[0];


// ======================================
// SAVE DATA
// ======================================

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// ======================================
// FORM SUBMIT
// ======================================

transactionForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const description =
            descriptionInput.value.trim();

        const amount =
            parseFloat(amountInput.value);

        const type =
            typeInput.value;

        const category =
            categoryInput.value;

        const date =
            dateInput.value;


        // Validation

        if (description.length < 2) {

            showError(
                "Please enter a valid description."
            );

            descriptionInput.focus();

            return;
        }


        if (
            isNaN(amount) ||
            amount <= 0
        ) {

            showError(
                "Please enter an amount greater than $0."
            );

            amountInput.focus();

            return;
        }


        if (!date) {

            showError(
                "Please select a date."
            );

            return;
        }


        clearError();


        // EDIT

        if (editingId !== null) {

            transactions =
                transactions.map(
                    transaction => {

                        if (
                            transaction.id ===
                            editingId
                        ) {

                            return {

                                ...transaction,

                                description,
                                amount,
                                type,
                                category,
                                date

                            };

                        }

                        return transaction;

                    }
                );

        }


        // ADD

        else {

            const transaction = {

                id: Date.now(),

                description,

                amount,

                type,

                category,

                date

            };


            transactions.unshift(
                transaction
            );

        }


        saveTransactions();

        resetForm();

        renderTransactions();

    }
);


// ======================================
// DISPLAY TRANSACTIONS
// ======================================

function renderTransactions() {

    const selectedCategory =
        categoryFilter.value;


    let filtered =
        transactions.filter(
            transaction => {

                return (
                    selectedCategory === "all" ||
                    transaction.category ===
                    selectedCategory
                );

            }
        );


    transactionList.innerHTML = "";


    if (filtered.length === 0) {

        emptyMessage.style.display =
            "block";

    } else {

        emptyMessage.style.display =
            "none";

    }


    filtered.forEach(transaction => {

        const item =
            document.createElement("div");

        item.className =
            `transaction ${transaction.type}`;


        const isIncome =
            transaction.type === "income";


        const sign =
            isIncome ? "+" : "-";


        const icon =
            isIncome ? "💰" : "💸";


        item.innerHTML = `

            <div class="transaction-left">

                <div class="transaction-icon">

                    ${icon}

                </div>


                <div class="transaction-info">

                    <div class="transaction-title">

                        ${escapeHTML(
                            transaction.description
                        )}

                    </div>


                    <div class="transaction-meta">

                        <span class="category-badge">

                            ${escapeHTML(
                                transaction.category
                            )}

                        </span>

                        <span>

                            ${formatDate(
                                transaction.date
                            )}

                        </span>

                    </div>

                </div>

            </div>


            <div class="transaction-right">

                <div class="amount ${transaction.type}">

                    ${sign}$${transaction.amount
                        .toFixed(2)}

                </div>


                <div class="action-buttons">

                    <button
                        class="action-btn edit-btn"
                        onclick="editTransaction(${transaction.id})"
                        title="Edit"
                    >
                        ✏️
                    </button>


                    <button
                        class="action-btn delete-btn"
                        onclick="deleteTransaction(${transaction.id})"
                        title="Delete"
                    >
                        🗑️
                    </button>

                </div>

            </div>

        `;


        transactionList.appendChild(item);

    });


    updateSummary();

}


// ======================================
// UPDATE SUMMARY
// ======================================

function updateSummary() {

    let income = 0;

    let expense = 0;


    transactions.forEach(
        transaction => {

            if (
                transaction.type ===
                "income"
            ) {

                income += transaction.amount;

            } else {

                expense += transaction.amount;

            }

        }
    );


    const currentBalance =
        income - expense;


    totalIncome.textContent =
        formatMoney(income);


    totalExpense.textContent =
        formatMoney(expense);


    balance.textContent =
        formatMoney(currentBalance);

}


// ======================================
// EDIT TRANSACTION
// ======================================

function editTransaction(id) {

    const transaction =
        transactions.find(
            item => item.id === id
        );


    if (!transaction) return;


    descriptionInput.value =
        transaction.description;

    amountInput.value =
        transaction.amount;

    typeInput.value =
        transaction.type;

    categoryInput.value =
        transaction.category;

    dateInput.value =
        transaction.date;


    editingId = id;


    formTitle.textContent =
        "Edit Transaction";


    submitBtn.textContent =
        "Update Transaction";


    cancelBtn.hidden = false;


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });


    descriptionInput.focus();

}


// ======================================
// DELETE TRANSACTION
// ======================================

function deleteTransaction(id) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this transaction?"
        );


    if (!confirmed) return;


    transactions =
        transactions.filter(
            transaction =>
                transaction.id !== id
        );


    saveTransactions();

    renderTransactions();

}


// ======================================
// CANCEL EDIT
// ======================================

cancelBtn.addEventListener(
    "click",
    resetForm
);


function resetForm() {

    transactionForm.reset();


    dateInput.value =
        new Date()
            .toISOString()
            .split("T")[0];


    editingId = null;


    formTitle.textContent =
        "Add Transaction";


    submitBtn.textContent =
        "Add Transaction";


    cancelBtn.hidden = true;


    clearError();

}


// ======================================
// CATEGORY FILTER
// ======================================

categoryFilter.addEventListener(
    "change",
    renderTransactions
);


// ======================================
// MONEY FORMAT
// ======================================

function formatMoney(value) {

    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD"
        }
    ).format(value);

}


// ======================================
// DATE FORMAT
// ======================================

function formatDate(dateString) {

    const date =
        new Date(
            dateString + "T00:00:00"
        );


    return date.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );

}


// ======================================
// ERROR
// ======================================

function showError(message) {

    errorMessage.textContent =
        message;

}


function clearError() {

    errorMessage.textContent =
        "";

}


// ======================================
// SECURITY
// ======================================

function escapeHTML(text) {

    const element =
        document.createElement("div");

    element.textContent =
        text;

    return element.innerHTML;

}


// ======================================
// INITIAL LOAD
// ======================================

renderTransactions();