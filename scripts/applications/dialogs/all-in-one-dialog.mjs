/**
 * Dialog All-in-One do Cypher 2026.
 *
 * Unifica as rolagens de d20 do sistema (pools, perícias, habilidades e
 * ataques) em um único diálogo com modificadores à esquerda e resumo ao vivo
 * à direita. Ao confirmar, posta o card de chat com o layout de boxes
 * (inspirado no cyphersystem-foundryvtt de mrkwnzl).
 *
 * Rolagens rápidas (dice tray) NÃO passam por aqui — continuam diretas.
 */

import { buildChatCard } from "../../chat/chat-card-builder.mjs";

const RANK_STEPS = {
  inability: -1,
  practiced: 0,
  trained: 1,
  specialized: 2,
  expert: 3
};

const RANK_KEYS = ["inability", "practiced", "trained", "specialized", "expert"];
const BASE_POOL_KEYS = ["might", "speed", "intellect"];

/**
 * Chaves de pool disponíveis na rolagem. Inclui a 4ª pool quando a regra
 * opcional estiver ativa nos settings do sistema.
 */
function getPoolKeys(actor) {
  const keys = [...BASE_POOL_KEYS];
  if (game.settings?.get("cypher-2026", "enableFourthPool")) keys.push("fourth");
  return keys;
}

/**
 * Label exibido para uma pool (nome da 4ª vem dos settings).
 */
function poolLabel(i18n, key) {
  if (key === "fourth") return String(game.settings?.get("cypher-2026", "fourthPoolName") || "Resource");
  return i18n(`CYPHER2026.Stats.${key}`);
}

/**
 * Custo de esforço (Effort) no Cypher System (CCR 12, 287–288):
 *   Fórmula oficial: custo = 1 + 2 × níveis usados.
 * @param {number} totalEffort
 * @returns {number}
 */
function effortCost(totalEffort) {
  if (totalEffort <= 0) return 0;
  return 1 + 2 * totalEffort;
}

// ── Contexto compartilhado (dialog + reroll) ──────────────────────────────

/**
 * Prepara os dados de contexto para uma rolagem all-in-one.
 * Usado tanto pelo dialog quanto pelo reroll.
 * @returns {{ actor, kind, item, stat, fixedSkillKey, i18n, title, typeLabel, img, defaultRank, defaultStat, baseCost, defaultPool, hasDamage, hasEffortDamage, defaultDamage, poolData }}
 */
