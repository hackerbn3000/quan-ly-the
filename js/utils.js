// Shared pure helpers (classic script for file:// and HTTP compatibility)
window.AppUtils = (function () {
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(val) {
    const n = Math.round(Number(val) || 0);
    return n.toLocaleString('vi-VN');
  }

  function formatShortMoney(val) {
    const n = Number(val) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + (abs / 1e9).toFixed(2).replace(/\.00$/, '') + ' tỷ';
    if (abs >= 1e6) return sign + (abs / 1e6).toFixed(1).replace(/\.0$/, '') + ' tr';
    if (abs >= 1e3) return sign + Math.round(abs / 1e3) + ' k';
    return sign + abs + ' đ';
  }

  // Strip non-digits and parse positive VND integer
  function parseMoneyInput(raw) {
    if (raw === null || raw === undefined) return 0;
    const digits = String(raw).replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }

  // Format numeric text input with Vietnamese thousand separators while typing
  function attachMoneyInputFormatter(inputEl) {
    if (!inputEl || inputEl.dataset.moneyFormatted === '1') return;
    inputEl.dataset.moneyFormatted = '1';
    inputEl.addEventListener('input', () => {
      const digits = inputEl.value.replace(/[^\d]/g, '');
      if (!digits) {
        inputEl.value = '';
        return;
      }
      inputEl.value = Number(digits).toLocaleString('vi-VN');
    });
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateVN(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  }

  function parseTxDateSortValue(tx) {
    if (tx && tx.txDate && /^\d{4}-\d{2}-\d{2}$/.test(tx.txDate)) {
      return Number(tx.txDate.replace(/-/g, '')) * 10000;
    }
    if (tx && tx.timestamp) {
      const m = String(tx.timestamp).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (m) {
        const y = m[3];
        const mo = m[2].padStart(2, '0');
        const d = m[1].padStart(2, '0');
        return Number(`${y}${mo}${d}`) * 10000;
      }
    }
    return 0;
  }

  function getCurrentCycleString(offsetMonth = 0) {
    const now = new Date();
    now.setDate(1);
    now.setMonth(now.getMonth() + offsetMonth);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    return `${m}/${y}`;
  }

  function parseCycleParts(cycleStr) {
    if (!cycleStr) return null;
    const match = String(cycleStr).match(/(\d{1,2})\s*\/\s*(20\d{2})/);
    if (!match) return null;
    const month = Number(match[1]);
    const year = Number(match[2]);
    if (month < 1 || month > 12) return null;
    return { month, year, key: `${String(month).padStart(2, '0')}/${year}`, sortVal: year * 100 + month };
  }

  function getNextCycleString(cycleStr) {
    const p = parseCycleParts(cycleStr);
    if (!p) return getCurrentCycleString(1);
    let m = p.month + 1;
    let y = p.year;
    if (m > 12) { m = 1; y++; }
    return `${String(m).padStart(2, '0')}/${y}`;
  }

  function getDaysUntilStatement(statementDayInput, nowDate = new Date()) {
    const sd = Math.max(1, Math.min(31, Number(statementDayInput) || 1));
    const currentYear = nowDate.getFullYear();
    const currentMonth = nowDate.getMonth();
    const todayDate = nowDate.getDate();

    const lastDayOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const actualStatementDay = Math.min(sd, lastDayOfCurrentMonth);
    let targetDate = new Date(currentYear, currentMonth, actualStatementDay);

    if (todayDate > actualStatementDay) {
      const lastDayOfNextMonth = new Date(currentYear, currentMonth + 2, 0).getDate();
      const nextStatementDay = Math.min(sd, lastDayOfNextMonth);
      targetDate = new Date(currentYear, currentMonth + 1, nextStatementDay);
    }

    const todayStart = new Date(currentYear, currentMonth, todayDate).getTime();
    const diffDays = Math.ceil((targetDate.getTime() - todayStart) / 86400000);
    return { daysLeft: diffDays, isToday: diffDays === 0, nextStatementDate: targetDate };
  }

  // Detect if card's currentCycle is behind the real-world open cycle (forgot to close!)
  function isCycleOverdue(currentCycleStr, statementDayInput, nowDate = new Date()) {
    const p = parseCycleParts(currentCycleStr);
    if (!p) return { overdue: false, daysLate: 0, cycleStatementDate: null };

    const sd = Math.max(1, Math.min(31, Number(statementDayInput) || 1));
    const lastDay = new Date(p.year, p.month, 0).getDate();
    const stmtDay = Math.min(sd, lastDay);
    const cycleStatementDate = new Date(p.year, p.month - 1, stmtDay);
    const todayStart = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());

    const diffDays = Math.floor((todayStart.getTime() - cycleStatementDate.getTime()) / 86400000);
    return {
      overdue: diffDays > 0,
      daysLate: Math.max(0, diffDays),
      cycleStatementDate
    };
  }

  // Compute statement due date ISO from cycle + statementDay + dueDaysAfter
  function computeDueDateISO(cycleStr, statementDayInput, dueDaysAfter = 15) {
    const p = parseCycleParts(cycleStr);
    if (!p) return '';
    const sd = Math.max(1, Math.min(31, Number(statementDayInput) || 1));
    const lastDay = new Date(p.year, p.month, 0).getDate();
    const stmtDay = Math.min(sd, lastDay);
    const d = new Date(p.year, p.month - 1, stmtDay);
    d.setDate(d.getDate() + (Number(dueDaysAfter) || 15));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getDaysUntilDateISO(isoDate, nowDate = new Date()) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
    const [y, m, d] = isoDate.split('-').map(Number);
    const target = new Date(y, m - 1, d).getTime();
    const today = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
    return Math.ceil((target - today) / 86400000);
  }

  function extractRecordYear(r) {
    if (r.cycleYear && !isNaN(Number(r.cycleYear))) return String(r.cycleYear);
    const raw = `${r.rawCycle || ''} ${r.month || ''} ${r.closedAt || ''}`;
    const match = raw.match(/20\d{2}/);
    if (match) return match[0];
    return String(new Date().getFullYear());
  }

  function extractRecordCycle(r) {
    const year = extractRecordYear(r);
    if (r.rawCycle && /^\d{1,2}\/20\d{2}$/.test(String(r.rawCycle).trim())) {
      const [m, y] = String(r.rawCycle).trim().split('/');
      return { month: m.padStart(2, '0'), year: y, rawCycle: `${m.padStart(2, '0')}/${y}`, label: `Tháng ${m.padStart(2, '0')}/${y}` };
    }
    if (r.month) {
      const mMatch = String(r.month).match(/(\d{1,2})\s*\/\s*(20\d{2})/);
      if (mMatch) {
        const m = mMatch[1].padStart(2, '0');
        return { month: m, year: mMatch[2], rawCycle: `${m}/${mMatch[2]}`, label: `Tháng ${m}/${mMatch[2]}` };
      }
      const mOnly = String(r.month).match(/Tháng\s*(\d{1,2})/i);
      if (mOnly) {
        const m = mOnly[1].padStart(2, '0');
        return { month: m, year, rawCycle: `${m}/${year}`, label: `Tháng ${m}/${year}` };
      }
    }
    if (r.cycleMonth) {
      const m = String(r.cycleMonth).padStart(2, '0');
      return { month: m, year, rawCycle: `${m}/${year}`, label: `Tháng ${m}/${year}` };
    }
    return { month: '00', year, rawCycle: '', label: r.month ? String(r.month).trim() : `Kỳ cũ (${year})` };
  }

  function parseMonthKeySortValue(label) {
    const m = String(label).match(/(\d{1,2})\/(20\d{2})/);
    return m ? Number(m[2]) * 100 + Number(m[1]) : 0;
  }

  // Deterministic archive doc ID to prevent duplicate closes
  function makeArchiveDocId(cardId, rawCycle) {
    const p = parseCycleParts(rawCycle);
    if (!cardId || !p) return null;
    const safeCardId = String(cardId).replace(/[^a-zA-Z0-9_-]/g, '');
    return `${safeCardId}_${p.year}_${String(p.month).padStart(2, '0')}`;
  }

  // Configurable reward estimate with legacy fallback for SUPER CARD
  function calculateRewardEstimate(card, current, target) {
    const safeTarget = Math.max(1, Number(target) || 1);
    const minTarget = Number(card && card.minTarget) || 0;
    const pct = (current / safeTarget) * 100;
    const rate = Number(card && card.cashbackRate) || 0;
    const maxCap = Number(card && card.maxCashback) || 0;
    const unit = (card && card.rewardUnit === 'điểm') ? 'điểm' : 'đ';

    if (rate > 0) {
      if (minTarget > 0 && current < minTarget) {
        return `0 ${unit} (chưa đạt tối thiểu)`;
      }
      const rawReward = Math.round((current * rate) / 100);
      const capped = maxCap > 0 ? Math.min(rawReward, maxCap) : rawReward;
      if (maxCap > 0) {
        const capTag = rawReward >= maxCap ? ' (Kịch trần!)' : '';
        return `~${formatMoney(capped)} / ${formatMoney(maxCap)} ${unit}${capTag}`;
      }
      return `~${formatMoney(capped)} ${unit} (${rate}%)`;
    }

    if (maxCap > 0) {
      if (minTarget > 0 && current < minTarget) {
        return `0 ${unit} (chưa đạt tối thiểu)`;
      }
      const est = Math.min(Math.floor((current / safeTarget) * maxCap), maxCap);
      return `${formatMoney(est)} / ${formatMoney(maxCap)} ${unit}`;
    }

    // Backward-compatible fallback for existing SUPER CARD without explicit config
    const name = String((card && card.name) || '').toUpperCase();
    if (name.includes('SUPER CARD')) {
      const points = Math.min(Math.floor((current / safeTarget) * 500000), 500000);
      return `${formatMoney(points)} / 500.000 điểm`;
    }

    if (pct >= 100) return '🎉 Đã ĐẠT MỐC hoàn thưởng!';
    return `Đạt ${pct.toFixed(1)}% mốc thưởng`;
  }

  // Compute current 12-month anniversary window from openDate ("MM/YYYY")
  function getAnniversaryWindow(openDateStr, nowDate = new Date()) {
    const p = parseCycleParts(openDateStr);
    if (!p) return null;

    const nowVal = nowDate.getFullYear() * 100 + (nowDate.getMonth() + 1);
    let startYear = nowDate.getFullYear();
    const startMonth = p.month;
    let startVal = startYear * 100 + startMonth;

    if (startVal > nowVal) {
      startYear -= 1;
      startVal = startYear * 100 + startMonth;
    }

    let endMonth = startMonth - 1;
    let endYear = startYear + 1;
    if (endMonth === 0) {
      endMonth = 12;
      endYear = startYear;
    }
    const endVal = endYear * 100 + endMonth;

    return {
      startVal,
      endVal,
      startLabel: `${String(startMonth).padStart(2, '0')}/${startYear}`,
      endLabel: `${String(endMonth).padStart(2, '0')}/${endYear}`,
      label: `${String(startMonth).padStart(2, '0')}/${startYear} → ${String(endMonth).padStart(2, '0')}/${endYear}`
    };
  }

  // Detect duplicate archive records sharing the same card + normalized cycle
  function findDuplicateArchives(archiveDocs) {
    const groups = {};
    archiveDocs.forEach((docObj) => {
      const cInfo = extractRecordCycle(docObj);
      if (!cInfo.rawCycle) return;
      const cardKey = docObj.cardId ? docObj.cardId : String(docObj.cardName || '').trim().toUpperCase();
      const gKey = `${cardKey}|${cInfo.rawCycle}`;
      if (!groups[gKey]) groups[gKey] = [];
      groups[gKey].push(docObj);
    });

    const dupGroups = [];
    Object.entries(groups).forEach(([key, items]) => {
      if (items.length <= 1) return;
      // Sort: prefer highest history length, then deterministic ID match, then non-empty cardId
      const sorted = [...items].sort((a, b) => {
        const ha = Array.isArray(a.history) ? a.history.length : 0;
        const hb = Array.isArray(b.history) ? b.history.length : 0;
        if (hb !== ha) return hb - ha;
        const ca = a.cardId ? 1 : 0;
        const cb = b.cardId ? 1 : 0;
        if (cb !== ca) return cb - ca;
        return String(a.id || '').localeCompare(String(b.id || ''));
      });
      dupGroups.push({
        key,
        cardName: sorted[0].cardName || 'Thẻ không tên',
        rawCycle: extractRecordCycle(sorted[0]).rawCycle,
        keep: sorted[0],
        duplicates: sorted.slice(1)
      });
    });

    return dupGroups;
  }

  function sumHistoryAmount(history) {
    if (!Array.isArray(history)) return 0;
    return history.reduce((sum, item) => sum + (item && item.isRefunded ? 0 : (Number(item && item.amount) || 0)), 0);
  }

  return {
    escapeHtml,
    formatMoney,
    formatShortMoney,
    parseMoneyInput,
    attachMoneyInputFormatter,
    getTodayISO,
    formatDateVN,
    parseTxDateSortValue,
    getCurrentCycleString,
    parseCycleParts,
    getNextCycleString,
    getDaysUntilStatement,
    isCycleOverdue,
    computeDueDateISO,
    getDaysUntilDateISO,
    extractRecordYear,
    extractRecordCycle,
    parseMonthKeySortValue,
    makeArchiveDocId,
    calculateRewardEstimate,
    getAnniversaryWindow,
    findDuplicateArchives,
    sumHistoryAmount
  };
})();
