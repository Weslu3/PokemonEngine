import { TC, ACCENT, RC, RT, TYPE_THEMES, TYPE_CHART } from './config.js';
import { scoreP, getPokeMultipliers, generateLocalLore } from './engine.js';

export function setS(m, err = false) {
  const el = document.getElementById('status');
  const loader = document.getElementById('loader');
  if (!el || !loader) return;

  if (!m) {
    loader.style.display = 'none';
    el.textContent = '';
    el.className = 'status';
    return;
  }
  if (err) {
    loader.style.display = 'none';
    el.textContent = m;
    el.className = 'status err';
  } else {
    loader.style.display = 'flex';
    document.getElementById('loaderText').innerHTML = `<span style="color: var(--theme-color); font-weight: bold;">[API Engine]</span> ` + m;
    el.textContent = '';
    el.className = 'status';
  }
}

export function renderSummary(region, type, count) {
  const strip = document.getElementById('summaryStrip');
  if (!strip) return;
  strip.style.display = 'grid';
  strip.innerHTML = `
    <div class="sum-card">
      <div class="sum-label">Gym Leader Region</div>
      <div class="sum-val">${region}</div>
    </div>
    <div class="sum-card">
      <div class="sum-label">Type Specialization</div>
      <div class="sum-val" style="color: var(--theme-color); font-weight: 800;">${type}</div>
    </div>
    <div class="sum-card">
      <div class="sum-label">Team Composition</div>
      <div class="sum-val">${count} Pokémon</div>
      <div class="sum-badge" style="background: rgba(59, 130, 246, 0.12); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.2);"><i class="ti ti-info-circle" aria-hidden="true"></i> Evo duplicates allowed</div>
    </div>`;
}