function prepareRollContext({ actor, kind = "stat", item = null, stat = "might", fixedSkillKey = null }) {
  const i18n = (key) => game.i18n.localize(key);

  let title = "";
  let typeLabel = "";
  let img = "";
  let defaultRank = "practiced";
  let defaultStat = "might";
  let baseCost = 0;
  let defaultPool = "might";
  let hasDamage = false;
  let hasEffortDamage = false;
  let defaultDamage = 0;

  if (kind === "stat") {
    title = stat === "fourth"
      ? String(game.settings?.get("cypher-2026", "fourthPoolName") || "Resource")
      : i18n(`CYPHER2026.Stats.${stat}`);
    typeLabel = "STAT";
    defaultStat = stat;
    defaultPool = stat;
  } else if (kind === "fixedSkill" && fixedSkillKey) {
    const fs = actor.system.fixedSkills?.[fixedSkillKey];
    title = i18n(`CYPHER2026.FixedSkills.${fixedSkillKey}`);
    typeLabel = i18n("TYPES.Item.skill").toUpperCase();
    defaultRank = fs?.rank || "practiced";
    defaultStat = fs?.stat || "speed";
    defaultPool = defaultStat;
  } else if (item) {
    title = item.name;
    img = item.img || "";
    if (kind === "skill") {
      typeLabel = i18n("TYPES.Item.skill").toUpperCase();
      defaultRank = item.system?.rank || "trained";
      defaultStat = item.system?.stat || "might";
      defaultPool = defaultStat;
    } else if (kind === "ability") {
      typeLabel = i18n("TYPES.Item.ability").toUpperCase();
      baseCost = Math.max(0, Number(item.system?.cost ?? 1));
      defaultPool = item.system?.pool || "intellect";
      defaultStat = defaultPool;
      defaultRank = item.system?.kind === "enabler" ? "practiced" : (item.system?.rank || "practiced");
      hasDamage = Boolean(item.system?.isAttack);
      hasEffortDamage = hasDamage;
      defaultDamage = item.system?.damage ?? 4;
      if (hasDamage) {
        typeLabel = (i18n("CYPHER2026.Roll.AttackFlavor") || "").split(":")[0].toUpperCase() || typeLabel;
      }
    } else if (kind === "attack") {
      const isAbility = item.type === "ability";
      typeLabel = isAbility ? i18n("TYPES.Item.ability").toUpperCase() : i18n("TYPES.Item.weapon").toUpperCase();
      defaultRank = item.system?.rank || "practiced";
      defaultPool = item.system?.pool || "might";
      defaultStat = defaultPool;
      hasDamage = true;
      hasEffortDamage = true;
      defaultDamage = item.system?.damage ?? 4;
      baseCost = Math.max(0, Number(item.system?.cost ?? 0));
    }
  }

  // Pools
  const poolData = {};
  for (const key of getPoolKeys(actor)) {
    if (key === "fourth") {
      poolData[key] = {
        current: Number(actor.getFlag("cypher-2026", "fourthPool.current") ?? 0),
        total: Number(actor.getFlag("cypher-2026", "fourthPool.max") ?? 0),
        edge: Number(actor.getFlag("cypher-2026", "fourthPool.edge") ?? 0)
      };
      continue;
    }
    const s = actor.system.stats?.[key];
    poolData[key] = {
      current: s?.current ?? 0,
      total: s?.total ?? s?.base ?? 0,
      edge: s?.edge ?? 0
    };
  }

  // Effort do personagem (limite de uso na rolagem)
  const rawEffort = Number(actor.system?.effort);
  const characterEffort = Number.isFinite(rawEffort) ? Math.max(0, rawEffort) : 6;

  return { actor, kind, item, stat, fixedSkillKey, i18n, title, typeLabel, img, defaultRank, defaultStat, baseCost, defaultPool, hasDamage, hasEffortDamage, defaultDamage, poolData, characterEffort };
}

// ── Cálculos ──────────────────────────────────────────────────────────────

function readForm(form, defaultPool) {
  const rawEffortDamage = form?.effortDamage ? (parseInt(form.effortDamage.value, 10) || 0) : 0;
  return {
    baseDifficulty: parseInt(form?.baseDifficulty?.value, 10) || 0,
    skillLevel: RANK_STEPS[form?.skillLevel?.value] ?? 0,
    assets: parseInt(form?.assets?.value, 10) || 0,
    effort: parseInt(form?.effort?.value, 10) || 0,
    effortDamage: rawEffortDamage,
    bonus: parseInt(form?.bonus?.value, 10) || 0,
    damage: form?.damage ? (parseInt(form.damage.value, 10) || 0) : 0,
    pool: form?.pool?.value || defaultPool
  };
}

function computeForm(f, ctx) {
  const { baseCost, hasDamage, hasEffortDamage, poolData } = ctx;
  const stepMod = f.skillLevel + f.assets + f.effort;
  const finalDifficulty = Math.max(f.baseDifficulty - stepMod, 0);
  const target = finalDifficulty * 3;

  const totalEffort = f.effort + (hasEffortDamage ? f.effortDamage : 0);
  const rawEffortCost = effortCost(totalEffort);
  const edge = poolData[f.pool]?.edge ?? 0;
  const cost = Math.max(baseCost + rawEffortCost - edge, 0);

  const totalDamage = hasDamage ? f.damage + (hasEffortDamage ? f.effortDamage * 3 : 0) : 0;

  return { finalDifficulty, target, cost, totalDamage, totalEffort, edge };
}

// ── Montagem do card de chat ──────────────────────────────────────────────

