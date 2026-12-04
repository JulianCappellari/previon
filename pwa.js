"use strict";

const PrevionPwa = (() => {
  const standalone = window.matchMedia("(display-mode: standalone)");
  const installedWindow = standalone.matches || navigator.standalone === true;
  const supported = window.isSecureContext && /^https?:$/.test(location.protocol) && "serviceWorker" in navigator;
  let installPrompt;
  let registration;
  let installed = installedWindow;
  let installPending = true;

  function render() {
    const ready = Boolean(navigator.serviceWorker.controller);
    const notice = byId("pwa-notice");
    const message = !navigator.onLine ? (ready ? "Sin conexión · Podés seguir jugando" : "Sin conexión · Reconectate para descargar los juegos.") :
      registration?.waiting && ready ? "Hay una actualización lista. Cerrá todas las ventanas de Previón y volvé a abrirla." : "";
    if (notice.textContent !== message) notice.textContent = message;
    notice.hidden = !message;
    byId("pwa-install").hidden = installed;
  }

  function watch(worker) {
    worker?.addEventListener("statechange", render);
    render();
  }

  async function register() {
    try {
      registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
      registration.addEventListener("updatefound", () => watch(registration.installing));
      watch(registration.installing);
    } catch {
      // The online game remains available when browser policy blocks workers.
    } finally {
      installPending = false;
      render();
    }
  }

  function init() {
    if (!supported) return;
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      installPrompt = event;
    });
    window.addEventListener("appinstalled", () => {
      installPrompt = null;
      installed = true;
      if (document.activeElement === byId("pwa-install")) byId("explore-games").focus();
      render();
    });
    standalone.addEventListener?.("change", event => { installed = event.matches; render(); });
    window.addEventListener("online", render);
    window.addEventListener("offline", render);
    navigator.serviceWorker.addEventListener("controllerchange", render);
    byId("pwa-install").addEventListener("click", offerInstall);
    render();
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }

  async function offerInstall() {
    const request = installPrompt;
    installPrompt = null;
    if (request) {
      try {
        await request.prompt();
        return;
      } catch {
        // If the browser withdrew its prompt, show its manual installation path.
      }
    }
    const ready = Boolean(navigator.serviceWorker.controller);
    const offline = ready ? "Los juegos ya están descargados y se pueden abrir sin conexión." :
      installPending || registration?.installing ? "Dejá esta página abierta mientras se descargan los juegos." :
        "Volvé a abrir Previón con conexión para descargar los juegos en este navegador.";
    showDialog("Instalar Previón", `
      <p>Guardá Previón en la pantalla de inicio y abrila como una app.</p>
      <ol class="rules-list">
        <li><strong>iPhone o iPad.</strong> En Safari, abrí Compartir y elegí Agregar a inicio.</li>
        <li><strong>Android o computadora.</strong> Buscá Instalar app o Agregar a pantalla de inicio en el menú del navegador.</li>
      </ol>
      <p class="helper">${offline}</p>
      <div class="dialog-actions">${actionButton("Entendido", "close", "close")}</div>`);
  }

  return { init, installedWindow };
})();
