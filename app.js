const STORAGE_KEY = "couple-wallet-transactions";

const DEFAULT_CONFIG = {
  coupleId: "demo-couple",
  people: {
    me: "ฉัน",
    partner: "แฟน",
  },
  firebase: {
    enabled: false,
    config: {},
  },
};

const APP_CONFIG = mergeConfig(DEFAULT_CONFIG, window.COUPLE_WALLET_CONFIG || {});

const categories = {
  expense: ["อาหาร", "เดินทาง", "บ้าน/ห้อง", "ของใช้", "เดท/เที่ยว", "สุขภาพ", "ช้อปปิ้ง", "Subscription", "อื่นๆ"],
  income: ["เงินเดือน", "งานเสริม", "โบนัส", "คืนเงิน", "อื่นๆ"],
};

const state = {
  viewedDate: new Date(),
  transactions: [],
  filter: "all",
  store: null,
  isCloudMode: false,
};

const dom = {
  currentMonthLabel: document.querySelector("#currentMonthLabel"),
  balanceTotal: document.querySelector("#balanceTotal"),
  incomeTotal: document.querySelector("#incomeTotal"),
  expenseTotal: document.querySelector("#expenseTotal"),
  sharedTotal: document.querySelector("#sharedTotal"),
  settlementTitle: document.querySelector("#settlementTitle"),
  settlementDetail: document.querySelector("#settlementDetail"),
  markSettledButton: document.querySelector("#markSettledButton"),
  transactionForm: document.querySelector("#transactionForm"),
  amountInput: document.querySelector("#amountInput"),
  noteInput: document.querySelector("#noteInput"),
  categoryInput: document.querySelector("#categoryInput"),
  paidByInput: document.querySelector("#paidByInput"),
  dateInput: document.querySelector("#dateInput"),
  sharedInput: document.querySelector("#sharedInput"),
  filterInput: document.querySelector("#filterInput"),
  prevMonthButton: document.querySelector("#prevMonthButton"),
  nextMonthButton: document.querySelector("#nextMonthButton"),
  resetDemoButton: document.querySelector("#resetDemoButton"),
  exportButton: document.querySelector("#exportButton"),
  importInput: document.querySelector("#importInput"),
  transactionList: document.querySelector("#transactionList"),
  storageStatus: document.querySelector("#storageStatus"),
};

init();

async function init() {
  dom.dateInput.valueAsDate = new Date();
  syncCategoryOptions("expense");
  bindEvents();

  state.store = await createStore();
  state.transactions = await state.store.load();
  state.store.watch?.((transactions) => {
    state.transactions = transactions;
    render();
  });

  render();
}

function bindEvents() {
  document.querySelectorAll('input[name="type"]').forEach((input) => {
    input.addEventListener("change", () => {
      syncCategoryOptions(input.value);
      dom.sharedInput.disabled = input.value === "income";
      if (input.value === "income") dom.sharedInput.value = "false";
    });
  });

  dom.transactionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await addTransaction();
  });

  dom.filterInput.addEventListener("change", () => {
    state.filter = dom.filterInput.value;
    renderTransactions();
  });

  dom.prevMonthButton.addEventListener("click", () => {
    state.viewedDate = shiftMonth(state.viewedDate, -1);
    render();
  });

  dom.nextMonthButton.addEventListener("click", () => {
    state.viewedDate = shiftMonth(state.viewedDate, 1);
    render();
  });

  dom.markSettledButton.addEventListener("click", markSharedItemsSettled);
  dom.resetDemoButton.addEventListener("click", resetAllData);
  dom.exportButton.addEventListener("click", exportData);
  dom.importInput.addEventListener("change", importData);
}

function syncCategoryOptions(type) {
  dom.categoryInput.innerHTML = categories[type]
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");
}

