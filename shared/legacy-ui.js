(function () {
  let dismissTimer;

  const layer = {
    backdrop: "var(--z-backdrop, 500)",
    dialog: "var(--z-dialog, 600)",
    toast: "var(--z-toast, 900)"
  };

  window.showNotice = function (message) {
    let notice = document.querySelector("#testNotice");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "testNotice";
      notice.setAttribute("role", "status");
      notice.setAttribute("aria-live", "polite");
      Object.assign(notice.style, {
        position: "fixed",
        inset: "auto 16px 16px 16px",
        zIndex: layer.toast,
        maxWidth: "620px",
        margin: "0 auto",
        padding: "14px 18px",
        border: "1px solid rgba(255,255,255,.18)",
        borderRadius: "14px",
        background: "#18213e",
        color: "#fff",
        boxShadow: "0 16px 42px rgba(0,0,0,.28)",
        font: "600 15px/1.55 system-ui, sans-serif"
      });
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      notice.hidden = true;
    }, 6000);
  };

  window.showConfirm = function ({
    title = "Confirm action",
    message = "Continue?",
    confirmLabel = "Continue",
    cancelLabel = "Cancel",
    intent = "neutral"
  } = {}) {
    return new Promise(resolve => {
      const previousFocus = document.activeElement;
      const background = [...document.body.children].filter(node => node.id !== "legacyConfirmLayer");
      const inertState = background.map(node => [node, node.inert]);
      background.forEach(node => { node.inert = true; });

      const layerRoot = document.createElement("div");
      layerRoot.id = "legacyConfirmLayer";
      const backdrop = document.createElement("div");
      const dialog = document.createElement("div");
      const heading = document.createElement("h2");
      const description = document.createElement("p");
      const actions = document.createElement("div");
      const cancel = document.createElement("button");
      const confirm = document.createElement("button");

      const titleId = `confirmTitle-${Date.now()}`;
      const descriptionId = `confirmDescription-${Date.now()}`;
      heading.id = titleId;
      description.id = descriptionId;
      heading.textContent = title;
      description.textContent = message;
      cancel.type = "button";
      cancel.textContent = cancelLabel;
      confirm.type = "button";
      confirm.textContent = confirmLabel;

      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", titleId);
      dialog.setAttribute("aria-describedby", descriptionId);

      Object.assign(layerRoot.style, { position: "fixed", inset: "0", zIndex: layer.backdrop });
      Object.assign(backdrop.style, { position: "absolute", inset: "0", background: "rgba(7,11,37,.68)", backdropFilter: "blur(4px)" });
      Object.assign(dialog.style, {
        position: "absolute", left: "50%", top: "50%", zIndex: layer.dialog,
        width: "min(420px, calc(100% - 32px))", maxHeight: "calc(100dvh - 32px)", overflow: "auto",
        transform: "translate(-50%, -50%)", padding: "24px", border: "1px solid rgba(20,20,20,.12)",
        borderRadius: "16px", background: "#fff", color: "#141414",
        boxShadow: "0 24px 70px rgba(0,0,0,.28)", font: "500 15px/1.55 system-ui, sans-serif"
      });
      Object.assign(heading.style, { margin: "0", fontSize: "1.15rem", lineHeight: "1.25" });
      Object.assign(description.style, { margin: "10px 0 0", color: "#4a4a4a" });
      Object.assign(actions.style, { display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "22px" });
      [cancel, confirm].forEach(button => Object.assign(button.style, {
        minHeight: "42px", padding: "9px 16px", borderRadius: "10px", border: "1px solid #d7ddda",
        font: "700 14px/1 system-ui, sans-serif", cursor: "pointer"
      }));
      Object.assign(cancel.style, { background: "#fff", color: "#2a2a2a" });
      Object.assign(confirm.style, intent === "danger"
        ? { background: "#c93434", borderColor: "#c93434", color: "#fff" }
        : { background: "#141414", borderColor: "#141414", color: "#fff" });

      actions.append(cancel, confirm);
      dialog.append(heading, description, actions);
      layerRoot.append(backdrop, dialog);
      document.body.appendChild(layerRoot);

      const finish = value => {
        layerRoot.remove();
        inertState.forEach(([node, wasInert]) => { node.inert = wasInert; });
        document.removeEventListener("keydown", onKeyDown, true);
        previousFocus?.focus?.();
        resolve(value);
      };
      const onKeyDown = event => {
        if (event.key === "Escape") {
          event.preventDefault();
          finish(false);
          return;
        }
        if (event.key !== "Tab") return;
        const controls = [cancel, confirm];
        const current = controls.indexOf(document.activeElement);
        const next = event.shiftKey ? (current <= 0 ? controls.length - 1 : current - 1) : (current >= controls.length - 1 ? 0 : current + 1);
        event.preventDefault();
        controls[next].focus();
      };

      cancel.addEventListener("click", () => finish(false), { once: true });
      confirm.addEventListener("click", () => finish(true), { once: true });
      document.addEventListener("keydown", onKeyDown, true);
      cancel.focus();
    });
  };
})();
