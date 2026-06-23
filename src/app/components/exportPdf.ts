import html2canvas from "html2canvas";
import jsPDF from "jspdf";

// ─────────────────────────────────────────────────────────────────────────────
// html2canvas does NOT support oklch()/oklab() color functions (Tailwind v4).
//
// The problem:
//   1. html2canvas clones the entire document internally
//   2. It reads getComputedStyle() on clone elements
//   3. Modern browsers (Chrome 111+) return oklch() in computed styles
//   4. html2canvas's CSS parser throws on oklch()
//
// The fix:
//   Use the `onclone` callback to (a) remove ALL stylesheets from the cloned
//   document so no oklch rules exist, and (b) inline every computed style from
//   the ORIGINAL elements onto the cloned elements, converting any oklch/oklab
//   values to hex/rgb via a Canvas2D context (which always normalises colors).
// ─────────────────────────────────────────────────────────────────────────────

/** Shared canvas context used to convert oklch → hex/rgb. */
let _cvs: CanvasRenderingContext2D | null = null;
function getColorCtx(): CanvasRenderingContext2D {
  if (!_cvs) {
    _cvs = document.createElement("canvas").getContext("2d")!;
  }
  return _cvs;
}

/**
 * Convert any oklch()/oklab() occurrences in a CSS value to rgb/hex.
 * For simple color values, we set canvas fillStyle; for compound values
 * (e.g. box-shadow) we regex-replace each oklch(...) token individually.
 */
function resolveToRgb(value: string): string {
  if (!value.includes("oklch") && !value.includes("oklab")) return value;

  const ctx = getColorCtx();

  // Try the whole value as a single color first (fastest path)
  ctx.fillStyle = "#010101"; // sentinel
  ctx.fillStyle = value;
  if (ctx.fillStyle !== "#010101") return ctx.fillStyle;

  // Compound value: replace each oklch(...)/oklab(...) token
  return value.replace(/oklch\([^)]*\)/gi, (match) => {
    ctx.fillStyle = "#010101";
    ctx.fillStyle = match;
    return ctx.fillStyle !== "#010101" ? ctx.fillStyle : "transparent";
  }).replace(/oklab\([^)]*\)/gi, (match) => {
    ctx.fillStyle = "#010101";
    ctx.fillStyle = match;
    return ctx.fillStyle !== "#010101" ? ctx.fillStyle : "transparent";
  });
}

/**
 * Captures the Final Summary DOM element and exports it as a multi-page PDF.
 */
export async function exportSummaryToPdf(
  elementId: string,
  companyName: string,
): Promise<void> {
  const el = document.getElementById(elementId);
  if (!el) {
    console.error(`exportSummaryToPdf: element #${elementId} not found`);
    return;
  }

  // Temporarily remove max-height / overflow constraints for full capture
  const origOverflow = el.style.overflow;
  const origMaxH = el.style.maxHeight;
  el.style.overflow = "visible";
  el.style.maxHeight = "none";

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#F8F7F4",
      logging: false,
      windowWidth: el.scrollWidth,
      windowHeight: el.scrollHeight,

      onclone: (clonedDoc: Document, clonedEl: HTMLElement) => {
        // ── Step 1: Remove all stylesheets from the cloned document ──
        // This prevents html2canvas from parsing raw CSS that contains oklch.
        clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach(n => n.remove());

        // ── Step 2: Inject a minimal reset style with safe (non-oklch) colors ──
        // This ensures html, body, and any element html2canvas inspects
        // outside our target subtree has parseable color values.
        const safeReset = clonedDoc.createElement("style");
        safeReset.textContent = `
          *, *::before, *::after, html, body {
            color: #1B2A4A !important;
            background-color: transparent !important;
            border-color: #E5E7EB !important;
            outline-color: #E5E7EB !important;
            text-decoration-color: currentColor !important;
            caret-color: auto !important;
            accent-color: auto !important;
            column-rule-color: #E5E7EB !important;
          }
          body { background-color: #F8F7F4 !important; }
        `;
        clonedDoc.head.appendChild(safeReset);

        // ── Step 3: Inline computed styles from the ORIGINAL elements ──
        // onto the CLONED elements, converting oklch → rgb as needed.
        // This overrides the reset above for the actual content.
        const origNodes = [el, ...Array.from(el.querySelectorAll("*"))] as Element[];
        const cloneNodes = [clonedEl, ...Array.from(clonedEl.querySelectorAll("*"))] as HTMLElement[];

        for (let i = 0; i < origNodes.length && i < cloneNodes.length; i++) {
          const computed = window.getComputedStyle(origNodes[i]);
          const target = cloneNodes[i];

          // Build a single cssText string for performance
          const parts: string[] = [];
          for (let j = 0; j < computed.length; j++) {
            const prop = computed[j];
            // Skip CSS custom properties (--xxx) — they may contain oklch
            // and are not needed once we inline all resolved values.
            if (prop.startsWith("--")) continue;
            let val = computed.getPropertyValue(prop);
            // Convert oklch/oklab values to safe rgb/hex
            if (val.includes("oklch") || val.includes("oklab")) {
              val = resolveToRgb(val);
            }
            parts.push(`${prop}:${val}`);
          }
          target.style.cssText = parts.join(";");
        }
      },
    });

    const imgData = canvas.toDataURL("image/png");

    // A4 dimensions in mm
    const pageW = 210;
    const pageH = 297;
    const margin = 10;
    const contentW = pageW - margin * 2;

    // Scale canvas to fit page width
    const ratio = canvas.height / canvas.width;
    const contentH = contentW * ratio;

    const pdf = new jsPDF("p", "mm", "a4");
    const usableH = pageH - margin * 2;

    if (contentH <= usableH) {
      pdf.addImage(imgData, "PNG", margin, margin, contentW, contentH);
    } else {
      // Multi-page: slice the canvas into page-height chunks
      const totalPages = Math.ceil(contentH / usableH);
      for (let page = 0; page < totalPages; page++) {
        if (page > 0) pdf.addPage();

        const sliceY = page * (canvas.height / totalPages);
        const sliceH = canvas.height / totalPages;

        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = Math.ceil(sliceH);
        const ctx = sliceCanvas.getContext("2d")!;
        ctx.drawImage(
          canvas,
          0, sliceY, canvas.width, sliceH,
          0, 0, canvas.width, sliceH,
        );

        const sliceImg = sliceCanvas.toDataURL("image/png");
        const sliceRatio = sliceH / canvas.width;
        const drawH = contentW * sliceRatio;
        pdf.addImage(sliceImg, "PNG", margin, margin, contentW, drawH);
      }
    }

    const today = new Date().toISOString().slice(0, 10);
    const safeName = companyName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Diagnostic";
    pdf.save(`SAM_Summary_${safeName}_${today}.pdf`);
  } finally {
    el.style.overflow = origOverflow;
    el.style.maxHeight = origMaxH;
  }
}