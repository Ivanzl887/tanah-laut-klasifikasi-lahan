(() => {
  const CONFIG = {
    powerBiUrl:
      "https://app.powerbi.com/view?r=eyJrIjoiNDE3YTYzZjgtMTFmZC00MTEyLWJkMTEtZTRkODk4MzU1ZDNjIiwidCI6IjA2NWRlODU2LTE3NzAtNGZiZS05N2U0LTdjZTA1MTMxYThhNSIsImMiOjEwfQ%3D%3D",
    loadTimeoutMs: 20000
  };

  const stage = document.getElementById("dashboard-stage");
  const embedFrame = document.getElementById("embed-frame");
  const iframe = document.getElementById("powerbi-frame");

  const stateLoading = document.getElementById("state-loading");
  const stateError = document.getElementById("state-error");
  const stateEmpty = document.getElementById("state-empty");
  const errorMessage = document.getElementById("error-message");
  const liveAnnouncer = document.getElementById("live-announcer");

  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnFullscreenMobile = document.getElementById("btn-fullscreen-mobile");
  const btnExitFocus = document.getElementById("btn-exit-focus");
  const focusExitWrap = document.getElementById("focus-exit-wrap");

  const btnReload = document.getElementById("btn-reload");
  const btnReloadMobile = document.getElementById("btn-reload-mobile");
  const btnRetry = document.getElementById("btn-retry");

  const btnCopy = document.getElementById("btn-copy");
  const btnCopyMobile = document.getElementById("btn-copy-mobile");
  const btnCopySource = document.getElementById("btn-copy-source");

  const btnInfo = document.getElementById("btn-info");
  const btnInfoMobile = document.getElementById("btn-info-mobile");
  const infoDialog = document.getElementById("info-dialog");
  const btnDialogClose = document.getElementById("btn-dialog-close");

  const btnMenu = document.getElementById("btn-menu");
  const btnMenuClose = document.getElementById("btn-menu-close");
  const mobileSheet = document.getElementById("mobile-sheet");
  const mobileSheetBackdrop = document.getElementById("mobile-sheet-backdrop");

  const orientationBar = document.getElementById("orientation-bar");
  const btnDismissTip = document.getElementById("btn-dismiss-tip");

  let loadTimer = null;
  let tipDismissed = false;
  let lastInfoTrigger = btnInfo;

  function announce(message) {
    if (!liveAnnouncer) return;
    liveAnnouncer.textContent = "";
    window.setTimeout(() => {
      liveAnnouncer.textContent = message;
    }, 30);
  }

  function isValidPowerBiUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === "https:" && parsed.hostname.endsWith("powerbi.com");
    } catch {
      return false;
    }
  }

  function clearLoadTimer() {
    if (loadTimer !== null) {
      window.clearTimeout(loadTimer);
      loadTimer = null;
    }
  }

  function setViewState(mode, customError) {
    stateLoading.hidden = mode !== "loading";
    stateError.hidden = mode !== "error";
    stateEmpty.hidden = mode !== "empty";
    stage.setAttribute("aria-busy", mode === "loading" ? "true" : "false");

    if (mode === "error" && customError) {
      errorMessage.textContent = customError;
    }
  }

  function loadReport(forceReset) {
    clearLoadTimer();

    if (!isValidPowerBiUrl(CONFIG.powerBiUrl)) {
      iframe.removeAttribute("src");
      setViewState("empty");
      announce("Tautan Power BI belum dikonfigurasi.");
      return;
    }

    if (navigator.onLine === false) {
      setViewState(
        "error",
        "Perangkat sedang tidak terhubung ke internet. Sambungkan kembali jaringan lalu tekan Coba Muat Ulang."
      );
      announce("Koneksi internet terputus.");
      return;
    }

    setViewState("loading");

    if (forceReset) {
      // Clear src before reassigning so browsers reliably re-fetch cross-origin iframes.
      iframe.src = "about:blank";
      window.setTimeout(() => {
        iframe.src = CONFIG.powerBiUrl;
      }, 60);
    } else if (iframe.src !== CONFIG.powerBiUrl) {
      iframe.src = CONFIG.powerBiUrl;
    }

    loadTimer = window.setTimeout(() => {
      setViewState(
        "error",
        "Laporan Power BI membutuhkan waktu lebih lama dari biasanya. Anda dapat mencoba muat ulang atau membuka laporan langsung di tab Power BI."
      );
      announce("Laporan Power BI belum merespons.");
    }, CONFIG.loadTimeoutMs);
  }

  function syncFullscreenUi() {
    const isNativeFs = Boolean(document.fullscreenElement);
    const isFocus = document.body.classList.contains("is-focus-mode");
    const active = isNativeFs || isFocus;

    btnFullscreen.setAttribute("aria-pressed", String(active));
    btnFullscreen.textContent = active ? "Keluar Layar Penuh" : "Layar Penuh";

    btnFullscreenMobile.setAttribute("aria-pressed", String(active));
    btnFullscreenMobile.textContent = active
      ? "Keluar Mode Fokus"
      : "Mode Fokus Layar Penuh";

    focusExitWrap.hidden = !isFocus;
  }

  async function toggleFullscreen() {
    closeMobileSheet(false);

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        document.body.classList.remove("is-focus-mode");
      }
      syncFullscreenUi();
      return;
    }

    if (document.body.classList.contains("is-focus-mode")) {
      document.body.classList.remove("is-focus-mode");
      syncFullscreenUi();
      announce("Keluar dari mode fokus layar penuh.");
      return;
    }

    if (embedFrame.requestFullscreen) {
      try {
        await embedFrame.requestFullscreen();
        syncFullscreenUi();
        return;
      } catch {
        // Fall back to layout focus mode when browser or iframe policy blocks Fullscreen API.
      }
    }

    document.body.classList.add("is-focus-mode");
    syncFullscreenUi();
    btnExitFocus.focus();
    announce("Mode fokus layar penuh aktif. Tekan Escape untuk keluar.");
  }

  async function copyText(text, triggerButton, originalLabel) {
    let copied = false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(helper);
    }

    if (copied) {
      triggerButton.textContent = "Link Tersalin";
      announce("Tautan berhasil disalin ke papan klip.");
    } else {
      triggerButton.textContent = "Gagal Menyalin";
      announce("Browser membatasi salin otomatis. Salin alamat langsung dari bilah browser.");
    }

    window.setTimeout(() => {
      triggerButton.textContent = originalLabel;
    }, 2200);
  }

  function openMobileSheet() {
    mobileSheet.hidden = false;
    mobileSheetBackdrop.hidden = false;
    btnMenu.setAttribute("aria-expanded", "true");
    btnMenuClose.focus();
  }

  function closeMobileSheet(restoreFocus) {
    if (mobileSheet.hidden) return;
    mobileSheet.hidden = true;
    mobileSheetBackdrop.hidden = true;
    btnMenu.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      btnMenu.focus();
    }
  }

  function openInfoDialog(trigger) {
    closeMobileSheet(false);
    lastInfoTrigger = trigger || btnInfo;
    btnInfo.setAttribute("aria-expanded", "true");

    if (typeof infoDialog.showModal === "function") {
      if (!infoDialog.open) {
        infoDialog.showModal();
      }
    } else {
      infoDialog.setAttribute("open", "");
    }
    btnDialogClose.focus();
  }

  function closeInfoDialog() {
    if (typeof infoDialog.close === "function" && infoDialog.open) {
      infoDialog.close();
    } else {
      infoDialog.removeAttribute("open");
    }
    btnInfo.setAttribute("aria-expanded", "false");
    if (lastInfoTrigger && typeof lastInfoTrigger.focus === "function") {
      lastInfoTrigger.focus();
    }
  }

  function updateOrientationTip() {
    if (tipDismissed || document.body.classList.contains("is-focus-mode")) {
      orientationBar.hidden = true;
      return;
    }
    const isNarrowPortrait =
      window.innerWidth < 560 && window.innerHeight > window.innerWidth;
    orientationBar.hidden = !isNarrowPortrait;
  }

  iframe.addEventListener("load", () => {
    if (iframe.src === "about:blank") return;
    clearLoadTimer();
    setViewState("ready");
    announce("Laporan Power BI selesai dimuat.");
  });

  iframe.addEventListener("error", () => {
    clearLoadTimer();
    setViewState(
      "error",
      "Gagal memuat bingkai laporan Power BI. Tekan Coba Muat Ulang atau buka langsung di tab Power BI."
    );
    announce("Gagal memuat laporan Power BI.");
  });

  btnFullscreen.addEventListener("click", toggleFullscreen);
  btnFullscreenMobile.addEventListener("click", toggleFullscreen);
  btnExitFocus.addEventListener("click", () => {
    document.body.classList.remove("is-focus-mode");
    syncFullscreenUi();
    btnFullscreen.focus();
  });
  document.addEventListener("fullscreenchange", syncFullscreenUi);

  btnReload.addEventListener("click", () => {
    loadReport(true);
    announce("Memuat ulang laporan Power BI.");
  });
  btnReloadMobile.addEventListener("click", () => {
    closeMobileSheet(false);
    loadReport(true);
    announce("Memuat ulang laporan Power BI.");
  });
  btnRetry.addEventListener("click", () => loadReport(true));

  btnCopy.addEventListener("click", () => {
    copyText(window.location.href, btnCopy, "Salin Link");
  });
  btnCopyMobile.addEventListener("click", () => {
    copyText(window.location.href, btnCopyMobile, "Salin Link Portal");
  });
  btnCopySource.addEventListener("click", () => {
    copyText(CONFIG.powerBiUrl, btnCopySource, "Salin Tautan Power BI");
  });

  btnInfo.addEventListener("click", () => openInfoDialog(btnInfo));
  btnInfoMobile.addEventListener("click", () => openInfoDialog(btnMenu));
  btnDialogClose.addEventListener("click", closeInfoDialog);

  infoDialog.addEventListener("cancel", () => {
    btnInfo.setAttribute("aria-expanded", "false");
  });
  infoDialog.addEventListener("close", () => {
    btnInfo.setAttribute("aria-expanded", "false");
    if (lastInfoTrigger && typeof lastInfoTrigger.focus === "function") {
      lastInfoTrigger.focus();
    }
  });
  infoDialog.addEventListener("click", (event) => {
    const rect = infoDialog.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) {
      closeInfoDialog();
    }
  });

  btnMenu.addEventListener("click", () => {
    if (mobileSheet.hidden) {
      openMobileSheet();
    } else {
      closeMobileSheet(true);
    }
  });
  btnMenuClose.addEventListener("click", () => closeMobileSheet(true));
  mobileSheetBackdrop.addEventListener("click", () => closeMobileSheet(true));

  btnDismissTip.addEventListener("click", () => {
    tipDismissed = true;
    orientationBar.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    if (!mobileSheet.hidden) {
      closeMobileSheet(true);
      return;
    }

    if (document.body.classList.contains("is-focus-mode")) {
      document.body.classList.remove("is-focus-mode");
      syncFullscreenUi();
      btnFullscreen.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 640 && !mobileSheet.hidden) {
      closeMobileSheet(false);
    }
    updateOrientationTip();
  });

  window.addEventListener("offline", () => {
    clearLoadTimer();
    setViewState(
      "error",
      "Koneksi internet terputus. Sambungkan kembali jaringan lalu tekan Coba Muat Ulang."
    );
  });

  window.addEventListener("online", () => {
    if (!stateError.hidden) {
      loadReport(true);
    }
  });

  updateOrientationTip();

  if (window.__pbiEarlyEvent === "load" && isValidPowerBiUrl(CONFIG.powerBiUrl)) {
    setViewState("ready");
  } else if (window.__pbiEarlyEvent === "error") {
    setViewState(
      "error",
      "Gagal memuat bingkai laporan Power BI. Tekan Coba Muat Ulang atau buka langsung di tab Power BI."
    );
  } else {
    loadReport(false);
  }
})();
