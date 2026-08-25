/**
 * Helper compartilhado para seleção de ícone (FilePicker) em dialogs de item.
 * Renderiza a miniatura clicável com lápis + input oculto com o caminho.
 */

/**
 * HTML do campo de seleção de ícone para inserir no conteúdo do dialog.
 * @param {object} [opts]
 * @param {string} [opts.current]  Caminho da imagem atual
 * @param {string} [opts.label]    Rótulo do campo (i18n)
 * @returns {string}
 */
export function iconPickerField({ current = "", label = "" } = {}) {
  const src = current || "icons/svg/mystery-man.svg";
  return `
    <div class="form-group cypher-icon-picker">
      <label>${label}</label>
      <div class="cypher-icon-picker-row">
        <div class="cypher-icon-preview" data-icon-pick role="button" tabindex="0" title="${label}">
          <img src="${src}" alt="" />
          <i class="fas fa-pen cypher-icon-edit"></i>
        </div>
        <span class="cypher-icon-hint">${game.i18n.localize("CYPHER2026.Dialog.IconHint")}</span>
        <input type="hidden" name="iconPath" value="${src}" />
      </div>
    </div>
  `;
}

/**
 * Conecta o clique no preview do ícone ao FilePicker.
 * Deve ser chamado após o dialog.render().
 * @param {HTMLFormElement} form
 */
export function wireIconPicker(form) {
  const wrap = form?.querySelector("[data-icon-pick]");
  if (!wrap) return;
  const openPicker = () => {
    const input = form.querySelector('input[name="iconPath"]');
    const imgEl = wrap.querySelector("img");
    new foundry.applications.apps.FilePicker({
      type: "image",
      current: imgEl?.getAttribute("src") || input?.value || "",
      callback: async (path) => {
        if (imgEl) imgEl.src = path;
        if (input) input.value = path;
      }
    }).render({ force: true });
  };
  wrap.addEventListener("click", openPicker);
  wrap.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      openPicker();
    }
  });
}