export function renderTeam(team, type, region) {
  const grid = document.getElementById('teamGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const toggle = document.getElementById('spriteToggle');
  const isRetro = toggle ? toggle.checked : false;
  if (isRetro) {
    grid.classList.add('retro-mode');
  } else {
    grid.classList.remove('retro-mode');
  }
  
  const accent = ACCENT[region] || '#888';
  let index = 0;
  for (const p of team) {
    const card = document.createElement('div');
    card.className = 'pcard';
    card.style.animation = 'slide-up-fade 0.6s cubic-bezier(0.16, 1, 0.3, 1) both';
    card.style.animationDelay = `${index * 0.08}s`;
    index++;

    const t1 = p.types[0], t2 = p.types[1] || null;
    const tb1 = `<span class="tbadge" style="background:${TC[t1] || '#888'};">${t1}</span>`;
    const tb2 = t2 ? `<span class="tbadge" style="background:${TC[t2] || '#888'};">${t2}</span>` : '';
    
    const maxStat = 160;
    const statLabels = { hp: 'HP', attack: 'ATK', defense: 'DEF', 'special-attack': 'SPA', 'special-defense': 'SPD', speed: 'SPE' };
    let statsHTML = '';
    
    for (const [sKey, sLabel] of Object.entries(statLabels)) {
      const val = p.stats[sKey] || 0;
      const pct = Math.min(100, Math.round((val / maxStat) * 100));
      let barColor = '#f87171';
      if (val >= 120) barColor = '#2dd4bf';
      else if (val >= 90) barColor = '#4ade80';
      else if (val >= 65) barColor = '#fb923c';
      
      statsHTML += `
        <div class="stat-row">
          <div class="stat-header">
            <span class="stat-lbl">${sLabel}</span>
            <span class="stat-val">${val}</span>
          </div>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" data-width="${pct}" style="width: 0%; background: ${barColor};"></div>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="pcard-accent" style="background:${accent}"></div>
      <div class="pcard-body">
        <div class="pcard-top">
          <div class="sprite-wrap">
            <img class="pcard-artwork" src="${p.artwork}" alt="${p.name}" onerror="this.style.opacity=0">
            <img class="pcard-sprite" src="${p.sprite}" alt="${p.name}" onerror="this.style.opacity=0">
          </div>
          <div class="pcard-meta">
            <div class="pname">${p.name}</div>
            <div class="pdex">#${String(p.id).padStart(3, '0')}</div>
            <div class="pdex" style="font-size: 10px; color: var(--text-muted); font-family: var(--font-main); font-weight: normal; margin-top: 2px;">Gen ${p.gen}</div>
          </div>
        </div>
        <div class="tags">
          <span class="rtag" style="background:${RC[region]};color:${RT[region]}">${region}</span>
          ${tb1}${tb2}
        </div>
        <div style="font-size: 11.5px; color: var(--text-secondary); background: rgba(255, 255, 255, 0.02); border-left: 2px solid var(--theme-color); padding: 8px 12px; margin: 10px 0 14px; border-radius: 0 6px 6px 0; line-height: 1.45;">
          ${p.reason}
        </div>
        <div class="divider"></div>
        <div class="stats-grid">
          ${statsHTML}
        </div>
      </div>
      <div class="pcard-foot">
        <div><span class="bst-label">BST&nbsp;</span><span class="bst-val">${p.total}</span></div>
        <span class="score-val">Score ${p.rbScore.toFixed(3)}</span>
      </div>`;
    grid.appendChild(card);
  }
  
  setTimeout(() => {
    document.querySelectorAll('.stat-bar-fill').forEach(bar => {
      bar.style.width = bar.getAttribute('data-width') + '%';
    });
  }, 100);
}

export function renderDefenseAnalysis(team) {
  const card = document.getElementById('defenseCard');
  const grid = document.getElementById('defenseGrid');
  if (!card || !grid) return;
  if (!team || team.length === 0) {
    card.style.display = 'none';
    return;
  }
  card.style.display = 'block';
  grid.innerHTML = '';
  
  for (const t of Object.keys(TYPE_CHART)) {
    let weakCount = 0;
    let resistCount = 0;
    let immuneCount = 0;
    let weakNames = [];
    let resistNames = [];
    let immuneNames = [];
    
    for (const p of team) {
      const mults = getPokeMultipliers(p.types);
      const m = mults[t];
      const pName = p.name.charAt(0).toUpperCase() + p.name.slice(1);
      if (m > 1.0) {
        weakCount++;
        weakNames.push(`${pName} (${m}x)`);
      } else if (m < 1.0 && m > 0.0) {
        resistCount++;
        resistNames.push(`${pName} (${m}x)`);
      } else if (m === 0.0) {
        immuneCount++;
        immuneNames.push(pName);
      }
    }
    
    const cell = document.createElement('div');
    cell.className = 'defense-cell';
    
    let statsHTML = '';
    if (weakCount > 0) statsHTML += `<span class="def-badge weak" title="Weaknesses: ${weakNames.join(', ')}">${weakCount} Weak</span>`;
    if (resistCount > 0) statsHTML += `<span class="def-badge resist" title="Resistances: ${resistNames.join(', ')}">${resistCount} Resist</span>`;
    if (immuneCount > 0) statsHTML += `<span class="def-badge immune" title="Immunities: ${immuneNames.join(', ')}">${immuneCount} Immune</span>`;
    if (weakCount === 0 && resistCount === 0 && immuneCount === 0) {
      statsHTML += `<span class="def-badge neutral">Neutral</span>`;
    }
    
    cell.innerHTML = `
      <div class="defense-type-name" style="background: ${TC[t] || '#888'}">${t.toUpperCase()}</div>
      <div class="defense-badges-wrap">${statsHTML}</div>
    `;
    grid.appendChild(cell);
  }
}

export function renderModelCard(m, fetched, finalEvos, eligible, type, region, gen, rangeText) {
  const card = document.getElementById('modelCard');
  if (!card) return;
  card.style.display = 'block';
  card.innerHTML = `
    <div class="info-title"><i class="ti ti-chart-bar" aria-hidden="true"></i> Engine Analytics &amp; Configuration</div>
    <div class="metric-row"><span class="m-label">Selected Model</span><span class="m-val">Rule-Based Gym Scoring v5</span></div>
    <div class="metric-row"><span class="m-label">Scoring Equation</span><span class="m-val">TypeMatch &times; 0.55 + NormalizedBST &times; 0.35 + DualTypeBonus &times; 0.10</span></div>
    <div class="metric-row"><span class="m-label">Selection Pipeline</span><span class="m-val">PokéAPI /type/${type} &rarr; Gen Range Filter &rarr; Tier Scoring</span></div>
    <div class="metric-row"><span class="m-label">Native ${region} Candidates</span><span class="m-val">${eligible} eligible Pokémon</span></div>
    <div class="metric-row"><span class="m-label">Fetched &amp; Evaluated</span><span class="m-val">${fetched} Pokémon</span></div>
    <div class="metric-row"><span class="m-label">Fully Evolved Candidates</span><span class="m-val">${finalEvos} Pokémon</span></div>
    <div class="metric-row"><span class="m-label">Evolution Chain Restriction</span><span class="m-val">None (multiple branching/family forms allowed)</span></div>
    <div class="metric-row"><span class="m-label">Team Balance Score (TBS)</span><span class="m-val" style="color: var(--theme-color); font-family: monospace; font-weight: bold;">${m.tbs}</span></div>
    <div class="metric-row"><span class="m-label">Primary Specialization Coverage</span><span class="m-val">${m.primaryCount}/${fetched < 6 ? fetched : 6} (${m.pct}%)</span></div>
    <div class="metric-row"><span class="m-label">Roster Average BST</span><span class="m-val" style="font-family: monospace;">${m.avgBST}</span></div>
    <div class="metric-row"><span class="m-label">Region Constraint Range</span><span class="m-val">Generation ${gen} (${rangeText})</span></div>
    <div class="metric-row"><span class="m-label">Banned Categories</span><span class="m-val">Legendaries, Mythicals, Ultra Beasts, and Paradoxes (restricted ids)</span></div>`;
}

export function renderTacticalAdvisory(team, type, region) {
  const card = document.getElementById('expCard');
  if (!card) return;
  card.style.display = 'block';
  card.innerHTML = `
    <div class="info-title"><i class="ti ti-message-dots" aria-hidden="true"></i> Tactical Briefing &amp; Strategy</div>
    <div class="exp-text" id="expText">
      <div class="tactical-lore">${generateLocalLore(team, type, region)}</div>
    </div>`;
}

export function updateThemeColors(type) {
  const root = document.documentElement;
  const theme = TYPE_THEMES[type];
  if (theme) {
    root.style.setProperty('--theme-color', theme.color);
    root.style.setProperty('--theme-color-glow', theme.glow);
  }
}

export function toggleSprites() {
  const toggle = document.getElementById('spriteToggle');
  const grid = document.getElementById('teamGrid');
  if (!grid) return;
  
  const isRetro = toggle ? toggle.checked : false;
  if (isRetro) {
    grid.classList.add('retro-mode');
  } else {
    grid.classList.remove('retro-mode');
  }
}