async function postRollToChat(f, ctx) {
  const { actor, kind, item, stat, fixedSkillKey, i18n, title, typeLabel, img, baseCost, hasDamage, hasEffortDamage, defaultPool, poolData } = ctx;

  const { finalDifficulty, target, cost, totalEffort, edge } = computeForm(f, ctx);
  const rawEffortCost = effortCost(totalEffort);

  const roll = new Roll("1d20");
  await roll.evaluate();
  const rollTotal = roll.total + f.bonus;
  const naturalSpecial = roll.total >= 17;
  const success = naturalSpecial || rollTotal >= target;

  // ── Débito automático ──────────────────────────────────────────────────
  if (cost > 0) {
    const pool = poolData[f.pool];
    if (pool && pool.current < cost) {
      const poolName = poolLabel(i18n, f.pool);
      ui.notifications.warn(
        game.i18n.format("CYPHER2026.AllInOne.NotEnoughPoints", {
          pool: poolName,
          current: pool.current,
          needed: cost
        })
      );
      return;
    }
    if (pool) {
      if (f.pool === "fourth") {
        await actor.setFlag("cypher-2026", "fourthPool.current", Math.max(0, pool.current - cost));
      } else {
        await actor.update({ [`system.stats.${f.pool}.current`]: Math.max(0, pool.current - cost) });
      }
    }
  }

  // ── Tags ───────────────────────────────────────────────────────────────
  // Layout unificado: nenhum tipo de rolagem usa pills — a rolagem + bloco
  // de sucesso (rollRow) ocupam o lugar das tags.
  const tags = "";

  // ── Grid compacto de stats (mrkwnzl-style) ─────────────────────────────

  // Difficulty cell
  const formatStep = (v) => (v > 0 ? `+${v}` : String(v));
  const difficultyDetails = `
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.BaseDifficulty")}:</span> <strong>${f.baseDifficulty}</strong><br>
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.SkillLevel")}:</span> <strong>${formatStep(f.skillLevel)}</strong><br>
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.Assets")}:</span> <strong>${f.assets}</strong><br>
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.Effort")}:</span> <strong>${f.effort}</strong>
    ${f.bonus ? `<br><span class="detail-label">${i18n("CYPHER2026.AllInOne.Bonus")}:</span> <strong>${f.bonus}</strong>` : ""}
  `;

  // Cost cell
  const costDetails = `
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.BaseCost")}:</span> <strong>${baseCost}</strong><br>
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.EffortCost")}:</span> <strong>${rawEffortCost}</strong><br>
    <span class="detail-label">${i18n("CYPHER2026.AllInOne.EdgeLabel")}:</span> <strong>${edge}</strong>
  `;

  // ── Outcome (bloco de resultado à direita do dado) ─────────────────────

  // boxClass: barra de cor conforme o d20
  let boxClass = "";
  if (roll.total >= 17 && roll.total <= 18) boxClass = "box1718";
  else if (roll.total >= 19 && roll.total <= 20) boxClass = "box1920";
  else if (roll.total === 1) boxClass = "box1";

  const beatenDifficulty = finalDifficulty;

  // Bônus de dano da rolagem natural (17→+1, 18→+2, 19→+3, 20→+4)
  const rollBonusDamage = roll.total === 17 ? 1 : roll.total === 18 ? 2 : roll.total === 19 ? 3 : roll.total === 20 ? 4 : 0;

  // Linha de resultado: [Critical] Success/Failure to Beat Diff X
  const resultKey = roll.total === 1
    ? "ChatFailureBeat"
    : (roll.total >= 19 ? "ChatCriticalSuccessBeat" : (success ? "ChatSuccessBeat" : "ChatFailureBeat"));
  const resultClass = (roll.total === 1 || !success) ? "intrusion" : "effect1920";
  const resultLine = `<span class="roll-effect ${resultClass}">${i18n(`CYPHER2026.AllInOne.${resultKey}`).replace("{difficulty}", beatenDifficulty)}</span>`;

  // Intrusão do Mestre (natural 1)
  const gmLine = roll.total === 1
    ? `<span class="roll-effect intrusion">${i18n("CYPHER2026.AllInOne.EffectGMI")}</span>`
    : "";

  // Bônus de rolagem (apenas o bônus do roll atual, em ataques com dano)
  let bonusLine = "";
  if (hasDamage && rollBonusDamage > 0) {
    const bonusKey = roll.total === 19 ? "RollBonus19" : roll.total === 20 ? "RollBonus20" : (roll.total === 17 ? "Effect17" : "Effect18");
    const bonusClass = roll.total >= 19 ? "effect1920" : "effect1718";
    bonusLine = `<span class="roll-effect ${bonusClass}">${i18n("CYPHER2026.AllInOne.NaturalBonus")}: ${i18n(`CYPHER2026.AllInOne.${bonusKey}`)}</span>`;
  }

  // Dano: sempre presente em ataques — Y = base + esforço-dano + bônus natural
  let damageLine = "";
  if (hasDamage) {
    const or = i18n("CYPHER2026.AllInOne.Or");
    const effortDmg = hasEffortDamage ? f.effortDamage * 3 : 0;
    const low = f.damage + effortDmg;
    let value, calc;
    if (roll.total === 19 || roll.total === 20) {
      // Duas opções: dano normal (base + esforço) ou dano + bônus crítico
      value = `${low} ${or} ${low + rollBonusDamage}`;
      calc = `${f.damage}${effortDmg > 0 ? ` + ${effortDmg}` : ""} ${or} ${f.damage}${effortDmg > 0 ? ` + ${effortDmg}` : ""} + ${rollBonusDamage}`;
    } else {
      const total = low + rollBonusDamage;
      value = String(total);
      const parts = [String(f.damage)];
      if (effortDmg > 0) parts.push(`+ ${effortDmg}`);
      if (rollBonusDamage > 0) parts.push(`+ ${rollBonusDamage}`);
      calc = parts.join(" ");
    }
    const calcHtml = (calc !== value) ? ` <span class="roll-detail-calc">(${calc})</span>` : "";
    damageLine = `<span class="roll-damage-line"><span class="roll-detail-label">${i18n("CYPHER2026.AllInOne.Damage")}:</span> <strong>${value}</strong>${calcHtml}</span>`;
  }

  // Can Beat Difficulty Z: sempre — Z = piso((dado + bônus)/3) + perícia + assets + effort
  const canBeat = Math.max(Math.floor((roll.total + f.bonus) / 3) + f.skillLevel + f.assets + f.effort, 0);
  const canBeatLine = `<span class="roll-can-beat">${i18n("CYPHER2026.AllInOne.CanBeatDifficulty").replace("{difficulty}", `<strong>${canBeat}</strong>`)}</span>`;

  const outcomeContent = [resultLine, gmLine, bonusLine, damageLine, canBeatLine].filter(Boolean).join("");

  // ── Botões de ação ────────────────────────────────────────────────────

  // Serializa dados para reroll
  const rollData = {
    kind,
    actorId: actor.uuid || actor.id,
    itemId: item?.id || null,
    stat,
    fixedSkillKey,
    form: {
      baseDifficulty: f.baseDifficulty,
      skillLevel: Object.keys(RANK_STEPS).find(k => RANK_STEPS[k] === f.skillLevel) || "practiced",
      assets: f.assets,
      effort: f.effort,
      effortDamage: f.effortDamage,
      bonus: f.bonus,
      damage: f.damage,
      pool: f.pool
    }
  };

  const buttons = `
    <a class="chat-card-action reroll-stat" data-roll-data='${JSON.stringify(rollData)}' title="${i18n("CYPHER2026.AllInOne.Reroll")}">
      <i class="fas fa-dice-d20"></i>
    </a>
    ${roll.total === 20 && cost > 0 ? `
    <a class="chat-card-action regain-points" data-actor-uuid="${actor.uuid || actor.id}" data-cost="${cost}" data-pool="${f.pool}" title="${i18n("CYPHER2026.AllInOne.RegainPoints")}">
      <i class="fas fa-coins"></i>
    </a>` : ""}
  `;

  // ── Description (item description) ─────────────────────────────────────
  const description = item?.system?.description?.trim() ? item.system.description : "";

  // Layout unificado: rolagem + bloco de sucesso na linha principal (rollRow),
  // coluna lateral e tags são omitidas para todos os tipos de rolagem.
  const rollRow = {
    label: i18n("CYPHER2026.AllInOne.Rolled"),
    result: roll.total,
    outcome: outcomeContent,
    boxClass
  };

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: buildChatCard({
      actor,
      modifier: hasDamage ? "item-card" : "roll",
      title,
      subtitle: typeLabel,
      img,
      tags: "",
      description,
      resultLabel: null,
      result: null,
      difficultyBox: {
        title: i18n("CYPHER2026.AllInOne.FinalDifficulty"),
        value: `${finalDifficulty} (${target})`,
        details: difficultyDetails
      },
      costBox: {
        title: i18n("CYPHER2026.AllInOne.TotalCost"),
        value: cost > 0 ? `${cost} ${poolLabel(i18n, f.pool)}` : i18n("CYPHER2026.AllInOne.None"),
        details: costDetails
      },
      damageBox: null,
      outcome: null,
      rollRow,
      buttons
    })
  });
}

