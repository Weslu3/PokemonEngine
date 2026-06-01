import './style.css';
import { GEN_RANGE } from './config.js';
import { buildTeam } from './engine.js';
import { 
  setS, 
  renderSummary, 
  renderTeam, 
  renderDefenseAnalysis, 
  renderModelCard, 
  renderTacticalAdvisory, 
  updateThemeColors, 
  toggleSprites 
} from './ui.js';

async function runEngine() {
  const regionSel = document.getElementById('regionSel');
  const typeSel = document.getElementById('typeSel');
  const btn = document.getElementById('genBtn');
  
  if (!regionSel || !typeSel || !btn) return;
  
  const region = regionSel.value;
  const type = typeSel.value;
  
  if (!region || !type) {
    alert('Please select both a region and a type.');
    return;
  }

  // Set loading state and clear prior inputs
  btn.disabled = true;
  
  const summaryStrip = document.getElementById('summaryStrip');
  const teamGrid = document.getElementById('teamGrid');
  const defenseCard = document.getElementById('defenseCard');
  const modelCard = document.getElementById('modelCard');
  const expCard = document.getElementById('expCard');
  
  if (teamGrid) teamGrid.innerHTML = '';
  if (summaryStrip) summaryStrip.style.display = 'none';
  if (defenseCard) defenseCard.style.display = 'none';
  if (modelCard) modelCard.style.display = 'none';
  if (expCard) expCard.style.display = 'none';

  updateThemeColors(type);

  try {
    const result = await buildTeam(region, type, setS);
    
    // Clear status loader
    setS('');
    
    // Render team results
    renderSummary(region, type, result.team.length);
    renderTeam(result.team, type, region);
    renderDefenseAnalysis(result.team);
    
    const range = GEN_RANGE[result.gen];
    const rangeText = `#${String(range[0]).padStart(3, '0')} &ndash; #${String(range[1]).padStart(3, '0')}`;
    
    renderModelCard(
      {
        tbs: result.tbs,
        primaryCount: result.primaryCount,
        pct: Math.round((result.primaryCount / result.team.length) * 100),
        avgBST: result.avgBST
      },
      result.fetchedCount,
      result.finalEvosCount,
      result.eligibleCount,
      type,
      region,
      result.gen,
      rangeText
    );
    
    renderTacticalAdvisory(result.team, type, region);
  } catch (error) {
    setS(error.message, true);
    console.error(error);
  } finally {
    btn.disabled = false;
  }
}

// Initialize listeners on DOM load
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('genBtn');
  const toggle = document.getElementById('spriteToggle');
  
  if (btn) {
    btn.addEventListener('click', runEngine);
  }
  if (toggle) {
    toggle.addEventListener('change', toggleSprites);
  }
});
