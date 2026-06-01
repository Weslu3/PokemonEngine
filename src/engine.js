import { REGION_GEN, GEN_RANGE, LEGENDARIES, TYPE_CHART } from './config.js';

let pokeCache = {};
let chainCache = {};
let speciesCache = {};

function genOfId(id) {
  for (const [g, [s, e]] of Object.entries(GEN_RANGE)) {
    if (id >= s && id <= e) return parseInt(g);
  }
  return null;
}

function regionOfGen(gen) {
  return {
    1: 'kanto',
    2: 'johto',
    3: 'hoenn',
    4: 'sinnoh',
    5: 'unova',
    6: 'kalos',
    7: 'alola',
    8: 'galar',
    9: 'paldea'
  }[gen] || 'unknown';
}

async function apiFetch(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`API error: ${url}`);
  return r.json();
}

export async function fetchPoke(id) {
  if (pokeCache[id]) return pokeCache[id];
  try {
    const d = await apiFetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const gen = genOfId(id);
    const p = {
      id,
      name: d.name,
      gen,
      region: regionOfGen(gen),
      types: d.types.map(t => t.type.name),
      stats: {
        hp: d.stats[0].base_stat,
        attack: d.stats[1].base_stat,
        defense: d.stats[2].base_stat,
        'special-attack': d.stats[3].base_stat,
        'special-defense': d.stats[4].base_stat,
        speed: d.stats[5].base_stat
      },
      artwork: d.sprites?.other?.['official-artwork']?.front_default || d.sprites?.other?.home?.front_default || d.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      sprite: d.sprites?.front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      total: d.stats.reduce((a, s) => a + s.base_stat, 0)
    };
    pokeCache[id] = p;
    return p;
  } catch (e) {
    return null;
  }
}

