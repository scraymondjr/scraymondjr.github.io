// Client-side rendering for mermaid diagrams in posts.
// See src/components/Mermaid.astro for how this is included.

const pres = Array.from(document.querySelectorAll('pre[data-language="mermaid"]'));
const blocks = pres.map((pre) => {
  return { pre: pre, source: pre.textContent || "" };
});

if (blocks.length > 0) {
  const mermaidModule = await import("mermaid");
  const mermaid = mermaidModule.default;
  let counter = 0;

  const currentTheme = () =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "neutral";

  async function renderAll() {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: currentTheme(),
      fontFamily: "inherit",
    });
    for (const block of blocks) {
      try {
        const id = "mermaid-diagram-" + counter++;
        const { svg } = await mermaid.render(id, block.source);
        let figure = block.pre.nextElementSibling;
        if (!figure || !figure.classList.contains("mermaid-diagram")) {
          figure = document.createElement("figure");
          figure.className = "mermaid-diagram";
          block.pre.after(figure);
        }
        figure.innerHTML = svg;
        block.pre.hidden = true;
      } catch (error) {
        // Leave the source visible if a diagram does not parse.
        block.pre.hidden = false;
        console.error("Mermaid diagram failed to render", error);
      }
    }
  }

  await renderAll();

  let lastTheme = currentTheme();
  new MutationObserver(() => {
    const theme = currentTheme();
    if (theme !== lastTheme) {
      lastTheme = theme;
      void renderAll();
    }
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}
