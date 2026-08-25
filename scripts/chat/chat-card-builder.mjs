/**
 * Construtor de chat cards do Cypher 2026.
 *
 * Modelo único para toda mensagem enviada ao chat.
 *
 * Layout compacto (design do projeto):
 *   ┌──────────────────────────────────────────┐
 *   │ [avatar] Nome (Jogador)           [trash] │
 *   ├───────────────────────────┬──────────────┤
 *   │ [ícone] TÍTULO            │              │
 *   │ subtítulo                 │   RESULTADO  │
 *   │ [tags]                    │    valor     │
 *   │ ▸ descrição (colapsável)  │              │
 *   │ ┌────────┬────────┬──────┐│              │
 *   │ │DIFF    │ CUSTO  │ DANO ││ ← grid 1    │
 *   │ │4 (12)  │ 5 Mt   │  7   ││   linha     │
 *   │ └────────┴────────┴──────┘│              │
 *   │  (detalhes na célula)     │              │
 *   │ ✅ Sucesso · Venceu 4     │              │ ← banner fino
 *   │ [🔁] [🪙]                 │              │ ← botões compactos
 *   └───────────────────────────┴──────────────┘
 *
 * (Layout de rolagem inspirado no cyphersystem-foundryvtt de mrkwnzl.)
 */

/**
 * Retorna o nome do jogador dono do ator (ownership nível 3).
 * @param {Actor|object|null} actor
 * @returns {string}
 */
export function getPlayerName(actor) {
  if (!actor) return "";
  const ownership = actor.ownership;
  if (ownership && typeof ownership === "object") {
    const ownerId = Object.keys(ownership).find((id) => id !== "default" && Number(ownership[id]) >= 3);
    if (ownerId) {
      const user = game.users?.get(ownerId);
      if (user) return String(user.name ?? "");
    }
  }
  return "";
}

/**
 * Faixa superior do card: avatar + nome do personagem + (jogador).
 * @param {Actor|object|null} actor
 * @returns {string}
 */
export function buildActorHeader(actor) {
  if (!actor) return "";
  const name = String(actor.name ?? "");
  const img = actor.img || "icons/svg/mystery-man.svg";
  const player = getPlayerName(actor);
  return `
    <div class="chat-actor-strip">
      <img src="${img}" class="chat-actor-avatar" alt="" />
      <span class="chat-actor-name">${name}</span>
      ${player ? `<span class="chat-actor-player">(${player})</span>` : ""}
    </div>
  `;
}

/**
 * Monta um chat card completo com a faixa do ator no topo.
 *
 * A API atual (actor, modifier, title, subtitle, tags, description, img,
 * result, resultLabel) é mantida para compatibilidade com os callers
 * existentes (dice tray, artifacts, shield, rally, treatment, texto).
 *
 * Os parâmetros difficultyBox, costBox, damageBox, outcome e buttons
 * ativam o layout de rolagem expandido (grid compacto + banner).
 *
 * @param {object} params
 * @param {Actor|object|null} params.actor       Ator origem da mensagem
 * @param {string} [params.modifier]             Modificador visual (item-card, roll, rally, treatment, recovery, chat-text-message)
 * @param {string} [params.title]                Título do conteúdo
 * @param {string} [params.subtitle]             Subtítulo (linha discreta)
 * @param {string} [params.tags]                 HTML das pills (chat-card-tags)
 * @param {string} [params.description]          HTML da descrição (colapsável)
 * @param {string} [params.img]                  Ícone do item (opcional)
 * @param {number} [params.result]               Resultado do dado na coluna lateral
 * @param {string} [params.resultLabel]          Rótulo do resultado (default: i18n CYPHER2026.Roll.Result)
 * @param {object} [params.difficultyBox]        Célula de dificuldade
 * @param {string} params.difficultyBox.title    Rótulo da célula (ex: "Dificuldade")
 * @param {string} params.difficultyBox.value    Valor principal (ex: "4 (12)")
 * @param {string} params.difficultyBox.details  HTML detalhado (expande na célula)
 * @param {object} [params.costBox]              Célula de custo
 * @param {string} params.costBox.title
 * @param {string} params.costBox.value
 * @param {string} params.costBox.details
 * @param {object} [params.damageBox]            Célula de dano
 * @param {string} params.damageBox.title
 * @param {string} params.damageBox.value
 * @param {string} params.damageBox.details
 * @param {object} [params.outcome]              Banner de resultado
 * @param {string} params.outcome.boxClass       Classe CSS (box1718, box1920, box1)
 * @param {string} params.outcome.content        HTML interno (1 linha)
 * @param {string} [params.buttons]              HTML dos botões de ação (reroll, regain)
 * @param {object} [params.rollRow]              Linha de rolagem no lugar das tags (ataques)
 * @param {string} params.rollRow.label          Rótulo do dado (ex: "Rolado")
 * @param {number|string} params.rollRow.result  Valor do dado
 * @param {string} params.rollRow.outcome        HTML do bloco de sucesso (usa .roll-outcome)
 * @param {string} [params.rollRow.boxClass]     Classe de cor do bloco (box1718, box1920, box1)
 * @returns {string}
 */