export async function getEvolutionChainIds(pokemonId) {
  if (speciesCache[pokemonId] !== undefined) return speciesCache[pokemonId];
  try {
    const sp = await apiFetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`);
    const chainUrl = sp.evolution_chain?.url;
    if (!chainUrl) {
      speciesCache[pokemonId] = null;
      return null;
    }
    const chainParts = chainUrl.split('/').filter(Boolean);
    const chainId = parseInt(chainParts[chainParts.length - 1]);
    if (chainCache[chainId] !== undefined) {
      speciesCache[pokemonId] = chainId;
      return chainId;
    }
    const chainData = await apiFetch(chainUrl);
    const ids = [];
    function walk(link) {
      const parts = link.species.url.split('/').filter(Boolean);
      ids.push(parseInt(parts[parts.length - 1]));
      for (const ev of link.evolves_to) walk(ev);
    }
    walk(chainData.chain);
    chainCache[chainId] = ids;
    speciesCache[pokemonId] = chainId;
    return chainId;
  } catch (e) {
    speciesCache[pokemonId] = null;
    return null;
  }
}

export function scoreP(p, type) {
  const primary = p.types[0] === type ? 1.0 : 0.0;
  const secondary = p.types[1] === type ? 0.7 : 0.0;
  const tScore = Math.max(primary, secondary);
  const sScore = p.total / 600;
  const dual = p.types.length > 1 ? 0.1 : 0.0;
  return +(tScore * 0.55 + sScore * 0.35 + dual * 0.10).toFixed(4);
}

export function getPokeMultipliers(types) {
  const mults = {};
  for (const t of Object.keys(TYPE_CHART)) {
    mults[t] = 1.0;
  }
  for (const t of types) {
    const chart = TYPE_CHART[t];
    if (chart) {
      for (const w of chart.weaknesses) mults[w] *= 2.0;
      for (const r of chart.resistances) mults[r] *= 0.5;
      for (const i of chart.immunities) mults[i] *= 0.0;
    }
  }
  return mults;
}

export function generateLocalLore(team, type, region) {
  if (team.length === 0) return "";
  
  let ace = team[0];
  for (const p of team) {
    if (p.total > ace.total) ace = p;
  }
  
  const avgSpe = team.reduce((sum, p) => sum + p.stats.speed, 0) / team.length;
  const avgAtk = team.reduce((sum, p) => sum + p.stats.attack + p.stats['special-attack'], 0) / (team.length * 2);
  const avgDef = team.reduce((sum, p) => sum + p.stats.defense + p.stats['special-defense'], 0) / (team.length * 2);
  
  let teamStyle = "well-balanced and versatile combat style";
  if (avgSpe > 95) {
    teamStyle = "blazing speed and high offensive pressure";
  } else if (avgDef > 95) {
    teamStyle = "fortress-like defensive bulk and durability";
  } else if (avgAtk > 105) {
    teamStyle = "raw physical and special striking power";
  }
  
  const defenseCounts = {};
  for (const t of Object.keys(TYPE_CHART)) {
    defenseCounts[t] = { weak: 0, resist: 0, immune: 0 };
  }
  
  for (const p of team) {
    const mults = getPokeMultipliers(p.types);
    for (const [t, m] of Object.entries(mults)) {
      if (m > 1.0) defenseCounts[t].weak++;
      else if (m < 1.0 && m > 0.0) defenseCounts[t].resist++;
      else if (m === 0.0) defenseCounts[t].immune++;
    }
  }
  
  let majorVulnerabilities = [];
  for (const [t, stats] of Object.entries(defenseCounts)) {
    if (stats.weak >= Math.ceil(team.length / 2)) {
      majorVulnerabilities.push(t);
    }
  }
  
  let vulnerabilityClause = "maintaining a highly stable defensive spread across the board.";
  if (majorVulnerabilities.length > 0) {
    const listStr = majorVulnerabilities.map(v => v.charAt(0).toUpperCase() + v.slice(1)).join(', ');
    vulnerabilityClause = `but challengers can exploit shared weaknesses to <strong>${listStr}</strong> if not covered by strategic dual-typing.`;
  }
  
  const aceName = ace.name.charAt(0).toUpperCase() + ace.name.slice(1);
  const typeCapitalized = type.charAt(0).toUpperCase() + type.slice(1);
  const regionCapitalized = region.charAt(0).toUpperCase() + region.slice(1);
  
  return `As the Gym Leader of the <strong>${regionCapitalized}</strong> region, your <strong>${typeCapitalized}</strong>-type roster showcases a <strong>${teamStyle}</strong>. Your designated Ace is <strong>${aceName}</strong> (BST ${ace.total}), leading the charge with its formidable stat spread. The team is optimized for final-evolved synergy, ${vulnerabilityClause} Instruct your squad to leverage their secondary typing defenses to control the battlefield.`;
}

export function getSelectionReason(p, team, type) {
  // Find if it's the Ace (highest BST on this specific team)
  let isAce = true;
  for (const member of team) {
    if (member.total > p.total) {
      isAce = false;
      break;
    }
  }
  
  if (isAce) {
    return `Team Ace: Leads the roster with the highest Base Stat Total (BST ${p.total}) and serves as the ultimate match finisher.`;
  }
  
  // Check if secondary type provides synergy
  if (p.types.length > 1) {
    const secondary = p.types[0] === type ? p.types[1] : p.types[0];
    return `Dual-Type Pivot: Provides valuable ${secondary.toUpperCase()} secondary coverage to offset vulnerabilities and diversify the move pool.`;
  }
  
  // High Speed
  if (p.stats.speed >= 100) {
    return `Speed Sweeper: Leverages high Speed (${p.stats.speed}) to strike first and apply immediate offensive pressure.`;
  }
  
  // High Defense / Special Defense
  if (p.stats.defense >= 100 || p.stats['special-defense'] >= 100) {
    const statVal = Math.max(p.stats.defense, p.stats['special-defense']);
    return `Defensive Bulwark: Offers high stats (${statVal}) to absorb hits and act as a reliable defensive pivot.`;
  }
  
  // Pure type
  return `Type Anchor: Pure ${type.toUpperCase()}-type selected to solidify the team's core identity and maximize specialized type matching.`;
}

export async function buildTeam(region, type, updateStatus) {
  const gen = REGION_GEN[region];
  const [rStart, rEnd] = GEN_RANGE[gen];

  updateStatus(`Fetching all ${type}-type Pokémon from PokéAPI...`);

  const typeData = await apiFetch(`https://pokeapi.co/api/v2/type/${type}`);
  const allTypeIds = typeData.pokemon
    .map(p => {
      const parts = p.pokemon.url.split('/').filter(Boolean);
      return parseInt(parts[parts.length - 1]);
    })
    .filter(id => id > 0 && id <= 1025);

  const regionIds = allTypeIds.filter(id => id >= rStart && id <= rEnd && !LEGENDARIES.has(id));
  updateStatus(`Found ${regionIds.length} native ${region} ${type}-type IDs. Fetching data...`);

  if (regionIds.length === 0) {
    throw new Error(`No native ${region} ${type}-type Pokémon found after restrictions. Try another combination.`);
  }

  const fetched = [];
  for (let i = 0; i < regionIds.length; i++) {
    const id = regionIds[i];
    updateStatus(`Fetching Pokémon data ${i + 1}/${regionIds.length}: #${id}...`);
    const p = await fetchPoke(id);
    if (p) fetched.push(p);
  }

  updateStatus(`Resolving evolution chains for ${fetched.length} Pokémon...`);

  const chainIdMap = {};
  for (let i = 0; i < fetched.length; i++) {
    const p = fetched[i];
    updateStatus(`Resolving evo chain ${i + 1}/${fetched.length}: ${p.name}...`);
    const chainId = await getEvolutionChainIds(p.id);
    chainIdMap[p.id] = chainId;
  }

  updateStatus('Filtering to final evolutions only, then scoring...');

  const poolIds = new Set(fetched.map(p => p.id));

  const finalEvosOnly = fetched.filter(p => {
    const chainId = chainIdMap[p.id];
    if (chainId === null || chainId === undefined) return true;
    const allInChain = chainCache[chainId] || [];
    const nativeChainMembers = allInChain.filter(id => poolIds.has(id));
    const anyHigherEvo = nativeChainMembers.some(id => {
      if (id === p.id) return false;
      const other = pokeCache[id];
      return other && other.total > p.total;
    });
    return !anyHigherEvo;
  });

  updateStatus('Selecting best team...');

  const scored = fetched
    .map(p => ({ ...p, rbScore: scoreP(p, type) }))
    .sort((a, b) => b.rbScore - a.rbScore);

  const team = [];
  const usedIds = new Set();

  for (const p of scored) {
    if (team.length >= 6) break;
    if (usedIds.has(p.id)) continue;

    team.push(p);
    usedIds.add(p.id);
  }

  if (team.length === 0) {
    throw new Error('Could not build a team. Try another combination.');
  }

  // Calculate selection reason for each team member based on final team roles
  for (const p of team) {
    p.reason = getSelectionReason(p, team, type);
  }

  const avgBST = Math.round(team.reduce((a, p) => a + p.total, 0) / team.length);
  const tbs = parseFloat((team.map(p => scoreP(p, type)).reduce((a, b) => a + b, 0) / team.length * 0.7).toFixed(3));
  const primaryCount = team.filter(p => p.types[0] === type).length;

  return {
    team,
    avgBST,
    tbs,
    primaryCount,
    fetchedCount: fetched.length,
    finalEvosCount: finalEvosOnly.length,
    eligibleCount: regionIds.length,
    gen
  };
}
