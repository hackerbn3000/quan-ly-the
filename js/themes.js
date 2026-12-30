// Global theme registry (classic script for file:// and HTTP compatibility)
window.AppThemes = (function () {
  const CHART_PALETTE = [
    '#6366f1', '#10b981', '#f59e0b', '#ec4899',
    '#06b6d4', '#a855f7', '#f97316', '#84cc16',
    '#38bdf8', '#f43f5e', '#14b8a6', '#eab308'
  ];

  // Auto-suggest color only when card has NOT locked a user-chosen color
  function inferColorFromName(cardName = '') {
    const name = String(cardName || '').toUpperCase();
    if (name.includes('SUPER CARD') || name.includes('6700')) return 'white_amex';
    if (name.includes('MAX') || name.includes('7503')) return 'banana';
    if (name.includes('CAKE')) return 'pink';
    if (name.includes('S REWARD') || name.includes('REWARD') || name.includes('9707')) return 'emerald';
    if (name.includes('EVO') || name.includes('TP') || name.includes('5920')) return 'purple';
    if (name.includes('MB') || name.includes('JCB')) return 'navy';
    if (name.includes('VP')) return 'emerald';
    return null;
  }

  // Respects user's saved color whenever colorLocked === true!
  function resolveColorType(cardName = '', customColor = '', colorLocked = false) {
    if (colorLocked && customColor) return customColor;
    const inferred = inferColorFromName(cardName);
    if (inferred) return inferred;
    if (customColor) return customColor;
    return 'black';
  }

  function getCardChartColor(card, cardName = '', fallbackIdx = 0) {
    const customColor = card ? (card.customColor || '') : '';
    const colorLocked = Boolean(card && card.colorLocked);
    const colorType = resolveColorType(cardName, customColor, colorLocked);

    switch (colorType) {
      case 'emerald':    return '#10b981';
      case 'banana':     return '#d4e157';
      case 'purple':     return '#a855f7';
      case 'pink':       return '#ec4899';
      case 'white_amex': return '#e2e8f0';
      case 'navy':       return '#3b82f6';
      case 'avocado':    return '#84cc16';
      case 'blue':       return '#38bdf8';
      case 'black':      return '#f59e0b';
      case 'slate':      return '#94a3b8';
      default:           return CHART_PALETTE[fallbackIdx % CHART_PALETTE.length];
    }
  }

  function getTheme(cardName = '', customColor = '', colorLocked = false) {
    const colorType = resolveColorType(cardName, customColor, colorLocked);

    switch (colorType) {
      case 'white_amex': // Light platinum card with high-contrast controls
        return {
          isLight: true,
          cardBg: 'bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-900 border-slate-300 shadow-lg',
          headerText: 'text-slate-900 font-extrabold tracking-tight',
          subText: 'text-slate-700 font-medium',
          badgeBg: 'bg-slate-800 text-slate-100 border-slate-700',
          progressBg: 'bg-slate-300 border-slate-400/50',
          progressBar: 'bg-slate-900',
          spendText: 'text-slate-900 font-semibold',
          rewardBg: 'bg-slate-200/90 text-slate-900 border-slate-400/70 font-medium',
          noteBg: 'bg-slate-200/80 text-slate-800 border border-slate-300/80',
          btnBg: 'bg-slate-900 hover:bg-slate-800 text-white font-semibold',
          inputBg: 'bg-white text-slate-900 placeholder-slate-500 border-slate-300 focus:ring-slate-600',
          accentText: 'text-slate-900 font-bold',
          percentDoneText: 'text-emerald-700 font-extrabold',
          actionGhostBtn: 'text-slate-700 hover:text-slate-900 bg-slate-900/5 hover:bg-slate-900/10 border-slate-300',
          closeBtn: 'text-amber-900 hover:text-amber-950 bg-amber-200 hover:bg-amber-300 border-amber-400',
          minOkBadge: 'bg-emerald-100 text-emerald-900 border-emerald-400',
          minWarnBadge: 'bg-amber-100 text-amber-900 border-amber-400',
          divider: 'border-slate-300/90',
          chipBtn: 'bg-white/90 hover:bg-slate-200 text-slate-800 border-slate-300',
          countdownNormal: 'bg-slate-800 text-white border-slate-700'
        };
      case 'banana':
        return {
          isLight: false,
          cardBg: 'bg-gradient-to-br from-[#3f4d13] via-[#364210] to-[#262f0b] text-lime-50 border-[#d4e157]/40 shadow-lg',
          headerText: 'text-[#e6ee9c] font-extrabold tracking-tight',
          subText: 'text-[#d4e157]/90',
          badgeBg: 'bg-[#d4e157]/20 text-[#f0f4c3] border-[#d4e157]/50',
          progressBg: 'bg-black/45 border-white/10',
          progressBar: 'bg-[#d4e157]',
          spendText: 'text-[#f0f4c3]',
          rewardBg: 'bg-black/35 text-[#e6ee9c] border-[#d4e157]/40',
          noteBg: 'bg-black/25 text-[#f0f4c3] border border-[#d4e157]/20',
          btnBg: 'bg-[#d4e157] hover:bg-[#dce775] text-slate-950 font-bold',
          inputBg: 'bg-black/45 text-[#f0f4c3] placeholder-[#d4e157]/55 border-[#d4e157]/40 focus:ring-[#d4e157]',
          accentText: 'text-[#d4e157] font-bold',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-[#f0f4c3] hover:text-white bg-black/25 hover:bg-black/40 border-[#d4e157]/30',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/25 hover:bg-amber-500/35 border-amber-400/50',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/30 hover:bg-black/45 text-[#e6ee9c] border-[#d4e157]/30',
          countdownNormal: 'bg-[#d4e157]/20 text-[#f0f4c3] border-[#d4e157]/50'
        };
      case 'pink':
        return {
          isLight: false,
          cardBg: 'bg-gradient-to-br from-pink-950 via-fuchsia-950 to-slate-950 text-pink-50 border-pink-500/40 shadow-lg',
          headerText: 'text-pink-200 font-extrabold tracking-tight',
          subText: 'text-pink-200/85',
          badgeBg: 'bg-pink-500/20 text-pink-200 border-pink-400/50',
          progressBg: 'bg-black/45 border-white/10',
          progressBar: 'bg-pink-400',
          spendText: 'text-pink-100',
          rewardBg: 'bg-pink-900/35 text-pink-100 border-pink-500/40',
          noteBg: 'bg-black/25 text-pink-100 border border-pink-500/20',
          btnBg: 'bg-pink-500 hover:bg-pink-400 text-white font-bold',
          inputBg: 'bg-black/45 text-pink-100 placeholder-pink-300/60 border-pink-500/40 focus:ring-pink-400',
          accentText: 'text-pink-300 font-bold',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-pink-100 hover:text-white bg-white/10 hover:bg-white/15 border-pink-400/30',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/30 hover:bg-black/45 text-pink-200 border-pink-500/35',
          countdownNormal: 'bg-pink-500/20 text-pink-100 border-pink-400/50'
        };
      case 'navy':
        return {
          isLight: false,
          cardBg: 'bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f172a] text-indigo-50 border-indigo-400/40 shadow-lg',
          headerText: 'text-indigo-100 font-extrabold tracking-tight',
          subText: 'text-indigo-200/85',
          badgeBg: 'bg-indigo-500/25 text-indigo-100 border-indigo-300/40',
          progressBg: 'bg-black/45 border-white/15',
          progressBar: 'bg-sky-300',
          spendText: 'text-indigo-100',
          rewardBg: 'bg-black/35 text-indigo-100 border-indigo-400/40',
          noteBg: 'bg-black/25 text-indigo-100 border border-indigo-400/20',
          btnBg: 'bg-indigo-500 hover:bg-indigo-400 text-white font-bold',
          inputBg: 'bg-black/45 text-indigo-100 placeholder-indigo-300/60 border-indigo-400/45 focus:ring-indigo-300',
          accentText: 'text-sky-200 font-bold',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-indigo-100 hover:text-white bg-white/10 hover:bg-white/20 border-indigo-300/30',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/25 hover:bg-amber-500/35 border-amber-400/45',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/30 hover:bg-black/45 text-indigo-100 border-indigo-400/35',
          countdownNormal: 'bg-indigo-500/25 text-indigo-100 border-indigo-300/40'
        };
      case 'avocado':
        return {
          isLight: false,
          cardBg: 'bg-[#1e392a] text-lime-100 border-lime-600/40 shadow-lg',
          headerText: 'text-lime-200 font-bold',
          subText: 'text-lime-200/85',
          badgeBg: 'bg-lime-900/80 text-lime-200 border-lime-600/50',
          progressBg: 'bg-black/50 border-white/10',
          progressBar: 'bg-lime-400',
          spendText: 'text-lime-100',
          rewardBg: 'bg-black/40 text-lime-200 border-lime-600/40',
          noteBg: 'bg-black/25 text-lime-100 border border-lime-600/25',
          btnBg: 'bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold',
          inputBg: 'bg-black/50 text-lime-100 placeholder-lime-500/70 border-lime-700/60 focus:ring-lime-400',
          accentText: 'text-lime-300',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-lime-100 hover:text-white bg-white/10 hover:bg-white/15 border-lime-500/30',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/30 hover:bg-black/45 text-lime-200 border-lime-600/40',
          countdownNormal: 'bg-lime-900/80 text-lime-200 border-lime-600/50'
        };
      case 'black':
        return {
          isLight: false,
          cardBg: 'bg-gradient-to-br from-slate-950 via-gray-900 to-black text-slate-100 border-amber-500/30 shadow-lg',
          headerText: 'text-amber-200 font-extrabold tracking-wide',
          subText: 'text-slate-300',
          badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
          progressBg: 'bg-black/80 border-white/15',
          progressBar: 'bg-gradient-to-r from-amber-500 to-yellow-300',
          spendText: 'text-amber-100',
          rewardBg: 'bg-black/60 text-amber-200 border-amber-500/35',
          noteBg: 'bg-white/5 text-slate-200 border border-white/10',
          btnBg: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold',
          inputBg: 'bg-black/80 text-amber-100 placeholder-slate-500 border-slate-700 focus:ring-amber-400',
          accentText: 'text-amber-400',
          percentDoneText: 'text-emerald-400 font-bold',
          actionGhostBtn: 'text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 border-white/20',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/45',
          minOkBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          minWarnBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          divider: 'border-white/15',
          chipBtn: 'bg-white/5 hover:bg-white/15 text-amber-200 border-amber-500/30',
          countdownNormal: 'bg-amber-500/15 text-amber-200 border-amber-500/40'
        };
      case 'purple':
        return {
          isLight: false,
          cardBg: 'bg-purple-950/90 text-purple-100 border-purple-700/60 shadow-lg',
          headerText: 'text-purple-100 font-bold',
          subText: 'text-purple-200/90',
          badgeBg: 'bg-purple-900/80 text-purple-100 border-purple-600/70',
          progressBg: 'bg-black/35 border-white/10',
          progressBar: 'bg-purple-400',
          spendText: 'text-purple-100',
          rewardBg: 'bg-purple-900/45 text-purple-100 border-purple-600/50',
          noteBg: 'bg-black/25 text-purple-100 border border-purple-600/25',
          btnBg: 'bg-purple-500 hover:bg-purple-400 text-white font-semibold',
          inputBg: 'bg-purple-900/60 text-white placeholder-purple-300/70 border-purple-600/70 focus:ring-purple-400',
          accentText: 'text-purple-300',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-purple-100 hover:text-white bg-white/10 hover:bg-white/15 border-purple-500/35',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/25 hover:bg-black/40 text-purple-200 border-purple-500/35',
          countdownNormal: 'bg-purple-900/80 text-purple-100 border-purple-600/70'
        };
      case 'emerald':
        return {
          isLight: false,
          cardBg: 'bg-emerald-950/90 text-emerald-100 border-emerald-700/60 shadow-lg',
          headerText: 'text-emerald-100 font-bold',
          subText: 'text-emerald-200/90',
          badgeBg: 'bg-emerald-900/80 text-emerald-100 border-emerald-600/70',
          progressBg: 'bg-black/35 border-white/10',
          progressBar: 'bg-emerald-400',
          spendText: 'text-emerald-100',
          rewardBg: 'bg-emerald-900/45 text-emerald-100 border-emerald-600/50',
          noteBg: 'bg-black/25 text-emerald-100 border border-emerald-600/25',
          btnBg: 'bg-emerald-500 hover:bg-emerald-400 text-white font-semibold',
          inputBg: 'bg-emerald-900/60 text-white placeholder-emerald-300/70 border-emerald-600/70 focus:ring-emerald-400',
          accentText: 'text-emerald-300',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-emerald-100 hover:text-white bg-white/10 hover:bg-white/15 border-emerald-500/35',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/25 hover:bg-black/40 text-emerald-200 border-emerald-500/35',
          countdownNormal: 'bg-emerald-900/80 text-emerald-100 border-emerald-600/70'
        };
      case 'slate':
        return {
          isLight: false,
          cardBg: 'bg-gradient-to-br from-slate-800 to-slate-900 text-slate-100 border-slate-600/60 shadow-lg',
          headerText: 'text-white font-bold',
          subText: 'text-slate-300',
          badgeBg: 'bg-slate-700/80 text-slate-200 border-slate-500/60',
          progressBg: 'bg-black/35 border-white/10',
          progressBar: 'bg-indigo-400',
          spendText: 'text-slate-100',
          rewardBg: 'bg-black/25 text-slate-200 border-slate-600/50',
          noteBg: 'bg-black/20 text-slate-200 border border-slate-600/30',
          btnBg: 'bg-indigo-500 hover:bg-indigo-400 text-white font-semibold',
          inputBg: 'bg-slate-950/70 text-white placeholder-slate-400 border-slate-600 focus:ring-indigo-400',
          accentText: 'text-indigo-300',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border-slate-500/40',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/25 hover:bg-black/40 text-slate-200 border-slate-500/40',
          countdownNormal: 'bg-slate-700/80 text-slate-200 border-slate-500/60'
        };
      case 'blue':
      default:
        return {
          isLight: false,
          cardBg: 'bg-blue-950/90 text-blue-100 border-blue-700/60 shadow-lg',
          headerText: 'text-blue-100 font-bold',
          subText: 'text-blue-200/90',
          badgeBg: 'bg-blue-900/80 text-blue-100 border-blue-600/70',
          progressBg: 'bg-black/35 border-white/10',
          progressBar: 'bg-orange-400',
          spendText: 'text-blue-100',
          rewardBg: 'bg-blue-900/45 text-blue-100 border-blue-600/50',
          noteBg: 'bg-black/25 text-blue-100 border border-blue-600/25',
          btnBg: 'bg-orange-500 hover:bg-orange-600 text-white font-semibold',
          inputBg: 'bg-blue-900/60 text-white placeholder-blue-300/70 border-blue-600/70 focus:ring-orange-400',
          accentText: 'text-orange-300',
          percentDoneText: 'text-emerald-300 font-bold',
          actionGhostBtn: 'text-blue-100 hover:text-white bg-white/10 hover:bg-white/15 border-blue-500/35',
          closeBtn: 'text-amber-200 hover:text-amber-100 bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/40',
          minOkBadge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
          minWarnBadge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
          divider: 'border-white/15',
          chipBtn: 'bg-black/25 hover:bg-black/40 text-blue-200 border-blue-500/35',
          countdownNormal: 'bg-blue-900/80 text-blue-100 border-blue-600/70'
        };
    }
  }

  return {
    CHART_PALETTE,
    inferColorFromName,
    resolveColorType,
    getCardChartColor,
    getTheme
  };
})();
