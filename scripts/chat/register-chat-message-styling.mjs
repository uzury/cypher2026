/**
 * Registra o modelo de card Cypher também para mensagens criadas fora do sistema:
 *  - escrita normal no input do Foundry (IC, OOC, emote e whisper);
 *  - rolagens digitadas no chat (ex.: /r 1d20), com o resultado dentro do card.
 *
 * O hook é apenas de apresentação: o conteúdo armazenado no ChatMessage
 * permanece intacto; só o HTML renderizado é envolvido no card padrão.
 */
import { buildChatCard } from "./chat-card-builder.mjs";

export function registerChatMessageStyling() {
  const TEXT_STYLES = new Set([
    CONST.CHAT_MESSAGE_STYLES.OOC,   // 1
    CONST.CHAT_MESSAGE_STYLES.IC,    // 2
    CONST.CHAT_MESSAGE_STYLES.EMOTE  // 3
  ]);

  Hooks.on("renderChatMessageHTML", (message, html) => {
    if (!message || !html) return;
    if (typeof html.querySelector !== "function") return;

    // Mensagens de sistema: não mexer
    if (message.system && Object.keys(message.system).length) return;

    const content = html.querySelector(".message-content");
    if (!content) return;

    // Ator do emissor
    const actor = ChatMessage.getSpeakerActor(message.speaker)
      || message.author?.character
      || game.user?.character
      || { name: message.alias || game.user?.name || "?", img: "icons/svg/mystery-man.svg" };

    let card = content.querySelector(".cypher-chat-card");

    // Mensagens sem card: envolver no modelo
    if (!card) {
      if (message.isRoll) {
        if (!message.isContentVisible) return;
        const total = message.rolls.reduce((sum, r) => sum + (r.total ?? 0), 0);
        const formula = message.rolls.map((r) => r.formula).join(" + ");
        content.innerHTML = buildChatCard({
          actor,
          modifier: "roll",
          title: formula,
          result: total
        });
      } else {
        if (!TEXT_STYLES.has(message.style)) return;
        const inner = content.innerHTML.trim();
        if (!inner) return;
        content.innerHTML = buildChatCard({
          actor,
          modifier: "chat-text-message",
          description: inner
        });
      }
      card = content.querySelector(".cypher-chat-card");
    }

    if (!card) return;

    // Normaliza layout para duas colunas
    normalizeCardLayout(card);

    // Move botões de ação (lixeira/fechar) para dentro do card
    for (const selector of [".message-delete", ".message-dismiss"]) {
      const btn = html.querySelector(selector);
      if (btn) card.appendChild(btn);
    }

    // ── Listeners: toggle detalhes das células do grid de stats ────────────
    card.querySelectorAll(".roll-stat-cell").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        el.classList.toggle("expanded");
      });
    });

    // ── Listeners: toggle detalhes do bloco de dano ────────────────────────
    card.querySelectorAll(".roll-damage-block").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        el.classList.toggle("expanded");
      });
    });

    // ── Listeners: cards antigos (boxes mrkwnzl em pilha) ──────────────────
    card.querySelectorAll(".roll-result-title").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        const details = el.parentElement.querySelector(".roll-result-details");
        if (details) details.classList.toggle("expanded");
      });
    });

    // ── Listeners: botão reroll ────────────────────────────────────────────
    card.querySelectorAll(".reroll-stat").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const rollData = btn.dataset.rollData;
        if (!rollData) return;
        try {
          const data = JSON.parse(rollData);
          const { rerollAllInOne } = await import("../applications/dialogs/all-in-one-dialog.mjs");
          const targetActor = await fromUuid(data.actorId);
          const item = data.itemId ? targetActor?.items?.get(data.itemId) : null;
          await rerollAllInOne({
            actor: targetActor,
            kind: data.kind,
            item,
            stat: data.stat,
            fixedSkillKey: data.fixedSkillKey,
            form: data.form
          });
        } catch (err) {
          console.error("Cypher2026 | reroll error", err);
          ui.notifications.error(String(err?.message || err));
        }
      });
    });

    // ── Listeners: botão regain points ─────────────────────────────────────
    card.querySelectorAll(".regain-points").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const actorUuid = btn.dataset.actorUuid;
        const cost = parseInt(btn.dataset.cost, 10) || 0;
        const pool = btn.dataset.pool;
        if (!actorUuid || !cost || !pool) return;
        const targetActor = await fromUuid(actorUuid);
        if (!targetActor) return;
        if (pool === "fourth") {
          const current = Number(targetActor.getFlag("cypher-2026", "fourthPool.current") ?? 0);
          await targetActor.setFlag("cypher-2026", "fourthPool.current", current + cost);
          const poolName = String(game.settings.get("cypher-2026", "fourthPoolName") || "Resource");
          ui.notifications.info(game.i18n.format("CYPHER2026.AllInOne.RegainedPoints", { cost, pool: poolName }));
          return;
        }
        const current = targetActor.system.stats?.[pool]?.current ?? 0;
        await targetActor.update({ [`system.stats.${pool}.current`]: current + cost });
        ui.notifications.info(game.i18n.format("CYPHER2026.AllInOne.RegainedPoints", {
          cost, pool: game.i18n.localize("CYPHER2026.Stats." + pool)
        }));
      });
    });
  });
}

/**
 * Normaliza o layout de um card Cypher para o modelo de duas colunas:
 * .chat-card-body > .chat-card-main (conteúdo) + .chat-roll-result (lado).
 * Cards já gerados com o layout novo são ignorados.
 * @param {HTMLElement} card
 */
function normalizeCardLayout(card) {
  if (!card || card.querySelector(".chat-card-body")) return;

  const strip = card.querySelector(".chat-actor-strip");
  const result = card.querySelector(".chat-roll-result");

  // Filhos de conteúdo: tudo exceto faixa do ator, resultado e botões de ação
  const contentChildren = [...card.children].filter((el) =>
    !el.classList.contains("chat-actor-strip") &&
    !el.classList.contains("chat-roll-result") &&
    !el.classList.contains("message-delete") &&
    !el.classList.contains("message-dismiss")
  );
  if (!contentChildren.length) return;

  const main = document.createElement("div");
  main.className = "chat-card-main";
  contentChildren.forEach((el) => main.appendChild(el));

  const body = document.createElement("div");
  body.className = "chat-card-body";
  body.appendChild(main);
  if (result) body.appendChild(result);

  if (strip) strip.after(body);
  else card.prepend(body);
}