// ── Dialog ────────────────────────────────────────────────────────────────

/**
 * Abre o dialog All-in-One para uma rolagem de d20.
 * @param {object} params
 * @param {Actor}  params.actor
 * @param {string} params.kind              "stat" | "skill" | "ability" | "attack" | "fixedSkill"
 * @param {Item}   [params.item]
 * @param {string} [params.stat]
 * @param {string} [params.fixedSkillKey]
 */
export function promptAllInOneRoll({ actor, kind = "stat", item = null, stat = "might", fixedSkillKey = null } = {}) {
  if (!actor) return;

  const ctx = prepareRollContext({ actor, kind, item, stat, fixedSkillKey });
  const { i18n, title, typeLabel, img, defaultRank, defaultStat, baseCost, defaultPool, hasDamage, hasEffortDamage, defaultDamage, poolData, characterEffort } = ctx;

  const defaultDifficulty = 2;

  // ── Helpers de campo ──────────────────────────────────────────────────
  // Stepper: campo numérico com botões − / + e edição direta.
  // "extra" permite atributos adicionais (ex.: grupo de limite de effort).
  const stepperField = (name, value, min, max, extra = "") => `
    <div class="aio-stepper">
      <button type="button" class="aio-step-btn" data-dir="-1" tabindex="-1" aria-label="−">−</button>
      <input type="number" name="${name}" value="${value}" min="${min}" max="${max}" ${extra} inputmode="numeric" />
      <button type="button" class="aio-step-btn" data-dir="1" tabindex="-1" aria-label="+">+</button>
    </div>`;

  const modRow = (label, control) => `
    <div class="aio-mod-row"><label>${label}</label>${control}</div>`;

  const rankOptions = RANK_KEYS.map((rk) =>
    `<option value="${rk}" ${rk === defaultRank ? "selected" : ""}>${i18n(`CYPHER2026.SkillRank.${rk}`)}</option>`
  ).join("");

  // Campos de ataque
  const attackModifiers = hasDamage ? `
    <h4 class="aio-heading aio-attack-heading">${i18n("CYPHER2026.AllInOne.AttackModifiers")}</h4>
    ${hasEffortDamage ? modRow(i18n("CYPHER2026.AllInOne.EffortDamage") + ` (${characterEffort})`, stepperField("effortDamage", 0, 0, characterEffort, 'data-total-group="effort"')) : ""}
    ${modRow(i18n("CYPHER2026.AllInOne.Damage"), stepperField("damage", defaultDamage, 0, 100))}
  ` : "";

  // Seletor de pool (segmentado, com current/total/edge de cada pool)
  const poolRadios = getPoolKeys(actor).map((k) => {
    const p = poolData[k];
    return `
      <label class="aio-pool-option ${k === defaultPool ? "selected" : ""}">
        <input type="radio" name="pool" value="${k}" ${k === defaultPool ? "checked" : ""} />
        <span class="aio-pool-chip">
          <span class="aio-pool-chip-name">${poolLabel(i18n, k)}</span>
          <span class="aio-pool-chip-values">${p.current}/${p.total}<em>E${p.edge}</em></span>
        </span>
      </label>`;
  }).join("");

  const damageSummaryRow = hasDamage ? `
    <div class="aio-summary-row"><span>${i18n("CYPHER2026.AllInOne.TotalDamage")}</span><strong id="aio-summary-damage">${defaultDamage}</strong></div>
  ` : "";

  const content = `
    <div class="cypher-dialog-form cypher-all-in-one-form">
      <div class="aio-item-preview">
        <div class="aio-avatars">
          <div class="aio-icon-wrap">
            <img src="${actor.img || "icons/svg/mystery-man.svg"}" class="aio-actor-avatar" alt="" />
          </div>
          ${img ? `
          <div class="aio-icon-wrap">
            <img src="${img}" class="aio-item-icon" alt="" />
          </div>` : ""}
        </div>
        <div class="aio-item-text">
          <span class="aio-item-name">${title}</span>
          <span class="aio-item-type">${typeLabel}</span>
        </div>
      </div>
      <div class="aio-layout">
        <div class="aio-column aio-modifiers">
          <h4 class="aio-heading">${i18n("CYPHER2026.AllInOne.BasicModifiers")}</h4>
          ${modRow(i18n("CYPHER2026.AllInOne.BaseDifficulty"), stepperField("baseDifficulty", defaultDifficulty, 0, 10))}
          ${modRow(i18n("CYPHER2026.AllInOne.SkillLevel"), `<select name="skillLevel">${rankOptions}</select>`)}
          ${modRow(i18n("CYPHER2026.AllInOne.Assets"), stepperField("assets", 0, 0, 3))}
          ${modRow(i18n("CYPHER2026.AllInOne.Effort") + ` (${characterEffort})`, stepperField("effort", 0, 0, characterEffort, 'data-total-group="effort"'))}
          ${modRow(i18n("CYPHER2026.AllInOne.Bonus"), stepperField("bonus", 0, -10, 10))}
          ${attackModifiers}
        </div>
        <div class="aio-column aio-summary">
          <h4 class="aio-heading">${i18n("CYPHER2026.AllInOne.Summary")}</h4>
          <div class="aio-summary-row"><span>${i18n("CYPHER2026.AllInOne.FinalDifficulty")}</span><strong id="aio-summary-difficulty">${defaultDifficulty}</strong></div>
          <div class="aio-summary-row"><span>${i18n("CYPHER2026.AllInOne.TargetNumber")}</span><strong id="aio-summary-target">${defaultDifficulty * 3}</strong></div>
          <div class="aio-summary-row"><span>${i18n("CYPHER2026.AllInOne.TotalCost")}</span><span class="aio-summary-cost"><strong id="aio-summary-cost">0</strong><em id="aio-summary-cost-pool">${poolLabel(i18n, defaultPool)} · E${poolData[defaultPool]?.edge ?? 0}</em></span></div>
          ${damageSummaryRow}
          <div class="aio-summary-divider"></div>
          <h4 class="aio-heading">${i18n("CYPHER2026.AllInOne.PoolSelect")}</h4>
          <div class="aio-pool-select" role="radiogroup" aria-label="${i18n("CYPHER2026.AllInOne.PoolSelect")}">${poolRadios}</div>
        </div>
      </div>
    </div>
  `;

  function updateSummary(form) {
    const f = readForm(form, defaultPool);
    const { finalDifficulty, target, cost, totalDamage, edge } = computeForm(f, ctx);
    const el = (id) => form.querySelector(id);
    const st = (id, val) => { const n = el(id); if (n) n.textContent = val; };
    st("#aio-summary-difficulty", finalDifficulty);
    st("#aio-summary-target", target);
    st("#aio-summary-cost", cost);
    const poolLabelEl = el("#aio-summary-cost-pool");
    if (poolLabelEl) poolLabelEl.textContent = `${poolLabel(i18n, f.pool)} · E${edge}`;
    if (hasDamage) st("#aio-summary-damage", totalDamage);
  }

  const dialog = new foundry.applications.api.DialogV2({
    classes: ["cypher-dialog", "cypher-all-in-one"],
    window: { title: `${i18n("CYPHER2026.AllInOne.Title")} — ${title}` },
    content,
    buttons: [
      {
        action: "roll",
        label: i18n("CYPHER2026.AllInOne.Roll"),
        icon: "fas fa-dice-d20",
        default: true,
        callback: async (event, button) => {
          const form = button.form;
          // Garantia final: effort + effortDamage <= characterEffort
          const effortInput = form?.querySelector('[name="effort"]');
          const effortDmgInput = form?.querySelector('[name="effortDamage"]');
          if (effortInput && effortDmgInput) {
            const e = parseInt(effortInput.value, 10) || 0;
            const ed = parseInt(effortDmgInput.value, 10) || 0;
            if (e + ed > characterEffort) {
              effortDmgInput.value = Math.max(0, ed - (e + ed - characterEffort));
            }
          }
          const f = readForm(form, defaultPool);
          await postRollToChat(f, ctx);
        }
      },
      {
        action: "cancel",
        label: i18n("CYPHER2026.AllInOne.Cancel"),
        icon: "fas fa-times"
      }
    ]
  });

  dialog.render({ force: true }).then(() => {
    const form = dialog.element?.querySelector("form");
    if (!form) return;
    const refresh = () => updateSummary(form);

    // Limite de effort: effort + effortDamage <= characterEffort (grupo "effort")
    const enforceEffortTotal = (input) => {
      if (!input.dataset.totalGroup) return;
      const otherEl = form.querySelector(`[data-total-group="${input.dataset.totalGroup}"]:not([name="${input.name}"])`);
      if (!otherEl) return;
      const maxTotal = parseInt(input.max, 10) || 0;
      const otherVal = parseInt(otherEl.value, 10) || 0;
      const min = input.min === "" ? -Infinity : parseInt(input.min, 10);
      const current = parseInt(input.value, 10) || 0;
      input.value = Math.min(current, Math.max(maxTotal - otherVal, min));
    };

    // Steppers: − / + / scroll / edição direta
    form.querySelectorAll(".aio-stepper").forEach((stepper) => {
      const input = stepper.querySelector("input");
      const bump = (dir) => {
        const min = input.min === "" ? -Infinity : parseInt(input.min, 10);
        const max = input.max === "" ? Infinity : parseInt(input.max, 10);
        let newVal = (parseInt(input.value, 10) || 0) + dir;
        // Ao incrementar em um grupo com limite de total, capa no espaço restante
        if (dir > 0 && input.dataset.totalGroup) {
          const otherEl = form.querySelector(`[data-total-group="${input.dataset.totalGroup}"]:not([name="${input.name}"])`);
          if (otherEl) {
            const maxTotal = parseInt(input.max, 10) || 0;
            const otherVal = parseInt(otherEl.value, 10) || 0;
            newVal = Math.min(newVal, Math.max(maxTotal - otherVal, min));
          }
        }
        input.value = Math.min(Math.max(newVal, min), max);
        refresh();
      };
      const minus = stepper.querySelector('[data-dir="-1"]');
      const plus = stepper.querySelector('[data-dir="1"]');
      if (minus) minus.addEventListener("click", () => bump(-1));
      if (plus) plus.addEventListener("click", () => bump(1));
      input.addEventListener("wheel", (e) => {
        e.preventDefault();
        bump(e.deltaY < 0 ? 1 : -1);
      }, { passive: false });
      input.addEventListener("input", refresh);
      input.addEventListener("change", () => {
        enforceEffortTotal(input);
        refresh();
      });
    });

    // Select de perícia
    form.querySelector('select[name="skillLevel"]')?.addEventListener("change", refresh);

    // Rádios de pool — atualiza classe .selected no chip
    form.querySelectorAll('input[name="pool"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        form.querySelectorAll(".aio-pool-option").forEach((opt) => {
          opt.classList.toggle("selected", opt.querySelector("input").checked);
        });
        refresh();
      });
    });

    refresh();
  });
}

// ── Reroll ─────────────────────────────────────────────────────────────────

/**
 * Executa um reroll direto (sem dialog) com os dados de uma rolagem anterior.
 * @param {object} params  Mesmo de promptAllInOneRoll + form
 * @param {object} params.form Valores do formulário
 */
export async function rerollAllInOne({ actor, kind = "stat", item = null, stat = "might", fixedSkillKey = null, form = {} } = {}) {
  if (!actor) return;
  const ctx = prepareRollContext({ actor, kind, item, stat, fixedSkillKey });
  const f = {
    baseDifficulty: form.baseDifficulty ?? 0,
    skillLevel: RANK_STEPS[form.skillLevel] ?? 0,
    assets: form.assets ?? 0,
    effort: form.effort ?? 0,
    effortDamage: form.effortDamage ?? 0,
    bonus: form.bonus ?? 0,
    damage: form.damage ?? 0,
    pool: form.pool || ctx.defaultPool
  };
  await postRollToChat(f, ctx);
}