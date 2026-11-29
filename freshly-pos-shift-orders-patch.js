// FRESHLY POS Shift, Today-Only Pending Orders, Dedicated Past Orders Editor & Date-Filtered Expenses
(function () {
  const SHIFT_STATE_KEY = "freshly_active_shift_state_v1";
  const SHIFT_ARCHIVE_KEY = "freshly_shift_archives_v1";

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function extractOrderDate(order) {
    if (!order) return "";
    if (order.date && typeof order.date === "string" && order.date.length >= 10) {
      return order.date.slice(0, 10);
    }
    if (order.createdAt && typeof order.createdAt === "string" && order.createdAt.length >= 10) {
      return order.createdAt.slice(0, 10);
    }
    return "";
  }

  function getShiftState() {
    try {
      const raw = localStorage.getItem(SHIFT_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.shiftDate) return parsed;
      }
    } catch (_) {}
    const initial = {
      shiftId: "SHIFT-" + todayISO(),
      shiftDate: todayISO(),
      closedAt: null,
      isClosed: false
    };
    localStorage.setItem(SHIFT_STATE_KEY, JSON.stringify(initial));
    return initial;
  }

  function saveShiftState(state) {
    localStorage.setItem(SHIFT_STATE_KEY, JSON.stringify(state));
  }

  window.FreshlyGetTodayPendingOrders = function (allPendingOrders) {
    const today = todayISO();
    const shift = getShiftState();
    const list = Array.isArray(allPendingOrders)
      ? allPendingOrders
      : Object.values(allPendingOrders || {});

    return list.filter(order => {
      if (!order) return false;
      const ordDate = extractOrderDate(order);
      if (ordDate !== today) return false;
      if (shift.isClosed && shift.shiftDate === today && shift.closedAt) {
        const ordTime = new Date(order.createdAt || 0).getTime();
        const closedTime = new Date(shift.closedAt).getTime();
        if (ordTime && closedTime && ordTime <= closedTime) return false;
      }
      return true;
    });
  };

  window.FreshlyOpenPastOrdersEditor = function (pastOrdersSource, onSaveOrderCallback) {
    let modal = document.getElementById("freshlyPastOrdersModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "freshlyPastOrdersModal";
      modal.style.cssText =
        "position:fixed;inset:0;z-index:90;background:rgba(2,31,58,.72);display:none;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="width:min(680px,100%);max-height:88vh;overflow-y:auto;background:#f7fcff;border:2px solid #fff;border-radius:20px;padding:16px;color:#063d70;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:15px;">✏️ قسم تعديل الأوردرات السابقة</strong>
            <button type="button" id="closePastOrdersBtn" style="border:1px solid #b5e2fa;background:#e3f4fd;color:#063d70;border-radius:10px;padding:6px 10px;font-weight:800;cursor:pointer;">✕</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <input type="date" id="pastOrdersDateFilter" style="flex:1;min-width:160px;padding:8px;border-radius:10px;border:1.5px solid #b8e3f8;">
            <input type="search" id="pastOrdersSearch" placeholder="بحث برقم الأوردر أو الغرفة/الطاولة..." style="flex:2;min-width:180px;padding:8px;border-radius:10px;border:1.5px solid #b8e3f8;">
          </div>
          <div id="pastOrdersListContainer"></div>
          <div id="pastOrderEditorForm" style="display:none;margin-top:12px;padding-top:12px;border-top:1.5px dashed #b8e3f8;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#closePastOrdersBtn").onclick = () => {
        modal.style.display = "none";
      };
    }

    const ordersArray = Array.isArray(pastOrdersSource)
      ? pastOrdersSource
      : Object.values(pastOrdersSource || {});

    const dateInput = modal.querySelector("#pastOrdersDateFilter");
    const searchInput = modal.querySelector("#pastOrdersSearch");
    const listContainer = modal.querySelector("#pastOrdersListContainer");
    const formContainer = modal.querySelector("#pastOrderEditorForm");

    function renderList() {
      formContainer.style.display = "none";
      const dVal = dateInput.value;
      const qVal = (searchInput.value || "").trim().toLowerCase();

      const filtered = ordersArray.filter(o => {
        const oDate = extractOrderDate(o);
        if (dVal && oDate !== dVal) return false;
        if (!qVal) return true;
        const hay = `${o.id || ""} ${o.customer || ""} ${o.customerName || ""} ${o.note || ""}`.toLowerCase();
        return hay.includes(qVal);
      });

      if (!filtered.length) {
        listContainer.innerHTML = `<div style="padding:12px;background:#fff;border-radius:12px;font-size:12px;color:#475569;">لا توجد أوردرات سابقة مطابقة للبحث.</div>`;
        return;
      }

      listContainer.innerHTML = filtered.slice(0, 50).map((o, idx) => `
        <div style="background:#fff;border:1px solid #cde9f7;border-radius:12px;padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <b>${o.id || "ORDER"}</b> — <span>${o.customer || o.customerName || "-"}</span>
            <div style="font-size:11px;color:#475569;">التاريخ: ${extractOrderDate(o) || "-"} | الإجمالي: ${o.totalEGP || o.total || 0} ج.م | الحالة: ${o.status || "-"}</div>
          </div>
          <button type="button" data-idx="${idx}" class="edit-past-order-btn" style="border:0;border-radius:10px;padding:7px 12px;background:#087bbd;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">تعديل</button>
        </div>
      `).join("");

      listContainer.querySelectorAll(".edit-past-order-btn").forEach(btn => {
        btn.onclick = () => {
          const target = filtered[Number(btn.dataset.idx)];
          if (!target) return;
          formContainer.style.display = "block";
          formContainer.innerHTML = `
            <div style="font-weight:800;margin-bottom:8px;">تعديل الأوردر: ${target.id || ""}</div>
            <label style="font-size:12px;font-weight:700;">الغرفة / الطاولة / العميل</label>
            <input id="editPastCustomer" value="${target.customer || target.customerName || ""}" style="width:100%;padding:8px;margin-bottom:8px;border-radius:10px;border:1.5px solid #b8e3f8;">
            <label style="font-size:12px;font-weight:700;">الحالة</label>
            <select id="editPastStatus" style="width:100%;padding:8px;margin-bottom:8px;border-radius:10px;border:1.5px solid #b8e3f8;">
              <option value="pending" ${target.status === "pending" ? "selected" : ""}>pending</option>
              <option value="delivered" ${target.status === "delivered" ? "selected" : ""}>delivered</option>
              <option value="cancelled" ${target.status === "cancelled" ? "selected" : ""}>cancelled</option>
            </select>
            <label style="font-size:12px;font-weight:700;">الإجمالي (ج.م)</label>
            <input type="number" id="editPastTotal" value="${Number(target.totalEGP ?? target.total ?? 0)}" style="width:100%;padding:8px;margin-bottom:8px;border-radius:10px;border:1.5px solid #b8e3f8;">
            <label style="font-size:12px;font-weight:700;">ملاحظات</label>
            <input id="editPastNote" value="${target.note || ""}" style="width:100%;padding:8px;margin-bottom:10px;border-radius:10px;border:1.5px solid #b8e3f8;">
            <button type="button" id="savePastOrderBtn" style="border:0;border-radius:10px;padding:9px 14px;background:#15803d;color:#fff;font-weight:800;cursor:pointer;">حفظ التعديلات</button>
          `;

          formContainer.querySelector("#savePastOrderBtn").onclick = async () => {
            const updated = {
              ...target,
              customer: formContainer.querySelector("#editPastCustomer").value.trim(),
              customerName: formContainer.querySelector("#editPastCustomer").value.trim(),
              status: formContainer.querySelector("#editPastStatus").value,
              totalEGP: Number(formContainer.querySelector("#editPastTotal").value || 0),
              total: Number(formContainer.querySelector("#editPastTotal").value || 0),
              note: formContainer.querySelector("#editPastNote").value.trim(),
              updatedAt: new Date().toISOString()
            };
            if (typeof onSaveOrderCallback === "function") {
              await onSaveOrderCallback(updated);
            }
            const origIndex = ordersArray.indexOf(target);
            if (origIndex !== -1) ordersArray[origIndex] = updated;
            renderList();
          };
        };
      });
    }

    dateInput.onchange = renderList;
    searchInput.oninput = renderList;
    renderList();
    modal.style.display = "flex";
  };

  window.FreshlyCloseShift = function (summaryData) {
    const now = new Date();
    const today = todayISO();
    const archiveRecord = {
      shiftId: `SHIFT-${today}-${now.getTime().toString().slice(-5)}`,
      closedAt: now.toISOString(),
      date: today,
      summary: summaryData || {}
    };

    try {
      const existing = JSON.parse(localStorage.getItem(SHIFT_ARCHIVE_KEY) || "[]");
      existing.unshift(archiveRecord);
      localStorage.setItem(SHIFT_ARCHIVE_KEY, JSON.stringify(existing));
    } catch (_) {}

    saveShiftState({
      shiftId: archiveRecord.shiftId,
      shiftDate: today,
      closedAt: now.toISOString(),
      isClosed: true
    });

    return archiveRecord;
  };

  window.FreshlyFilterExpensesByDate = function (expensesList, selectedDate) {
    const arr = Array.isArray(expensesList)
      ? expensesList
      : Object.values(expensesList || {});
    if (!selectedDate) return arr;
    return arr.filter(exp => {
      if (!exp) return false;
      const expDate = (exp.date || exp.createdAt || "").toString().slice(0, 10);
      return expDate === selectedDate;
    });
  };
})();