async function addTransaction() {
  const type = document.querySelector('input[name="type"]:checked').value;
  const amount = Number(dom.amountInput.value);
  const date = dom.dateInput.value;

  if (!amount || amount <= 0 || !date) return;

  state.transactions.unshift({
    id: createId(),
    type,
    amount,
    note: dom.noteInput.value.trim(),
    category: dom.categoryInput.value,
    paidBy: dom.paidByInput.value,
    isShared: type === "expense" && dom.sharedInput.value === "true",
    isSettled: false,
    date,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await saveTransactions();
  dom.transactionForm.reset();
  document.querySelector('input[name="type"][value="expense"]').checked = true;
  dom.dateInput.valueAsDate = new Date();
  dom.sharedInput.disabled = false;
  syncCategoryOptions("expense");
  render();
}

function render() {
  renderStorageStatus();
  renderMonth();
  renderSummary();
  renderSettlement();
  renderTransactions();
}

function renderStorageStatus() {
  dom.storageStatus.textContent = state.isCloudMode
    ? `ออนไลน์ · ห้อง ${APP_CONFIG.coupleId}`
    : "ทดลองในเครื่อง · ยังไม่ sync";
}

function renderMonth() {
  dom.currentMonthLabel.textContent = new Intl.DateTimeFormat("th-TH", {
    month: "long",
    year: "numeric",
  }).format(state.viewedDate);
}

function renderSummary() {
  const monthly = getMonthlyTransactions();
  const income = sum(monthly.filter((item) => item.type === "income"));
  const expense = sum(monthly.filter((item) => item.type === "expense"));
  const shared = sum(monthly.filter((item) => item.isShared));

  dom.incomeTotal.textContent = formatMoney(income);
  dom.expenseTotal.textContent = formatMoney(expense);
  dom.sharedTotal.textContent = formatMoney(shared);
  dom.balanceTotal.textContent = formatMoney(income - expense);
}

function renderSettlement() {
  const unsettledShared = getMonthlyTransactions().filter((item) => item.isShared && !item.isSettled);
  const mePaidForPartner = sum(unsettledShared.filter((item) => item.paidBy === "me")) / 2;
  const partnerPaidForMe = sum(unsettledShared.filter((item) => item.paidBy === "partner")) / 2;
  const net = partnerPaidForMe - mePaidForPartner;

  dom.markSettledButton.disabled = unsettledShared.length === 0;

  if (unsettledShared.length === 0) {
    dom.settlementTitle.textContent = "ไม่มีรายการที่ต้องเคลียร์";
    dom.settlementDetail.textContent = "รายการร่วมที่เคลียร์แล้วจะไม่ถูกนำมาคิดซ้ำ";
    return;
  }

  if (Math.abs(net) < 1) {
    dom.settlementTitle.textContent = "ยอดเท่ากันแล้ว";
    dom.settlementDetail.textContent = `รายการร่วมที่ยังไม่เคลียร์ ${unsettledShared.length} รายการ`;
    return;
  }

  if (net > 0) {
    dom.settlementTitle.textContent = `${APP_CONFIG.people.me}ควรโอนให้${APP_CONFIG.people.partner} ${formatMoney(net)}`;
  } else {
    dom.settlementTitle.textContent = `${APP_CONFIG.people.partner}ควรโอนให้${APP_CONFIG.people.me} ${formatMoney(Math.abs(net))}`;
  }

  dom.settlementDetail.textContent = `${APP_CONFIG.people.partner}จ่ายแทน${APP_CONFIG.people.me} ${formatMoney(partnerPaidForMe)} · ${APP_CONFIG.people.me}จ่ายแทน${APP_CONFIG.people.partner} ${formatMoney(mePaidForPartner)}`;
}

function renderTransactions() {
  const filtered = getMonthlyTransactions()
    .filter((item) => {
      if (state.filter === "shared") return item.isShared;
      if (state.filter === "me") return item.paidBy === "me";
      if (state.filter === "partner") return item.paidBy === "partner";
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  if (filtered.length === 0) {
    dom.transactionList.innerHTML = `<div class="empty-state">ยังไม่มีรายการในเดือนนี้</div>`;
    return;
  }

  dom.transactionList.innerHTML = filtered.map(renderTransactionItem).join("");
}

function renderTransactionItem(item) {
  const amountClass = item.type === "income" ? "income" : "expense";
  const sign = item.type === "income" ? "+" : "-";
  const shared = item.isShared ? `<span class="pill shared">${item.isSettled ? "หารแล้ว" : "หาร 50/50"}</span>` : "";
  const date = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short" }).format(new Date(item.date));

  return `
    <article class="transaction-item">
      <div class="transaction-main">
        <strong>${escapeHtml(item.note)}</strong>
        <span>${date} · ${item.category} · ${APP_CONFIG.people[item.paidBy]}</span>
        <div class="pill-row">
          <span class="pill">${item.type === "income" ? "รายรับ" : "รายจ่าย"}</span>
          ${shared}
        </div>
      </div>
      <div class="transaction-side">
        <strong class="${amountClass}">${sign}${formatMoney(item.amount)}</strong>
        <span>${item.isShared ? `คนละ ${formatMoney(item.amount / 2)}` : "ส่วนตัว"}</span>
      </div>
    </article>
  `;
}

async function markSharedItemsSettled() {
  const monthlyIds = new Set(getMonthlyTransactions().map((item) => item.id));
  state.transactions = state.transactions.map((item) => {
    if (monthlyIds.has(item.id) && item.isShared) {
      return { ...item, isSettled: true, updatedAt: new Date().toISOString() };
    }
    return item;
  });
  await saveTransactions();
  render();
}

async function resetAllData() {
  const ok = confirm("ล้างข้อมูลทั้งหมดเพื่อเริ่มใช้งานจริงไหม? แนะนำให้ Export สำรองก่อน");
  if (!ok) return;
  state.transactions = [];
  await saveTransactions();
  render();
}

function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "couple-wallet",
    coupleId: APP_CONFIG.coupleId,
    transactions: state.transactions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `couple-wallet-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function importData(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    const transactions = Array.isArray(data) ? data : data.transactions;
    if (!Array.isArray(transactions)) throw new Error("Invalid backup file");
    state.transactions = transactions.map(normalizeTransaction);
    await saveTransactions();
    render();
  } catch {
    alert("ไฟล์สำรองไม่ถูกต้อง");
  } finally {
    event.target.value = "";
  }
}

function getMonthlyTransactions() {
  const year = state.viewedDate.getFullYear();
  const month = state.viewedDate.getMonth();

  return state.transactions.filter((item) => {
    const itemDate = new Date(item.date);
    return itemDate.getFullYear() === year && itemDate.getMonth() === month;
  });
}

function shiftMonth(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function sum(items) {
  return items.reduce((total, item) => total + Number(item.amount || 0), 0);
}

function formatMoney(value) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(value);
}

function createLocalStore() {
  return {
    async load() {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      try {
        return JSON.parse(raw).map(normalizeTransaction);
      } catch {
        return [];
      }
    },
    async save(transactions) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    },
  };
}

async function createStore() {
  if (!APP_CONFIG.firebase.enabled) {
    state.isCloudMode = false;
    return createLocalStore();
  }

  try {
    const [{ initializeApp }, { getAuth, signInAnonymously }, firestore] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js"),
    ]);

    const app = initializeApp(APP_CONFIG.firebase.config);
    const auth = getAuth(app);
    await signInAnonymously(auth);

    const db = firestore.getFirestore(app);
    const docRef = firestore.doc(db, "coupleWallets", APP_CONFIG.coupleId);
    state.isCloudMode = true;

    return {
      async load() {
        const snapshot = await firestore.getDoc(docRef);
        if (!snapshot.exists()) {
          await firestore.setDoc(docRef, { transactions: [], updatedAt: new Date().toISOString() });
          return [];
        }
        return (snapshot.data().transactions || []).map(normalizeTransaction);
      },
      async save(transactions) {
        await firestore.setDoc(
          docRef,
          {
            transactions,
            updatedAt: new Date().toISOString(),
          },
          { merge: true },
        );
      },
      watch(callback) {
        return firestore.onSnapshot(docRef, (snapshot) => {
          if (!snapshot.exists()) return;
          callback((snapshot.data().transactions || []).map(normalizeTransaction));
        });
      },
    };
  } catch (error) {
    console.warn("Firebase unavailable, falling back to local storage.", error);
    state.isCloudMode = false;
    return createLocalStore();
  }
}

async function saveTransactions() {
  await state.store.save(state.transactions);
}

function normalizeTransaction(item) {
  return {
    id: item.id || createId(),
    type: item.type === "income" ? "income" : "expense",
    amount: Number(item.amount || 0),
    note: String(item.note || ""),
    category: item.category || "อื่นๆ",
    paidBy: item.paidBy === "partner" ? "partner" : "me",
    isShared: Boolean(item.isShared),
    isSettled: Boolean(item.isSettled),
    date: item.date || new Date().toISOString().slice(0, 10),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
  };
}

function mergeConfig(base, override) {
  return {
    ...base,
    ...override,
    people: { ...base.people, ...(override.people || {}) },
    firebase: { ...base.firebase, ...(override.firebase || {}) },
  };
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}
