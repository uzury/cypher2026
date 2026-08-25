import { sortSkills, sortAbilities } from "./pc-sheet-sorting.mjs";
import { setupPcSheetListeners } from "./pc-sheet-listeners.mjs";
import { promptSkillDialog } from "../dialogs/skill-dialog.mjs";
import { promptAbilityDialog } from "../dialogs/ability-dialog.mjs";
import { promptAttackDialog } from "../dialogs/attack-dialog.mjs";
import { promptArmorDialog } from "../dialogs/armor-dialog.mjs";
import { promptFixedSkillDialog } from "../dialogs/fixed-skill-dialog.mjs";
import { promptDamageDialog } from "../dialogs/damage-prompt-dialog.mjs";
import { promptPostItemToChat } from "../dialogs/post-chat-dialog.mjs";
import { promptRallyDialog } from "../dialogs/rally-dialog.mjs";
import { promptTreatmentDialog } from "../dialogs/treatment-dialog.mjs";
import { promptAddLastingDamageDialog } from "../dialogs/lasting-damage-dialog.mjs";
import { buildChatCard } from "../../chat/chat-card-builder.mjs";
import { promptAllInOneRoll } from "../dialogs/all-in-one-dialog.mjs";
import { promptEquipmentDialog } from "../../dialogs/equipment-dialog.mjs";
import { promptCypherTypeChoice, promptCypherDialog } from "../../dialogs/cypher-dialog.mjs";
import { promptArtifactDialog } from "../../dialogs/artifact-dialog.mjs";
import { promptCharacterArcDialog } from "../../dialogs/character-arc-dialog.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class CypherPcSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["cypher2026", "sheet", "actor", "pc"],
    tag: "form",
    position: {
      width: 880,
      height: 920
    },
    form: { submitOnChange: true, closeOnSubmit: false },
    window: { resizable: true },
    actions: {
      changeTab: CypherPcSheet.#onChangeTab,
      rollDie: CypherPcSheet.#onRollDie,
      rollStat: CypherPcSheet.#onRollStat,
      rollSkillItem: CypherPcSheet.#onRollSkillItem,
      rollAbilityItem: CypherPcSheet.#onRollAbilityItem,
      rollAttackItem: CypherPcSheet.#onRollAttackItem,
      rollArmorDefense: CypherPcSheet.#onRollArmorDefense,
      openBlockWoundDialog: CypherPcSheet.#onOpenBlockWoundDialog,
      rollFixedSkill: CypherPcSheet.#onRollFixedSkill,
      rollRecoveryCategory: CypherPcSheet.#onRollRecoveryCategory,
      resetAllRecoveries: CypherPcSheet.#onResetAllRecoveries,
      adjustRecoveryDice: CypherPcSheet.#onAdjustRecoveryDice,
      adjustRecoveryBonus: CypherPcSheet.#onAdjustRecoveryBonus,
      adjustRecoveryCategoryMax: CypherPcSheet.#onAdjustRecoveryCategoryMax,
      adjustCurrency: CypherPcSheet.#onAdjustCurrency,
      openRallyDialog: CypherPcSheet.#onOpenRallyDialog,
      openTreatmentDialog: CypherPcSheet.#onOpenTreatmentDialog,
      openAddLastingDamageDialog: CypherPcSheet.#onOpenAddLastingDamageDialog,
      healLastingDamage: CypherPcSheet.#onHealLastingDamage,
      openDamageChatPrompt: CypherPcSheet.#onOpenDamageChatPrompt,
      openAttackChatPrompt: CypherPcSheet.#onOpenAttackChatPrompt,
      openArmorChatPrompt: CypherPcSheet.#onOpenArmorChatPrompt,
      openFixedSkillDialog: CypherPcSheet.#onOpenFixedSkillDialog,
      openSkillChatPrompt: CypherPcSheet.#onOpenSkillChatPrompt,
      openAbilityChatPrompt: CypherPcSheet.#onOpenAbilityChatPrompt,
      cycleSkillSort: CypherPcSheet.#onCycleSkillSort,
      openAddSkillDialog: CypherPcSheet.#onOpenAddSkillDialog,
      openEditSkillDialog: CypherPcSheet.#onOpenEditSkillDialog,
      cycleAbilitySort: CypherPcSheet.#onCycleAbilitySort,
      openAddAbilityDialog: CypherPcSheet.#onOpenAddAbilityDialog,
      openEditAbilityDialog: CypherPcSheet.#onOpenEditAbilityDialog,
      openAddAttackDialog: CypherPcSheet.#onOpenAddAttackDialog,
      openEditAttackDialog: CypherPcSheet.#onOpenEditAttackDialog,
      openAddArmorDialog: CypherPcSheet.#onOpenAddArmorDialog,
      openEditArmorDialog: CypherPcSheet.#onOpenEditArmorDialog,
      openAddEquipmentDialog: CypherPcSheet.#onOpenAddEquipmentDialog,
      openEditEquipmentDialog: CypherPcSheet.#onOpenEditEquipmentDialog,
      openEquipmentChatPrompt: CypherPcSheet.#onOpenEquipmentChatPrompt,
      openCypherChatPrompt: CypherPcSheet.#onOpenCypherChatPrompt,
      useCypher: CypherPcSheet.#onUseCypher,
      openAddCypherDialog: CypherPcSheet.#onOpenAddCypherDialog,
      openEditCypherDialog: CypherPcSheet.#onOpenEditCypherDialog,
      openAddArtifactDialog: CypherPcSheet.#onOpenAddArtifactDialog,
      openEditArtifactDialog: CypherPcSheet.#onOpenEditArtifactDialog,
      openAddCharacterArcDialog: CypherPcSheet.#onOpenAddCharacterArcDialog,
      openEditCharacterArcDialog: CypherPcSheet.#onOpenEditCharacterArcDialog,
      openCharacterArcChatPrompt: CypherPcSheet.#onOpenCharacterArcChatPrompt,
      adjustCharacterArcStep: CypherPcSheet.#onAdjustCharacterArcStep,
      changeCharacterArcStep: CypherPcSheet.#onChangeCharacterArcStep,
      insertCharacterArcStep: CypherPcSheet.#onInsertCharacterArcStep,
      deleteCharacterArcStep: CypherPcSheet.#onDeleteCharacterArcStep,
      openArtifactChatPrompt: CypherPcSheet.#onOpenArtifactChatPrompt,
      rollArtifactDepletion: CypherPcSheet.#onRollArtifactDepletion,
      toggleArmorFreelyUse: CypherPcSheet.#onToggleArmorFreelyUse,
      toggleShieldWound: CypherPcSheet.#onToggleShieldWound,
      toggleQuickRoll: CypherPcSheet.#onToggleQuickRoll,
      adjustHeaderStat: CypherPcSheet.#onAdjustHeaderStat,
      adjustPool: CypherPcSheet.#onAdjustPool,
      adjustPoolEdge: CypherPcSheet.#onAdjustPoolEdge,
      adjustPoolBase: CypherPcSheet.#onAdjustPoolBase,
      resetPool: CypherPcSheet.#onResetPool,
      applyDamagePrompt: CypherPcSheet.#onApplyDamagePrompt,
      toggleWound: CypherPcSheet.#onToggleWound,
      adjustWoundCurrent: CypherPcSheet.#onAdjustWoundCurrent,
      adjustWoundMax: CypherPcSheet.#onAdjustWoundMax,
      resetWoundSeverity: CypherPcSheet.#onResetWoundSeverity,
      toggleRecovery: CypherPcSheet.#onToggleRecovery,
      itemCreate: CypherPcSheet.#onItemCreate,
      itemEdit: CypherPcSheet.#onItemEdit,
      itemDelete: CypherPcSheet.#onItemDelete,
      itemArchiveOrDelete: CypherPcSheet.#onItemArchiveOrDelete,
      createEffect: CypherPcSheet.#onCreateEffect,
      editEffect: CypherPcSheet.#onEditEffect,
      deleteEffect: CypherPcSheet.#onDeleteEffect,
      toggleEffect: CypherPcSheet.#onToggleEffect,
      toggleFavoriteItem: CypherPcSheet.#onToggleFavoriteItem,
      spendAdvancement: CypherPcSheet.#onSpendAdvancement,
      refundAdvancement: CypherPcSheet.#onRefundAdvancement,
      openArcInNotes: CypherPcSheet.#onOpenArcInNotes
    }
  };

  static PARTS = {
    header: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-header.hbs" },
    pools: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-pools.hbs" },
    navigation: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-navigation.hbs" },
    tabOverview: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-overview.hbs" },
    tabSkills: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-skills.hbs" },
    tabAbilities: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-abilities.hbs" },
    tabCombat: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-combat.hbs" },
    tabEquipment: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-equipment.hbs" },
    tabNotes: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-notes.hbs" },
    tabEffects: { template: "systems/cypher-2026/templates/actors/pc/parts/pc-tab-effects.hbs" }
  };

  tab = "overview";

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const items = Array.from(actor.items.values());

    context.quickRollActive = Boolean(actor.getFlag("cypher-2026", "quickRoll"));
    context.activeTab = this.tab;
    context.system = actor.system;
    context.actor = actor;
    context.isEditable = this.isEditable;
    context.isGM = Boolean(game.user?.isGM);
    // Contagem de Cyphers e Limite (valor editável em `actor.system.cypherLimit`, padrão 2)
    const activeCyphers = items.filter((i) => i.type === "cypher" && !i.system?.archived);
    context.cypherCount = activeCyphers.length;
    context.cypherLimit = Number(actor.system?.cypherLimit ?? 2);
    context.isOverCypherLimit = context.cypherCount > context.cypherLimit;

    const skillSortMode = actor.getFlag("cypher-2026", "skillSort") || "alpha-asc";
    context.skillSortMode = skillSortMode;
    context.skillSortLabel = { "alpha-asc": "A-Z", "alpha-desc": "Z-A", "rank-desc": "RANK" }[skillSortMode] || "A-Z";

    const abilitySortMode = actor.getFlag("cypher-2026", "abilitySort") || "alpha-asc";
    context.abilitySortMode = abilitySortMode;
    context.abilitySortLabel = { "alpha-asc": "A-Z", "alpha-desc": "Z-A", "origin": "ORIGIN", "tier": "TIER", "enabler": "ENABLER" }[abilitySortMode] || "A-Z";

    const damageItems = items.filter((i) => i.type === "equipment" && i.system?.isDamage);
    const activeDamage = damageItems.filter((i) => !i.system?.archived);
    const archivedDamage = damageItems.filter((i) => i.system?.archived);

    const allAttacks = items.filter((i) => (i.type === "weapon" || (i.type === "ability" && i.system?.isAttack)));
    const activeAttacks = allAttacks.filter((i) => !i.system?.archived);
    const archivedAttacks = allAttacks.filter((i) => i.system?.archived);

    const allArmors = items.filter((i) => i.type === "armor");
    const activeArmors = allArmors.filter((i) => !i.system?.archived);
    const archivedArmors = allArmors.filter((i) => i.system?.archived);

    const allArtifacts = items.filter((i) => i.type === "artifact");
    const activeArtifacts = allArtifacts.filter((i) => !i.system?.archived);
    const archivedArtifacts = allArtifacts.filter((i) => i.system?.archived);

    const allCyphers = items.filter((i) => i.type === "cypher");
    const activeCyphersList = allCyphers.filter((i) => !i.system?.archived);
    const archivedCyphersList = allCyphers.filter((i) => i.system?.archived);

    const allCharacterArcs = items.filter((i) => i.type === "characterArc");
    const activeCharacterArcs = allCharacterArcs.filter((i) => !i.system?.archived);
    const archivedCharacterArcs = allCharacterArcs.filter((i) => i.system?.archived);

    context.categorizedItems = {
      skills: sortSkills(items, skillSortMode),
      abilities: sortAbilities(items, abilitySortMode),
      damageItems: [...activeDamage, ...archivedDamage],
      attacks: [...activeAttacks, ...archivedAttacks],
      armors: [...activeArmors, ...archivedArmors],
      weapons: items.filter((i) => i.type === "weapon" && !i.system?.archived),
      equipment: items.filter((i) => i.type === "equipment" && !i.system?.isDamage && !i.system?.archived),
      cyphers: [...activeCyphersList, ...archivedCyphersList],
      artifacts: [...activeArtifacts, ...archivedArtifacts],
      characterArcs: [...activeCharacterArcs, ...archivedCharacterArcs]
    };

    // Active Effects (aba Effects) — efeitos próprios do ator
    const effects = Array.from(actor.effects.values())
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    context.effects = effects.map((effect) => ({
      id: effect.id,
      name: effect.name,
      img: effect.img || "icons/svg/aura.svg",
      isActive: effect.active,
      disabled: effect.disabled,
      sourceName: effect.sourceName,
      durationLabel: formatEffectDuration(effect)
    }));

    // Aba Overview — Resource (header) + arcs ativos
    context.resource = Math.min(9, Math.max(0, Number(actor.getFlag("cypher-2026", "resource") ?? 0)));

    // Regra opcional: 4ª Pool
    context.fourthPoolEnabled = Boolean(game.settings.get("cypher-2026", "enableFourthPool"));
    if (context.fourthPoolEnabled) {
      context.fourthPool = {
        key: "fourth",
        name: String(game.settings.get("cypher-2026", "fourthPoolName") || "Resource"),
        current: Number(actor.getFlag("cypher-2026", "fourthPool.current") ?? 0),
        max: Number(actor.getFlag("cypher-2026", "fourthPool.max") ?? 0),
        edge: Number(actor.getFlag("cypher-2026", "fourthPool.edge") ?? 0),
        total: Number(actor.getFlag("cypher-2026", "fourthPool.max") ?? 0)
      };
    }

    context.overviewArcs = activeCharacterArcs.map((arc) => ({
      id: arc.id,
      name: arc.name,
      currentStepLabel: arc.system?.currentStepId && arc.system?.steps?.length
        ? String((arc.system.steps.findIndex((s) => s.id === arc.system.currentStepId) ?? -1) + 1)
        : ""
    }));

    // Favoritos (estrela nos itens → listados na aba Overview)
    const rawFavorites = actor.getFlag("cypher-2026", "favorites") || [];
    const favoriteSet = {};
    // Normaliza: chaves compostas "kind:id" e, para compatibilidade retroativa, chaves simples "id"
    for (const f of rawFavorites) {
      favoriteSet[f] = true;
      // Se for chave simples (legacy), adiciona também a composta com o kind padrão
      if (!f.includes(":")) {
        const item = items.find((i) => i.id === f);
        if (item) {
          const kind = item.type === "weapon" ? "attack"
            : item.type === "ability" ? "ability"
            : item.type === "characterArc" ? "characterArc"
            : item.type;
          favoriteSet[`${kind}:${f}`] = true;
        }
      }
    }
    context.favoriteSet = favoriteSet;
    const favoriteLabel = (item) =>
      CONFIG.Item.typeLabels?.[item.type] ? game.i18n.localize(CONFIG.Item.typeLabels[item.type]) : item.type;
    context.favoriteItems = [];
    for (const item of items) {
      // Verifica chave composta de cada kind relevante OU chave simples (legacy)
      const hasAbility = favoriteSet[`ability:${item.id}`] || favoriteSet[item.id];
      const hasAttack = favoriteSet[`attack:${item.id}`];
      const kind = item.type === "weapon" ? "attack" : item.type === "characterArc" ? "characterArc" : item.type;
      const hasKind = favoriteSet[`${kind}:${item.id}`] || favoriteSet[item.id];
      // Habilidade que também é ataque → aparece como entradas separadas por kind favoritado
      if (item.type === "ability" && item.system?.isAttack) {
        if (hasAbility) {
          context.favoriteItems.push({
            id: item.id, favoriteKey: `ability:${item.id}`,
            name: item.name, img: item.img || "icons/svg/item-bag.svg",
            type: "ability", isAttack: false, isDamage: false, hasDepletion: false,
            typeLabel: favoriteLabel(item)
          });
        }
        if (hasAttack) {
          context.favoriteItems.push({
            id: item.id, favoriteKey: `attack:${item.id}`,
            name: item.name, img: item.img || "icons/svg/item-bag.svg",
            type: "attack", isAttack: true, isDamage: false, hasDepletion: false,
            typeLabel: game.i18n.localize("CYPHER2026.Favorites.TypeAttack")
          });
        }
      } else if (item.type === "weapon" && (hasAttack || favoriteSet[item.id])) {
        context.favoriteItems.push({
          id: item.id, favoriteKey: `attack:${item.id}`,
          name: item.name, img: item.img || "icons/svg/item-bag.svg",
          type: "attack", isAttack: true, isDamage: false, hasDepletion: false,
          typeLabel: favoriteLabel(item)
        });
      } else if (hasKind) {
        const isDamage = item.type === "equipment" ? Boolean(item.system?.isDamage) : false;
        context.favoriteItems.push({
          id: item.id, favoriteKey: `${item.type}:${item.id}`,
          name: item.name, img: item.img || "icons/svg/item-bag.svg",
          type: item.type, isAttack: false, isDamage, hasDepletion: item.type === "artifact" ? Boolean(item.system?.depletion) : false,
          typeLabel: favoriteLabel(item)
        });
      }
    }

    // Character advancement (regras do Cypher: 4 XP = 1 evolução)
    const advancementLog = actor.getFlag("cypher-2026", "advancements") || [];
    const currentXp = Number(actor.system?.xp ?? 0);
    context.xp = currentXp;
    context.advancementsTaken = advancementLog.length;
    context.advancementOptions = ADVANCEMENT_OPTIONS.map((opt) => {
      const count = advancementLog.filter((a) => a?.option === opt.key).length;
      return {
        ...opt,
        label: game.i18n.localize(opt.labelKey),
        description: game.i18n.localize(opt.descKey),
        count,
        hasCount: count > 0
      };
    });

    return context;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    setupPcSheetListeners(this);
  }

  // --- ACTIONS ---

  static #onChangeTab(event, target) {
    if (target.dataset.tab && target.dataset.tab !== this.tab) {
      this.tab = target.dataset.tab;
      this.render();
    }
  }

  static async #onToggleQuickRoll() {
    const current = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    await this.actor.setFlag("cypher-2026", "quickRoll", !current);
    this.render();
  }

  static async #onAdjustCurrency(event, target) {
    const currencyKey = target.dataset.currency;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!currencyKey) return;

    const current = Number(this.actor.system?.currency?.[currencyKey] ?? 0);
    const nextVal = Math.max(0, current + delta);

    await this.actor.update({
      [`system.currency.${currencyKey}`]: nextVal
    });
  }

  static async #onCycleSkillSort() {
    const current = this.actor.getFlag("cypher-2026", "skillSort") || "alpha-asc";
    const next = { "alpha-asc": "alpha-desc", "alpha-desc": "rank-desc", "rank-desc": "alpha-asc" }[current] || "alpha-asc";
    await this.actor.setFlag("cypher-2026", "skillSort", next);
    this.render();
  }

  static async #onCycleAbilitySort() {
    const current = this.actor.getFlag("cypher-2026", "abilitySort") || "alpha-asc";
    const next = { "alpha-asc": "alpha-desc", "alpha-desc": "origin", "origin": "tier", "tier": "enabler", "enabler": "alpha-asc" }[current] || "alpha-asc";
    await this.actor.setFlag("cypher-2026", "abilitySort", next);
    this.render();
  }

  static #onOpenFixedSkillDialog(event, target) {
    promptFixedSkillDialog({ actor: this.actor, skillKey: target.dataset.skillKey });
  }

  static #onOpenSkillChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenAbilityChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenAttackChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenArmorChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenDamageChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenEquipmentChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static #onOpenAddSkillDialog() {
    promptSkillDialog({ actor: this.actor });
  }

  static #onOpenEditSkillDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptSkillDialog({ actor: this.actor, item });
  }

  static #onOpenAddAbilityDialog() {
    promptAbilityDialog({ actor: this.actor });
  }

  static #onOpenEditAbilityDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptAbilityDialog({ actor: this.actor, item });
  }

  static #onOpenAddAttackDialog() {
    promptAttackDialog({ actor: this.actor });
  }

  static #onOpenEditAttackDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) {
      if (item.type === "ability") promptAbilityDialog({ actor: this.actor, item });
      else promptAttackDialog({ actor: this.actor, item });
    }
  }

  static #onOpenAddArmorDialog() {
    promptArmorDialog({ actor: this.actor });
  }

  static #onOpenEditArmorDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptArmorDialog({ actor: this.actor, item });
  }

  static #onOpenAddEquipmentDialog() {
    promptEquipmentDialog({ actor: this.actor });
  }

  static #onOpenEditEquipmentDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptEquipmentDialog({ actor: this.actor, item });
  }

  static #onOpenCypherChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item, archiveOnSend: false });
  }

  static async #onUseCypher(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    await promptPostItemToChat({ actor: this.actor, item, archiveOnSend: true });
  }

  static #onOpenAddCypherDialog() {
    promptCypherTypeChoice({ actor: this.actor });
  }

  static #onOpenEditCypherDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptCypherDialog({ actor: this.actor, item, manifestMode: Boolean(item.system?.manifest) });
  }

  static #onOpenAddArtifactDialog() {
    promptArtifactDialog({ actor: this.actor });
  }

  static #onOpenEditArtifactDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptArtifactDialog({ actor: this.actor, item });
  }

  static #onOpenAddCharacterArcDialog() {
    promptCharacterArcDialog({ actor: this.actor });
  }

  static #onOpenEditCharacterArcDialog(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptCharacterArcDialog({ actor: this.actor, item });
  }

  static #onOpenCharacterArcChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static async #onAdjustCharacterArcStep(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const delta = Number(target.dataset.delta) || 0;
    const steps = Array.isArray(item.system?.steps) && item.system.steps.length
      ? item.system.steps.map((step) => ({ ...step, description: step.description ?? "" }))
      : [{ id: crypto.randomUUID?.() ?? `arc-step-${Date.now()}`, description: item.system?.description ?? "" }];

    const current = Number(item.system?.currentStep ?? 0);
    const nextLength = Math.max(1, steps.length + delta);

    while (steps.length < nextLength) {
      steps.push({ id: crypto.randomUUID?.() ?? `arc-step-${Date.now()}`, description: "" });
    }

    while (steps.length > nextLength) {
      steps.pop();
    }

    const safeCurrent = Math.min(Math.max(current, 0), Math.max(0, steps.length - 1));
    const currentStepId = steps[safeCurrent]?.id ?? null;

    await item.update({
      system: {
        ...item.system,
        steps,
        currentStep: safeCurrent,
        currentStepId
      }
    });
  }

  static async #onChangeCharacterArcStep(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const stepId = target.dataset.stepId;
    const steps = Array.isArray(item.system?.steps) ? item.system.steps : [];
    const index = steps.findIndex((step) => step.id === stepId);
    if (index < 0) return;

    await item.update({
      system: {
        ...item.system,
        currentStep: index,
        currentStepId: stepId
      }
    });
  }

  static async #onInsertCharacterArcStep(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const steps = Array.isArray(item.system?.steps)
      ? item.system.steps.map((step) => ({ ...step, description: String(step.description ?? "") }))
      : [];

    const nextStep = { id: crypto.randomUUID?.() ?? `arc-step-${Date.now()}`, description: "" };
    const nextSteps = [...steps, nextStep];
    const nextIndex = nextSteps.length - 1;

    await item.update({
      system: {
        ...item.system,
        steps: nextSteps,
        currentStep: nextIndex,
        currentStepId: nextStep.id
      }
    });
  }

  static async #onDeleteCharacterArcStep(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const steps = Array.isArray(item.system?.steps)
      ? item.system.steps.map((step) => ({ ...step, description: String(step.description ?? "") }))
      : [];

    if (steps.length <= 1) {
      const resetStep = { id: crypto.randomUUID?.() ?? `arc-step-${Date.now()}`, description: "" };
      await item.update({
        system: {
          ...item.system,
          steps: [resetStep],
          currentStep: 0,
          currentStepId: resetStep.id
        }
      });
      return;
    }

    const current = Number(item.system?.currentStep ?? 0);
    const remainingSteps = steps.filter((_, index) => index !== current);
    const safeCurrent = Math.min(current, remainingSteps.length - 1);
    const nextCurrentStep = remainingSteps[safeCurrent] ?? remainingSteps[0] ?? null;

    await item.update({
      system: {
        ...item.system,
        steps: remainingSteps,
        currentStep: safeCurrent,
        currentStepId: nextCurrentStep?.id ?? null
      }
    });
  }

  static #onOpenArtifactChatPrompt(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (item) promptPostItemToChat({ actor: this.actor, item });
  }

  static async #onRollArtifactDepletion(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const depletionDie = item.system?.depletionDie || item.system?.depletion?.match(/1d\d+/)?.[0] || "1d20";
    const threshold = Math.max(1, Number(item.system?.depletionThreshold ?? item.system?.depletionValue ?? item.system?.depletion?.match(/\d+/)?.[0] ?? 1) || 1);
    const maxDieValue = Number(depletionDie.replace(/\D/g, "")) || 20;
    const safeThreshold = Math.min(threshold, maxDieValue);

    const roll = new Roll(depletionDie);
    await roll.evaluate();

    const isDepleted = roll.total <= safeThreshold;
    if (isDepleted) {
      await item.update({ "system.archived": true });
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "item-card",
        title: game.i18n.localize("CYPHER2026.Artifacts.RollDepletion"),
        subtitle: `${item.name} (${safeThreshold} in ${depletionDie})`,
        img: item.img,
        rollRow: {
          label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"),
          result: roll.total,
          outcome: `<span class="roll-effect ${isDepleted ? "intrusion" : "effect1920"}">${isDepleted ? game.i18n.localize("CYPHER2026.Artifacts.DepletedNotice") : game.i18n.localize("CYPHER2026.Artifacts.NotDepletedNotice")}</span>`,
          boxClass: isDepleted ? "box1" : "box1920"
        }
      })
    });
  }

  static async #onToggleArmorFreelyUse(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const current = Boolean(item.system?.freelyUse);
    await item.update({ "system.freelyUse": !current });
  }

  static async #onToggleShieldWound(event, target) {
    const itemId = target.dataset.itemId || target.closest("[data-item-id]")?.dataset.itemId;
    const item = this.actor.items.get(itemId);
    if (!item || item.system?.armorType !== "shield") return;

    const severity = target.dataset.severity;
    const index = parseInt(target.dataset.index, 10);
    if (!severity || !index) return;

    const currentWounds = foundry.utils.duplicate(item.system?.wounds || {
      minor: { current: 0, max: 3 },
      moderate: { current: 0, max: 2 },
      major: { current: 0, max: 1 }
    });

    const currentVal = currentWounds[severity]?.current ?? 0;
    const nextVal = currentVal === index ? index - 1 : index;
    currentWounds[severity].current = nextVal;

    if (severity === "major" && nextVal >= 1) {
      await item.update({
        "system.wounds": currentWounds,
        "system.archived": true
      });
      ui.notifications.warn(game.i18n.format("CYPHER2026.Armor.ShieldBroken", { name: item.name }));
    } else {
      await item.update({ "system.wounds": currentWounds });
    }
  }

  static async #onOpenBlockWoundDialog(event, target) {
    const itemId = target.dataset.itemId || target.closest("[data-item-id]")?.dataset.itemId;
    const shield = this.actor.items.get(itemId);
    if (!shield || shield.system?.armorType !== "shield") return;

    const dialog = new foundry.applications.api.DialogV2({
    classes: ["cypher-dialog"],
      window: { title: game.i18n.format("CYPHER2026.Shield.BlockWoundDialogTitle", { name: shield.name }) },
      content: `
        <form class="cypher-dialog-form">
          <p style="font-size:0.85rem; margin-bottom:6px;">${game.i18n.localize("CYPHER2026.Shield.BlockWoundPrompt")}</p>
          <div class="radio-options-list">
            <label class="radio-option-item">
              <input type="radio" name="severity" value="minor" checked />
              <span><strong>1 Minor Wound</strong></span>
            </label>
            <label class="radio-option-item">
              <input type="radio" name="severity" value="moderate" />
              <span><strong>1 Moderate Wound</strong></span>
            </label>
            <label class="radio-option-item">
              <input type="radio" name="severity" value="major" />
              <span><strong>1 Major Wound</strong></span>
            </label>
          </div>
        </form>
      `,
      buttons: [
        {
          action: "block",
          label: game.i18n.localize("CYPHER2026.Shield.BlockWoundBtn"),
          icon: "fas fa-shield-heart",
          default: true,
          callback: async (event, button) => {
            const form = button.form;
            const chosenSeverity = form.severity.value; // "minor", "moderate", "major"

            const currentWounds = foundry.utils.duplicate(shield.system?.wounds || {
              minor: { current: 0, max: 3 },
              moderate: { current: 0, max: 2 },
              major: { current: 0, max: 1 }
            });

            // Lógica de Absorção de Ferimentos com Rollover oficial do Cypher
            let absorbedSeverity = chosenSeverity;
            if (chosenSeverity === "minor") {
              if (currentWounds.minor.current < 3) {
                currentWounds.minor.current += 1;
              } else if (currentWounds.moderate.current < 2) {
                currentWounds.moderate.current += 1;
                absorbedSeverity = "moderate";
              } else {
                currentWounds.major.current += 1;
                absorbedSeverity = "major";
              }
            } else if (chosenSeverity === "moderate") {
              if (currentWounds.moderate.current < 2) {
                currentWounds.moderate.current += 1;
              } else {
                currentWounds.major.current += 1;
                absorbedSeverity = "major";
              }
            } else if (chosenSeverity === "major") {
              currentWounds.major.current += 1;
            }

            const isBroken = currentWounds.major.current >= 1;

            await shield.update({
              "system.wounds": currentWounds,
              "system.archived": isBroken ? true : Boolean(shield.system?.archived)
            });

            const chosenLabel = game.i18n.localize(`CYPHER2026.Wounds.${chosenSeverity.charAt(0).toUpperCase() + chosenSeverity.slice(1)}`);
            let rolloverText = "";
            if (absorbedSeverity !== chosenSeverity) {
              const targetLabel = game.i18n.localize(`CYPHER2026.Wounds.${absorbedSeverity.charAt(0).toUpperCase() + absorbedSeverity.slice(1)}`);
              rolloverText = game.i18n.format("CYPHER2026.Shield.RolloverNotice", { target: targetLabel });
            }

            const brokenAlert = isBroken
              ? `<br/><span class="chat-tag-pill highlight">${game.i18n.localize("CYPHER2026.Shield.BrokenChatAlert")}</span>`
              : "";

            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor: this.actor }),
              content: buildChatCard({
                actor: this.actor,
                modifier: "item-card",
                title: game.i18n.localize("CYPHER2026.Shield.BlockWoundChatTitle"),
                subtitle: shield.name,
                img: shield.img,
                description: `${game.i18n.format("CYPHER2026.Shield.BlockWoundChatMsg", { name: shield.name, severity: chosenLabel })}${rolloverText}${brokenAlert}`
              })
            });

            if (isBroken) {
              ui.notifications.warn(game.i18n.format("CYPHER2026.Armor.ShieldBroken", { name: shield.name }));
            }
          }
        },
        {
          action: "cancel",
          label: game.i18n.localize("CYPHER2026.Common.Cancel"),
          icon: "fas fa-times"
        }
      ]
    });

    dialog.render({ force: true });
  }

  static async #onRollArmorDefense(event, target) {
    const mode = target.dataset.mode || "block"; // "block" (Might) ou "dodge" (Speed)
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    const isBlock = mode === "block";
    const statKey = isBlock ? "might" : "speed";
    const statObj = this.actor.system.stats[statKey];

    const armorType = item.system?.armorType || "light";
    const stepsMap = { light: 1, medium: 2, heavy: 3, shield: 0 };
    const steps = stepsMap[armorType] ?? 0;

    const roll = new Roll("1d20");
    await roll.evaluate();

    const title = isBlock
      ? game.i18n.localize("CYPHER2026.Armor.RollBlock")
      : game.i18n.localize("CYPHER2026.Armor.RollDodge");

    const modText = steps > 0
      ? game.i18n.format(isBlock ? "CYPHER2026.Armor.BlockMod" : "CYPHER2026.Armor.DodgeMod", {
          steps,
          stepLabel: steps > 1 ? game.i18n.localize("CYPHER2026.Armor.StepPlural") : game.i18n.localize("CYPHER2026.Armor.StepSingular")
        })
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "item-card",
        title,
        subtitle: `${item.name} (${game.i18n.localize("CYPHER2026.Stats." + statKey)}: ${statObj.current} | Edge: ${statObj.edge})`,
        img: item.img,
        rollRow: {
          label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"),
          result: roll.total,
          outcome: modText ? `<span class="roll-effect">${modText}</span>` : ""
        }
      })
    });
  }

  static #onOpenRallyDialog() {
    promptRallyDialog({ actor: this.actor });
  }

  static #onOpenTreatmentDialog() {
    promptTreatmentDialog({ actor: this.actor });
  }

  static #onOpenAddLastingDamageDialog() {
    promptAddLastingDamageDialog({ actor: this.actor });
  }

  static #onApplyDamagePrompt(event, target) {
    promptDamageDialog({ actor: this.actor, pool: target.dataset.pool });
  }

  static async #onHealLastingDamage(event, target) {
    const itemId = target.dataset.itemId;
    const item = this.actor.items.get(itemId);
    if (!item) return;

    const severity = item.system?.severity || "moderate";
    const woundCurrent = this.actor.system.wounds[severity]?.current ?? 0;

    await this.actor.update({
      [`system.wounds.${severity}.current`]: Math.max(0, woundCurrent - 1)
    });
    await item.update({ "system.value": 0, "system.archived": true });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "treatment",
        title: game.i18n.localize("CYPHER2026.Damage.ChatCardTitle"),
        description: game.i18n.format("CYPHER2026.Damage.ChatCardText", { name: item.name })
      })
    });

    ui.notifications.info(game.i18n.format("CYPHER2026.Damage.HealedNotification", { name: item.name }));
  }

  // --- ACTIONS DE FERIMENTOS ---

  static async #onToggleWound(event, target) {
    const severity = target.dataset.severity;
    const index = parseInt(target.dataset.index, 10);
    if (!severity || !index) return;

    const current = this.actor.system.wounds[severity]?.current ?? 0;
    const lastingCount = this.actor.system.wounds[severity]?.lastingCount ?? 0;

    if (index <= lastingCount && current >= index) {
      ui.notifications.warn(game.i18n.localize("CYPHER2026.Notifications.LastingWoundImmutable"));
      return;
    }

    const nextVal = current === index ? Math.max(lastingCount, index - 1) : Math.max(lastingCount, index);
    await this.actor.update({ [`system.wounds.${severity}.current`]: nextVal });
  }

  static async #onAdjustWoundCurrent(event, target) {
    const severity = target.dataset.severity;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!severity) return;

    const current = this.actor.system.wounds[severity]?.current ?? 0;
    const max = this.actor.system.wounds[severity]?.max ?? 3;
    const lastingCount = this.actor.system.wounds[severity]?.lastingCount ?? 0;

    if (delta < 0 && current <= lastingCount) {
      ui.notifications.warn(game.i18n.localize("CYPHER2026.Notifications.CannotReduceBelowLasting"));
      return;
    }

    const nextVal = Math.max(lastingCount, Math.min(max, current + delta));
    await this.actor.update({ [`system.wounds.${severity}.current`]: nextVal });
  }

  static async #onAdjustWoundMax(event, target) {
    const severity = target.dataset.severity;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!severity) return;

    const max = this.actor.system.wounds[severity]?.max ?? 3;
    const nextMax = Math.max(1, Math.min(10, max + delta));
    const current = this.actor.system.wounds[severity]?.current ?? 0;
    const lastingCount = this.actor.system.wounds[severity]?.lastingCount ?? 0;
    const nextCurrent = Math.max(lastingCount, Math.min(current, nextMax));

    await this.actor.update({
      [`system.wounds.${severity}.max`]: nextMax,
      [`system.wounds.${severity}.current`]: nextCurrent
    });
  }

  static async #onResetWoundSeverity(event, target) {
    const severity = target.dataset.severity;
    if (!severity) return;
    const lastingCount = this.actor.system.wounds[severity]?.lastingCount ?? 0;
    await this.actor.update({ [`system.wounds.${severity}.current`]: lastingCount });
  }

  static async #onToggleRecovery(event, target) {
    const type = target.dataset.type;
    const index = parseInt(target.dataset.index, 10);
    if (!type || !index) return;
    const current = this.actor.system.recoveries?.[`${type}Current`] ?? 0;
    await this.actor.update({ [`system.recoveries.${type}Current`]: current === index ? index - 1 : index });
  }

  // --- RECOVERY ACTIONS ---

  static async #onRollDie(event, target) {
    const die = target.dataset.die || "d20";
    const roll = new Roll("1" + die);
    await roll.evaluate();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "roll",
        title: game.i18n.format("CYPHER2026.Roll.DiceTrayFlavor", { die: die.toUpperCase() }),
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onRollRecoveryCategory(event, target) {
    const type = target.dataset.type;
    if (!type) return;

    const current = this.actor.system.recoveries?.[`${type}Current`] ?? 0;
    const max = this.actor.system.recoveries?.[`${type}Max`] ?? 1;

    if (current >= max) {
      ui.notifications.warn(game.i18n.localize("CYPHER2026.Notifications.RecoveryExhausted"));
      return;
    }

    const formula = this.actor.system.recoveries?.formula || "1d6+1";
    const roll = new Roll(formula);
    await roll.evaluate();

    const updates = {
      [`system.recoveries.${type}Current`]: current + 1
    };

    let restFlavor = "";
    const minorLasting = this.actor.system.wounds.minor.lastingCount ?? 0;
    const modLasting = this.actor.system.wounds.moderate.lastingCount ?? 0;

    if (type === "tenMin") {
      updates["system.wounds.minor.current"] = minorLasting;
      restFlavor = `<br/><span class="chat-tag-pill accent">${game.i18n.localize("CYPHER2026.Recovery.TenMinRestFlavor")}</span>`;
    } else if (type === "oneHour") {
      const modCurrent = this.actor.system.wounds.moderate.current;
      if (modCurrent > modLasting) {
        updates["system.wounds.moderate.current"] = modCurrent - 1;
        restFlavor = `<br/><span class="chat-tag-pill gold">${game.i18n.localize("CYPHER2026.Recovery.OneHourRestFlavorMod")}</span>`;
      } else {
        updates["system.wounds.minor.current"] = minorLasting;
        restFlavor = `<br/><span class="chat-tag-pill accent">${game.i18n.localize("CYPHER2026.Recovery.OneHourRestFlavorMinor")}</span>`;
      }
    } else if (type === "tenHour") {
      const activeModerateLasting = this.actor.items.filter(i => i.type === "equipment" && i.system?.isDamage && i.system?.severity === "moderate" && !i.system?.archived);

      if (activeModerateLasting.length > 0) {
        const dialog = new foundry.applications.api.DialogV2({
    classes: ["cypher-dialog"],
          window: { title: game.i18n.localize("CYPHER2026.Rest.DialogTitle") },
          content: `<p>${game.i18n.localize("CYPHER2026.Rest.PromptQuestion")}</p>`,
          buttons: [
            {
              action: "full",
              label: game.i18n.localize("CYPHER2026.Rest.HealAllButton"),
              default: true,
              callback: async () => {
                for (const item of activeModerateLasting) {
                  await item.update({ "system.value": 0, "system.archived": true });
                }
                await this.actor.update({ "system.wounds.moderate.current": 0 });
              }
            },
            {
              action: "none",
              label: game.i18n.localize("CYPHER2026.Rest.LeaveUnchanged")
            }
          ]
        });
        dialog.render({ force: true });
      }

      const mightMax = this.actor.system.stats.might.total ?? this.actor.system.stats.might.base;
      const speedMax = this.actor.system.stats.speed.total ?? this.actor.system.stats.speed.base;
      const intellectMax = this.actor.system.stats.intellect.total ?? this.actor.system.stats.intellect.base;

      updates["system.recoveries.actionCurrent"] = 0;
      updates["system.recoveries.tenMinCurrent"] = 0;
      updates["system.recoveries.oneHourCurrent"] = 0;
      updates["system.recoveries.tenHourCurrent"] = 0;
      updates["system.wounds.moderate.current"] = modLasting;
      updates["system.stats.might.current"] = mightMax;
      updates["system.stats.speed.current"] = speedMax;
      updates["system.stats.intellect.current"] = intellectMax;
      restFlavor = `<br/><span class="chat-tag-pill highlight">${game.i18n.localize("CYPHER2026.Recovery.TenHourRestFlavor")}</span>`;
    }

    await this.actor.update(updates);

    const timeKeyMap = { action: "1 Action", tenMin: "10 Minutes", oneHour: "1 Hour", tenHour: "10 Hours" };

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "recovery",
        title: `${game.i18n.localize("CYPHER2026.Recovery.Heading")} (${timeKeyMap[type]})`,
        description: `${game.i18n.format("CYPHER2026.Recovery.PointsToDistribute", { total: roll.total })}${restFlavor}`,
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onResetAllRecoveries() {
    await this.actor.update({
      "system.recoveries.actionCurrent": 0,
      "system.recoveries.tenMinCurrent": 0,
      "system.recoveries.oneHourCurrent": 0,
      "system.recoveries.tenHourCurrent": 0
    });
    ui.notifications.info(game.i18n.localize("CYPHER2026.Notifications.RecoveriesReset"));
  }

  static async #onAdjustRecoveryDice(event, target) {
    const delta = parseInt(target.dataset.delta, 10) || 0;
    const current = this.actor.system.recoveries?.diceNum ?? 1;
    const nextVal = Math.max(0, Math.min(6, current + delta));
    await this.actor.update({ "system.recoveries.diceNum": nextVal });
  }

  static async #onAdjustRecoveryBonus(event, target) {
    const delta = parseInt(target.dataset.delta, 10) || 0;
    const current = this.actor.system.recoveries?.bonus ?? 1;
    const nextVal = Math.max(1, Math.min(99, current + delta));
    await this.actor.update({ "system.recoveries.bonus": nextVal });
  }

  static async #onAdjustRecoveryCategoryMax(event, target) {
    const type = target.dataset.type;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!type) return;

    const currentMax = this.actor.system.recoveries?.[`${type}Max`] ?? 1;
    const nextMax = Math.max(1, Math.min(3, currentMax + delta));
    const currentVal = this.actor.system.recoveries?.[`${type}Current`] ?? 0;
    const nextVal = Math.min(currentVal, nextMax);

    await this.actor.update({
      [`system.recoveries.${type}Max`]: nextMax,
      [`system.recoveries.${type}Current`]: nextVal
    });
  }

  static async #onRollStat(event, target) {
    const stat = target.dataset.stat || "might";
    const quickRoll = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    if (!quickRoll) {
      promptAllInOneRoll({ actor: this.actor, kind: "stat", stat });
      return;
    }
    if (stat === "fourth") {
      const poolName = String(game.settings.get("cypher-2026", "fourthPoolName") || "Resource");
      const current = Number(this.actor.getFlag("cypher-2026", "fourthPool.current") ?? 0);
      const edge = Number(this.actor.getFlag("cypher-2026", "fourthPool.edge") ?? 0);
      const roll = new Roll("1d20");
      await roll.evaluate();
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: buildChatCard({
          actor: this.actor,
          modifier: "roll",
          title: game.i18n.format("CYPHER2026.Roll.StatFlavor", { stat: poolName, current, edge }),
          rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
        })
      });
      return;
    }
    const statObj = this.actor.system.stats[stat];
    const roll = new Roll("1d20");
    await roll.evaluate();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "roll",
        title: game.i18n.format("CYPHER2026.Roll.StatFlavor", {
          stat: game.i18n.localize("CYPHER2026.Stats." + stat),
          current: statObj.current,
          edge: statObj.edge
        }),
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onRollSkillItem(event, target) {
    const skill = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!skill) return;
    const quickRoll = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    if (!quickRoll) {
      promptAllInOneRoll({ actor: this.actor, kind: "skill", item: skill });
      return;
    }
    const roll = new Roll("1d20");
    await roll.evaluate();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "roll",
        title: skill.name,
        subtitle: game.i18n.localize("TYPES.Item.skill"),
        img: skill.img,
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onRollAbilityItem(event, target) {
    const ability = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!ability) return;
    const quickRoll = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    if (!quickRoll) {
      promptAllInOneRoll({ actor: this.actor, kind: "ability", item: ability });
      return;
    }
    const roll = new Roll("1d20");
    await roll.evaluate();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "roll",
        title: ability.name,
        subtitle: game.i18n.localize("TYPES.Item.ability"),
        img: ability.img,
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onRollAttackItem(event, target) {
    const attack = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!attack) return;
    const quickRoll = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    if (!quickRoll) {
      promptAllInOneRoll({ actor: this.actor, kind: "attack", item: attack });
      return;
    }

    const roll = new Roll("1d20");
    await roll.evaluate();

    const damage = attack.system?.damage ?? 4;
    const rankKey = attack.system?.rank || "practiced";
    const rangeKey = attack.system?.range || (attack.type === "ability" ? "short" : "immediate");
    const rankLabel = game.i18n.localize(`CYPHER2026.SkillRank.${rankKey}`);
    const rangeLabel = game.i18n.localize(`CYPHER2026.Range.${rangeKey}`);

    let subtitle = "";

    if (attack.type === "ability") {
      const originKey = String(attack.system?.origin || "type").toLowerCase();
      const originLoc = game.i18n.localize("CYPHER2026.AbilityOrigin." + originKey);
      const costText = (attack.system?.cost > 0 && attack.system?.pool !== "none")
        ? ` · ${attack.system.cost} ${game.i18n.localize("CYPHER2026.Stats." + attack.system.pool)}`
        : "";
      subtitle = `${originLoc} · TIER ${attack.system.tier || 1} · ${rangeLabel} · ${rankLabel} · ${damage} ${game.i18n.localize("CYPHER2026.Combat.DmgTag")}${costText}`;
    } else {
      const weaponCatText = (attack.system?.weaponCategory && attack.system.weaponCategory !== "no")
        ? `${game.i18n.localize("CYPHER2026.WeaponCategory." + attack.system.weaponCategory)} · `
        : "";
      subtitle = `${weaponCatText}${rankLabel} · ${rangeLabel} · ${damage} ${game.i18n.localize("CYPHER2026.Combat.DmgTag")}`;
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "item-card",
        title: attack.name,
        subtitle,
        img: attack.img,
        description: attack.system?.description || "",
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onRollFixedSkill(event, target) {
    const fixedSkill = this.actor.system.fixedSkills?.[target.dataset.skillKey];
    if (!fixedSkill) return;
    const quickRoll = Boolean(this.actor.getFlag("cypher-2026", "quickRoll"));
    if (!quickRoll) {
      promptAllInOneRoll({ actor: this.actor, kind: "fixedSkill", fixedSkillKey: target.dataset.skillKey });
      return;
    }
    const roll = new Roll("1d20");
    await roll.evaluate();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: buildChatCard({
        actor: this.actor,
        modifier: "roll",
        title: game.i18n.localize("CYPHER2026.FixedSkills." + target.dataset.skillKey),
        rollRow: { label: game.i18n.localize("CYPHER2026.AllInOne.Rolled"), result: roll.total }
      })
    });
  }

  static async #onAdjustHeaderStat(event, target) {
    const stat = target.dataset.stat;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!stat) return;
    // Resource é armazenado em flag (não faz parte do data model) com limite 0–9
    if (stat === "resource") {
      const current = Number(this.actor.getFlag("cypher-2026", "resource") ?? 0);
      const next = Math.max(0, Math.min(9, current + delta));
      await this.actor.setFlag("cypher-2026", "resource", next);
      this.render();
      return;
    }
    let nextVal = (this.actor.system[stat] ?? 0) + delta;
    if (stat === "tier") nextVal = Math.max(1, Math.min(6, nextVal));
    else if (stat === "effort") nextVal = Math.max(1, nextVal);
    else if (stat === "xp") nextVal = Math.max(0, nextVal);
    await this.actor.update({ [`system.${stat}`]: nextVal });
  }

  static async #onAdjustPool(event, target) {
    const pool = target.dataset.pool;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!pool) return;
    if (pool === "fourth") {
      const current = Number(this.actor.getFlag("cypher-2026", "fourthPool.current") ?? 0);
      const totalMax = Number(this.actor.getFlag("cypher-2026", "fourthPool.max") ?? 0);
      await this.actor.setFlag("cypher-2026", "fourthPool.current", Math.max(0, Math.min(totalMax, current + delta)));
      this.render();
      return;
    }
    const current = this.actor.system.stats[pool]?.current ?? 0;
    const totalMax = this.actor.system.stats[pool]?.total ?? this.actor.system.stats[pool]?.base ?? 0;
    await this.actor.update({ [`system.stats.${pool}.current`]: Math.max(0, Math.min(totalMax, current + delta)) });
  }

  static async #onAdjustPoolEdge(event, target) {
    const pool = target.dataset.pool;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!pool) return;
    if (pool === "fourth") {
      const edge = Number(this.actor.getFlag("cypher-2026", "fourthPool.edge") ?? 0);
      await this.actor.setFlag("cypher-2026", "fourthPool.edge", Math.max(0, edge + delta));
      this.render();
      return;
    }
    const edge = this.actor.system.stats[pool]?.edge ?? 0;
    await this.actor.update({ [`system.stats.${pool}.edge`]: Math.max(0, edge + delta) });
  }

  static async #onAdjustPoolBase(event, target) {
    const pool = target.dataset.pool;
    const delta = parseInt(target.dataset.delta, 10) || 0;
    if (!pool) return;
    if (pool === "fourth") {
      const max = Number(this.actor.getFlag("cypher-2026", "fourthPool.max") ?? 0);
      await this.actor.setFlag("cypher-2026", "fourthPool.max", Math.max(0, max + delta));
      this.render();
      return;
    }
    const base = this.actor.system.stats[pool]?.base ?? 0;
    await this.actor.update({ [`system.stats.${pool}.base`]: Math.max(0, base + delta) });
  }

  static async #onResetPool(event, target) {
    const pool = target.dataset.pool;
    if (!pool) return;
    if (pool === "fourth") {
      const totalMax = Number(this.actor.getFlag("cypher-2026", "fourthPool.max") ?? 0);
      await this.actor.setFlag("cypher-2026", "fourthPool.current", totalMax);
      this.render();
      return;
    }
    const totalMax = this.actor.system.stats[pool]?.total ?? this.actor.system.stats[pool]?.base ?? 0;
    await this.actor.update({ [`system.stats.${pool}.current`]: totalMax });
  }

  static async #onItemCreate(event, target) {
    const type = target.dataset.type || "weapon";
    const created = await this.actor.createEmbeddedDocuments("Item", [
      { name: game.i18n.format("CYPHER2026.Item.NewItemName", { type: game.i18n.localize("TYPES.Item." + type) }), type }
    ]);
    if (created.length > 0) {
      ui.notifications.info(game.i18n.format("CYPHER2026.Notifications.ItemCreated", { type: game.i18n.localize("TYPES.Item." + type), name: created[0].name }));
    }
  }

  static #onItemEdit(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    item?.sheet?.render(true);
  }

  static async #onItemArchiveOrDelete(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    if (event.altKey) {
      const confirmed = await foundry.applications.api.DialogV2.confirm({
    classes: ["cypher-dialog"],
        window: { title: game.i18n.format("CYPHER2026.Item.DeleteTitle", { name: item.name }) },
        content: `<p>${game.i18n.format("CYPHER2026.Item.DeleteConfirm", { name: item.name })}</p><p class="cypher-dialog-tip">${game.i18n.localize("CYPHER2026.Item.DeleteTip")}</p>`,
        rejectClose: false
      });
      if (confirmed) await item.delete();
      return;
    }

    const isArchived = Boolean(item.system?.archived);
    await item.update({
      system: {
        ...item.system,
        archived: !isArchived
      }
    });
    this.render();
    const notifyKey = !isArchived ? "CYPHER2026.Item.ArchivedNotification" : "CYPHER2026.Item.UnarchivedNotification";
    ui.notifications.info(game.i18n.format(notifyKey, { name: item.name }));
  }

  static async #onItemDelete(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;

    if (event.altKey) {
      const isArchived = Boolean(item.system?.archived);
      await item.update({
        system: {
          ...item.system,
          archived: !isArchived
        }
      });
      this.render();
      const notifyKey = !isArchived ? "CYPHER2026.Item.ArchivedNotification" : "CYPHER2026.Item.UnarchivedNotification";
      ui.notifications.info(game.i18n.format(notifyKey, { name: item.name }));
      return;
    }

    const confirmed = await foundry.applications.api.DialogV2.confirm({
    classes: ["cypher-dialog"],
      window: { title: game.i18n.format("CYPHER2026.Item.DeleteTitle", { name: item.name }) },
      content: `<p>${game.i18n.format("CYPHER2026.Item.DeleteConfirm", { name: item.name })}</p><p class="cypher-dialog-tip">${game.i18n.localize("CYPHER2026.Item.DeleteTip")}</p>`,
      rejectClose: false
    });

    if (confirmed) {
      await item.delete();
    }
  }

  // --- EFFECTS ---

  static async #onCreateEffect() {
    if (!this.isEditable) return;
    const cls = getDocumentClass("ActiveEffect");
    const effect = await cls.create({
      name: game.i18n.localize("CYPHER2026.Effects.NewEffect"),
      img: "icons/svg/aura.svg",
      origin: this.actor.uuid,
      transfer: true
    }, { parent: this.actor });
    if (effect) effect.sheet.render(true);
  }

  static #onEditEffect(event, target) {
    const effect = this.actor.effects.get(target.closest("[data-effect-id]")?.dataset.effectId);
    if (!effect) return;
    effect.sheet.render(true);
  }

  static async #onDeleteEffect(event, target) {
    if (!this.isEditable) return;
    const effect = this.actor.effects.get(target.closest("[data-effect-id]")?.dataset.effectId);
    if (!effect) return;
    await effect.delete();
  }

  static async #onToggleEffect(event, target) {
    if (!this.isEditable) return;
    const effect = this.actor.effects.get(target.closest("[data-effect-id]")?.dataset.effectId);
    if (!effect) return;
    await effect.update({ disabled: !effect.disabled });
  }

  // --- FAVORITOS & ADVANCEMENT (aba Overview) ---

  static async #onToggleFavoriteItem(event, target) {
    if (!this.isEditable) return;
    const itemId = target.closest("[data-item-id]")?.dataset.itemId;
    if (!itemId) return;
    // Chave composta explícita (overview) ou "kind:id" (abas) ou id simples (legacy)
    const key = target.closest("[data-favorite-key]")?.dataset.favoriteKey;
    const kind = target.closest("[data-favorite-kind]")?.dataset.favoriteKind;
    const favoriteKey = key || (kind ? `${kind}:${itemId}` : itemId);
    const favorites = new Set(this.actor.getFlag("cypher-2026", "favorites") || []);
    if (favorites.has(favoriteKey)) {
      favorites.delete(favoriteKey);
    } else if (favorites.has(itemId)) {
      // Favorito legado (id simples): remove a entrada antiga
      favorites.delete(itemId);
    } else {
      favorites.add(favoriteKey);
    }
    await this.actor.setFlag("cypher-2026", "favorites", [...favorites]);
    this.render();
  }

  static async #onSpendAdvancement(event, target) {
    if (!this.isEditable) return;
    const option = target.closest("[data-option]")?.dataset.option;
    const def = ADVANCEMENT_OPTIONS.find((o) => o.key === option);
    if (!option || !def) return;
    const xp = Number(this.actor.system?.xp ?? 0);
    const optLabel = game.i18n.localize(def.labelKey);

    // Máximo de 1 avanço por tipo
    const log = this.actor.getFlag("cypher-2026", "advancements") || [];
    if (log.some((a) => a?.option === option)) {
      ui.notifications.warn(game.i18n.format("CYPHER2026.Advancement.AlreadyTaken", { option: optLabel }));
      return;
    }

    // Sem XP suficiente: pergunta se deseja conceder o avanço sem custo
    if (xp < ADVANCEMENT_XP_COST) {
      const confirmed = await foundry.applications.api.DialogV2.confirm({
        classes: ["cypher-dialog"],
        window: { title: game.i18n.localize("CYPHER2026.Advancement.ConfirmTitle") },
        content: `<p>${game.i18n.localize("CYPHER2026.Advancement.ConfirmNoXP")}</p><p class="cypher-dialog-tip">${game.i18n.format("CYPHER2026.Advancement.ConfirmNoXPHint", { option: optLabel })}</p>`,
        rejectClose: false
      });
      if (!confirmed) return;
      // Avisa no chat e registra o avanço SEM descontar XP
      await ChatMessage.create({
        content: game.i18n.format("CYPHER2026.Advancement.FreeGrantChat", {
          actor: this.actor.name,
          option: optLabel
        }),
        speaker: ChatMessage.getSpeaker({ actor: this.actor })
      });
      log.push({ option, ts: Date.now(), free: true });
      await this.actor.setFlag("cypher-2026", "advancements", log);
      this.render();
      return;
    }

    // XP suficiente: fluxo normal com custo
    log.push({ option, ts: Date.now() });
    await this.actor.setFlag("cypher-2026", "advancements", log);
    await this.actor.update({ "system.xp": xp - ADVANCEMENT_XP_COST });
    this.render();
  }

  static async #onRefundAdvancement(event, target) {
    if (!this.isEditable) return;
    const option = target.closest("[data-option]")?.dataset.option;
    if (!option) return;
    const log = this.actor.getFlag("cypher-2026", "advancements") || [];
    const index = log.map((a) => a?.option).lastIndexOf(option);
    if (index === -1) return;
    const wasFree = Boolean(log[index]?.free);
    log.splice(index, 1);
    await this.actor.setFlag("cypher-2026", "advancements", log);
    if (!wasFree) {
      await this.actor.update({ "system.xp": Number(this.actor.system?.xp ?? 0) + ADVANCEMENT_XP_COST });
    }
    this.render();
  }

  static async #onOpenArcInNotes(event, target) {
    const arcId = target.closest("[data-item-id]")?.dataset.itemId;
    this.tab = "notes";
    await this.render();
    if (arcId) {
      this.element.querySelector(`.character-arc-card[data-item-id="${arcId}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}

// ── Opções de advancement (regras do Cypher: 4 XP = 1 evolução) ──────────
// NOTA: nunca acessar `game` no nível do módulo — no client os scripts do
// sistema são avaliados antes de `game` existir. A localização é feita
// preguiçosamente em _prepareContext.

const ADVANCEMENT_XP_COST = 4;

const ADVANCEMENT_OPTIONS = [
  { key: "edge", icon: "fa-bolt", labelKey: "CYPHER2026.Advancement.OptionEdge", descKey: "CYPHER2026.Advancement.OptionEdgeDesc" },
  { key: "pool", icon: "fa-fill-drip", labelKey: "CYPHER2026.Advancement.OptionPool", descKey: "CYPHER2026.Advancement.OptionPoolDesc" },
  { key: "skill", icon: "fa-graduation-cap", labelKey: "CYPHER2026.Advancement.OptionSkill", descKey: "CYPHER2026.Advancement.OptionSkillDesc" },
  { key: "effort", icon: "fa-fire", labelKey: "CYPHER2026.Advancement.OptionEffort", descKey: "CYPHER2026.Advancement.OptionEffortDesc" }
];

// ── Helper de duração para exibição na aba Effects ────────────────────────

function formatEffectDuration(effect) {
  const i18n = (key) => game.i18n.localize(key);
  if (!effect.isTemporary) return i18n("CYPHER2026.Effects.Permanent");
  const { value, units } = effect.duration;
  const unitMap = {
    years: "CYPHER2026.Effects.UnitYears",
    months: "CYPHER2026.Effects.UnitMonths",
    days: "CYPHER2026.Effects.UnitDays",
    hours: "CYPHER2026.Effects.UnitHours",
    minutes: "CYPHER2026.Effects.UnitMinutes",
    seconds: "CYPHER2026.Effects.UnitSeconds",
    rounds: "CYPHER2026.Effects.UnitRounds",
    turns: "CYPHER2026.Effects.UnitTurns"
  };
  const unitLabel = unitMap[units] ? i18n(unitMap[units]) : units;
  return `${value} ${unitLabel}`;
}