export function buildChatCard({
  actor = null,
  modifier = "item-card",
  title = "",
  subtitle = "",
  tags = "",
  description = "",
  img = "",
  result = null,
  resultLabel = null,
  difficultyBox = null,
  costBox = null,
  damageBox = null,
  outcome = null,
  buttons = "",
  rollRow = null
} = {}) {
  const hasResult = result !== null && result !== undefined;
  const label = resultLabel ?? (game?.i18n ? game.i18n.localize("CYPHER2026.Roll.Result") : "Result");

  // Grid compacto: dificuldade | custo | dano em uma única linha
  const cells = [difficultyBox, costBox, damageBox].filter(Boolean);
  const rollGrid = cells.length ? `
    <div class="roll-stats-grid has-${cells.length}">
      ${difficultyBox ? `
        <div role="button" tabindex="0" class="roll-stat-cell" data-stat="difficulty" title="${i18n("CYPHER2026.Roll.ShowDetails")}">
          <span class="stat-label">${difficultyBox.title}</span>
          <span class="stat-value">${difficultyBox.value}</span>
          <span class="stat-details">${difficultyBox.details}</span>
        </div>` : ""}
      ${costBox ? `
        <div role="button" tabindex="0" class="roll-stat-cell" data-stat="cost" title="${i18n("CYPHER2026.Roll.ShowDetails")}">
          <span class="stat-label">${costBox.title}</span>
          <span class="stat-value">${costBox.value}</span>
          <span class="stat-details">${costBox.details}</span>
        </div>` : ""}
      ${damageBox ? `
        <div role="button" tabindex="0" class="roll-stat-cell" data-stat="damage" title="${i18n("CYPHER2026.Roll.ShowDetails")}">
          <span class="stat-label">${damageBox.title}</span>
          <span class="stat-value">${damageBox.value}</span>
          <span class="stat-details">${damageBox.details}</span>
        </div>` : ""}
    </div>` : "";

  // Banner de resultado fino (colorido conforme o d20) — vai na coluna
  // lateral, abaixo do valor do dado
  const outcomeBanner = outcome ? `
    <div class="roll-outcome ${outcome.boxClass}">${outcome.content}</div>` : "";

  // Botões de ação compactos
  const actionButtons = buttons ? `<div class="chat-card-buttons">${buttons}</div>` : "";

  // Linha de rolagem (ataques): dado à esquerda + bloco de sucesso à direita
  const rollRowBlock = rollRow ? `
    <div class="chat-roll-row">
      <div class="chat-roll-dice">
        <span class="result-label">${rollRow.label}</span>
        <span class="result-value">${rollRow.result}</span>
      </div>
      ${rollRow.outcome ? `<div class="roll-outcome ${rollRow.boxClass || ""}">${rollRow.outcome}</div>` : ""}
    </div>` : "";

  // Descrição exibida diretamente (sem caixa colapsada)
  const descriptionBlock = description ? `
    <div class="chat-card-description">${description}</div>` : "";

  return `
    <div class="cypher-chat-card ${modifier}">
      ${buildActorHeader(actor)}
      <div class="chat-card-body">
        <div class="chat-card-main">
          ${title ? `
          <div class="chat-card-header">
            ${img ? `<img src="${img}" class="chat-item-icon" width="28" height="28" />` : ""}
            <div class="chat-header-text">
              <h3 class="chat-card-title">${title}</h3>
              ${subtitle ? `<span class="chat-card-subtitle">${subtitle}</span>` : ""}
            </div>
          </div>` : ""}
          ${rollRowBlock}
          ${tags ? `<div class="chat-card-tags">${tags}</div>` : ""}
          ${descriptionBlock}
          ${rollGrid}
          ${actionButtons}
        </div>
        ${hasResult ? `
        <div class="chat-roll-result">
          <span class="result-label">${label}</span>
          <span class="result-value">${result}</span>
          ${outcomeBanner}
        </div>` : ""}
      </div>
    </div>
  `;
}

/** Helper i18n local (evita repetição de game?.i18n) */
function i18n(key) {
  return (typeof game !== "undefined" && game?.i18n) ? game.i18n.localize(key) : key;
}