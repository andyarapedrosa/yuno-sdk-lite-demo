# Yuno SDK Lite Demo Generator — Claude Code skill

A Claude Code skill that generates presales-grade interactive HTML demos of any merchant's checkout integrated with **Yuno SDK Lite** — replicating the merchant's real UI with pixel fidelity.

> **Status:** This is a personal share while [PR #92](https://github.com/yuno-payments/yuno-claude-plugin/pull/92) is under review. Once merged into the `yuno-claude-plugin`, you'll get this skill automatically via `claude plugin update yuno`.

## Install (30 seconds)

```bash
git clone https://github.com/andyarapedrosa/yuno-sdk-lite-demo.git \
  ~/.claude/skills/yuno-sdk-lite-demo
```

That's it. Open a new Claude Code session and trigger with:

```
> Cria uma demo Yuno SDK Lite pro merchant <NOME>
> Create a presales demo for merchant X covering BR, AR, UY
> Demo SDK Lite for Cinépolis mobile
```

## What the skill does

The skill acts as an **expert front-end designer**:

1. Asks the platform (web / mobile)
2. Asks for screenshots of the merchant's real PAYMENT step (multimodal — reads the images directly)
3. Asks interactively about merchant pain points (multi-select)
4. Maps each pain to a Yuno capability grounded in real Yuno docs
5. Generates a fully responsive HTML demo with:
   - Pixel-fidelity merchant chrome (header, nav, search, etc.)
   - 3 country variants (e.g. BR / AR / UY)
   - Yuno SDK Lite payment form embedded into the merchant's checkout
   - Iterative flow: click `FINALIZAR PEDIDO` → spinner → 3DS / PIX QR → success
   - Solutions-only recommendations section (4 cards, docs-linked)
   - 10-step SDK walkthrough with Request/Response tabs

Output goes to `~/DEMOS/<merchant>/index.html`.

## Reference templates included

- `reference/cinepolis-index.html` — mobile reference (3 phones, dark theme)
- `reference/renner-web-index.html` — web reference (3 country tabs, light theme, Renner-style 3-col checkout)

## What's in here

```
yuno-sdk-lite-demo/
├── SKILL.md                # canonical brain (4 core directives + workflow)
├── README.md               # this file
├── ADJUSTMENTS.md          # iteration history
├── data/
│   ├── steps.json          # 10 SDK walkthrough steps
│   ├── payment-methods.json # 19 methods
│   └── countries.json      # 9 country presets
└── reference/
    ├── cinepolis-index.html (mobile baseline)
    ├── cinepolis-sdk-integration.js
    ├── renner-web-index.html (web baseline)
    └── renner-web-VISUAL_BRIEF-example.md
```

## After PR #92 merges

Once the PR is merged into `yuno-claude-plugin`, you can clean up this personal copy:

```bash
rm -rf ~/.claude/skills/yuno-sdk-lite-demo
claude plugin update yuno   # now uses the plugin's version (skill name changes to `sdk-lite-demo` without prefix)
```

## License

Internal Yuno tooling. Distribution within Yuno is fine; please don't share externally without checking with the AI team.
