import { registerDataModels } from "./scripts/bootstrap/register-data-models.mjs";
import { registerSheets } from "./scripts/bootstrap/register-sheets.mjs";
import { registerHandlebars } from "./scripts/bootstrap/register-handlebars.mjs";
import { registerLastingDamageLifecycle } from "./scripts/domain/wounds/lasting-damage-lifecycle.mjs";
import { registerChatMessageStyling } from "./scripts/chat/register-chat-message-styling.mjs";

Hooks.once("init", () => {
  CONFIG.Item ??= {};
  CONFIG.Item.typeLabels ??= {};
  CONFIG.Item.typeLabels.characterArc ??= "Character Arc";
  CONFIG.Item.documentClassMap ??= {};
  CONFIG.Item.documentClassMap.characterArc ??= Item;
  const itemTypeMap = (game.system?.documentTypes?.Item && typeof game.system.documentTypes.Item === "object") ? game.system.documentTypes.Item : {};
  if (game.system) {
    game.system.documentTypes ??= {};
    game.system.documentTypes.Item = { ...itemTypeMap, characterArc: {} };
  }
  registerDataModels();
  registerSheets();
  registerHandlebars();
  registerLastingDamageLifecycle();
  registerChatMessageStyling();

  // Regra opcional: 4ª Pool (Settings do sistema)
  game.settings.register("cypher-2026", "enableFourthPool", {
    name: "CYPHER2026.Settings.EnableFourthPool",
    hint: "CYPHER2026.Settings.EnableFourthPoolHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: false
  });
  game.settings.register("cypher-2026", "fourthPoolName", {
    name: "CYPHER2026.Settings.FourthPoolName",
    hint: "CYPHER2026.Settings.FourthPoolNameHint",
    scope: "world",
    config: true,
    type: String,
    default: "Resource"
  });
});

Hooks.once("ready", () => {
  CONFIG.Item ??= {};
  CONFIG.Item.typeLabels ??= {};
  CONFIG.Item.typeLabels.characterArc ??= "Character Arc";
  CONFIG.Item.documentClassMap ??= {};
  CONFIG.Item.documentClassMap.characterArc ??= Item;
  if (game.system) {
    game.system.documentTypes ??= {};
    game.system.documentTypes.Item ??= {};
    game.system.documentTypes.Item.characterArc ??= {};
  }
});
