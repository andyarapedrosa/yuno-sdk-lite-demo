# VISUAL_BRIEF — Lojas Renner (web)

Extracted from 5 screenshots provided on 2026-05-22:
1. Checkout identification page — bottom (form fields + CONTINUAR + right sidebar)
2. Checkout identification page — top (logo + step header + form + sidebar)
3. Cart page (MINHA SACOLA) — full layout with product row + sidebar with FINALIZAR COMPRA
4. Product detail page (Kérastase shampoo) — full nav + product gallery + buy box
5. Offers listing page (OFERTAS - ATÉ 70% OFF) — nav + filter + product grid

---

## Palette

| Token | Hex | Where it shows up |
|---|---|---|
| `--brand-red` | `#E2001A` | Renner logo, primary CTA (FINALIZAR COMPRA, ADICIONAR À SACOLA), discount badges (-15%), red links (Época Cosméticos), highlighted text ("R$ 96,79 Aproveite!") |
| `--brand-red-darker` | `#B8001F` | Hover states, deeper accent (suggested) |
| `--black` | `#000000` | Top promo bar, secondary CTA (CONTINUAR, OK), step header active state, primary text |
| `--dark-gray` | `#3A3A3A` | Step header "next" state (ENTREGA) |
| `--light-gray-bg` | `#E8E8E8` | Sidebar background, preferences box, "PAGAMENTO" step (inactive) |
| `--lighter-gray` | `#F5F5F5` | Search input background, sub-banner |
| `--field-line` | `#000000` | Single underline border under form inputs |
| `--struck-price` | `#999999` | "De R$ 633,80" struck-through prices |
| `--white` | `#FFFFFF` | Primary page background |
| `--info-blue` | `#E8F4FD` | "Olá! Produtos na sacola..." info banner background |
| `--info-blue-dot` | `#2196F3` | Info icon |

**Key:** Renner is essentially **monochrome (B&W) + ONE brand red accent**. No secondary brand colors. This is the opposite of Cinépolis (deep navy + blue + multiple accents).

---

## Typography

- **Family:** Looks like a humanist sans-serif. Possibly **Asap**, **Source Sans**, or Renner's custom — choose `'Helvetica Neue', Arial, sans-serif` as safe substitute (Inter looks too geometric for this brand).
- **Weights observed:** 400 (regular body), 500 (medium labels), 700 (bold totals, CTAs)
- **Italic** used for placeholder/field labels (`*nome`, `*sobrenome`)
- **ALL CAPS** for headers: `RESUMO DA COMPRA`, `MINHA SACOLA`, `IDENTIFICAÇÃO`, `FINALIZAR COMPRA`, `ADICIONAR À SACOLA`
- Letter-spacing slightly increased on uppercase elements (`letter-spacing: 0.5px` to `1px`)

---

## Layout patterns

### 1. Global page header (screenshots 4-5)
- **Top promo strip:** black background, white centered text — "Seleção com 3 = 30% OFF* extra"
- **Brand switcher tabs:** RENNER (active) | ASHUA | repassa — small folded-tab style
- **Utility bar:** Cartão-presente · Pagamento · Lojas · Atendimento · Blog · Sustentabilidade · Compre pelo Whatsapp · Cartões Renner (8 inline links with tiny icons above)
- **Main header row:** Logo (left) + Search bar (centered, large, rounded with camera icon) + "Entre ou cadastre-se" + heart + bag icons (right)
- **Category nav:** 15 horizontal text links, even-spaced, no borders — Ofertas, Novidades, Feminino, Masculino, Infantil, Beleza, Básicos, Jeans, Acessórios, Calçados, Esportivo, Moda Praia, Moda Íntima, Lojas Parceiras, Ashua
- **Coupon strip:** Light gray bar — "Use o cupom PRIMEIRA10 e ganhe 10% OFF" + dashed-bordered PRIMEIRA10 chip with copy icon

### 2. Checkout layout (screenshots 1-3)
- **2-column layout:** Wide form area (left, ~70%) + sticky sidebar (right, ~30% — fixed width ~340px)
- **Logo top-left** (smaller version of homepage logo)
- **"Site Seguro"** indicator with padlock icon top-right of sidebar
- **Step indicator (identification view):** 3 chevron tabs with arrow tips
  - Black (active) → IDENTIFICAÇÃO
  - Dark gray → ENTREGA
  - Light gray → PAGAMENTO
- **Section header text:** "POR FAVOR INFORME OS DADOS A SEGUIR PARA COMPLETAR SEU CADASTRO" — centered, ALL CAPS
- **Required note:** "*preenchimento obrigatórios" — small italic, brand red color
- **Right sidebar contents:** RESUMO DA COMPRA → Subtotal → Cupom (+ expand) → Desconto → Total (in dark gray box with bag icon)

### 3. Cart layout (screenshot 3)
- Header: logo + "EM CASO DE DÚVIDAS NA COMPRA LIGUE 3004-5030" centered + Site Seguro right
- Page title: "MINHA SACOLA (1)" — ALL CAPS, large
- **Black banners:**
  - "ENTREGAR PARA: DIGITE SEU CEP" — with location pin icon
  - "FRETE GRÁTIS* Para modalidade Retire na Loja" — with truck icon
  - "PARA GARANTIR, COMPLETE O SEU PEDIDO" — with shopping bag icon
- **Info banner:** Light blue background, blue dot icon, "Olá! Produtos na sacola não ficam reservados..."
- **Cart table:** 4 cols (PRODUTO | CARACTERÍSTICAS | QUANTIDADE | TOTAL) — column headers ALL CAPS, small
- **Product row:** image (110×110), title, "Vendido e Entregue por <Marca>" link (red), tamanho dropdown, qty stepper "- 1 +", struck price + bold current price, × close icon
- **Sidebar (cart variant):** Cupom de desconto input + black OK button → Subtotal → Descontos (red) → Cupom → Total do pedido (large) → "10X de R$ X sem juros no Cartão Renner" (small gray) → CTA red "FINALIZAR COMPRA" → CTA white-bordered "CONTINUAR COMPRANDO"
- **Highlight text above CTA:** "Finalize agora sua compra para economizar R$ X. Aproveite!" — in red

### 4. Product detail (screenshot 4)
- Breadcrumb: tiny CAPS, gray text, separator "-"
- Product gallery: thumbnails column left, large image center with rotating arrows < >
- Buy box right: title, rating, código, "De R$ X" struck → "por R$ Y" bold → "- 15%" red badge → "10x de R$ Z sem juros no Cartão Renner" → Tamanho selector (single tile "250ml" with dark border) → "Vendido e Entregue por Época Cosméticos" → Heart button (large round outline) + "ADICIONAR À SACOLA" red CTA

### 5. Listings (screenshot 5)
- Page title left + count next to it ("OFERTAS - ATÉ 70% OFF  94127 produtos")
- "FILTRAR E ORDENAR" button right (light bg, icon + text, sharp corners)
- Category sub-tabs: FEMININO | MASCULINO | INFANTIL — pill-shaped, sharp corners with rounded ends
- Product grid: card with heart top-left, discount % text top-left, product image centered, no card border

---

## CTA patterns

| Type | Style | Examples |
|---|---|---|
| Primary | Red `#E2001A` solid, white text, ALL CAPS bold, slight rounded corners (~2-3px), full-width or wide | FINALIZAR COMPRA, ADICIONAR À SACOLA |
| Secondary (dark) | Black solid, white text, ALL CAPS bold, ~2-3px corners | CONTINUAR, OK (cupom) |
| Tertiary | White background, dark border (1.5px), dark text, ALL CAPS bold | CONTINUAR COMPRANDO |
| Quaternary | White bg with dashed border, dark text | PRIMEIRA10 chip |

**No rounded pills**. Renner uses **sharp-cornered rectangles**. This is opposite of Cinépolis (which used `border-radius: 16px` rounded everywhere).

---

## Form fields

**Underline style, NOT boxed:**
- No border-box around inputs
- Single border-bottom line `1.5px solid #000`
- Icon to the LEFT of input (envelope, fingerprint, person, calendar, phone)
- Label is **italic** with red asterisk for required fields (`*e-mail`, `*nome`, `*CPF`)
- Placeholder text inherits italic style
- No padding box — fields look minimalist, low-chrome

This is **very distinctive** vs Cinépolis (which used rounded boxed fields `border-radius: 10px` with dark gray fill).

---

## UI quirks (distinctive)

1. **Chevron step header** with right-pointing arrow tips on the active boundary
2. **Multi-brand switcher** at top (RENNER / ASHUA / repassa) with brand-styled tabs
3. **Discount badge** is **sharp red rectangle** with "- X%" white text (not pill)
4. **Heart button** is a **large round outline circle**, oversized — sits next to ADD TO BAG CTA
5. **Black promo banners** with white text + outlined icon inside cart
6. **Site Seguro** badge with padlock icon — appears top-right consistently
7. **"10x de R$ X sem juros no Cartão Renner"** is a recurring trust signal (parcelamento)
8. **"Vendido e Entregue por <Marca>"** marketplace pattern — partner brand name highlighted in red

---

## Deltas vs Cinépolis reference

| Element | Cinépolis | Renner | Delta |
|---|---|---|---|
| Bg / theme | Dark `#080F1C` | White `#FFFFFF` | **INVERT to light theme** |
| Accent palette | Multi (deep navy + blue + green + red) | Mono (B&W + 1 red) | Drop Cinépolis blues; keep only red |
| Rounded corners | 16-50px (pill/rounded) | 0-3px (sharp) | **Reduce all radii** |
| Typography | Inter geometric | Humanist sans (Helvetica-like) | Swap font family |
| CTA shape | Rounded pill, brand color | Sharp rectangle, red | Square the CTAs |
| Form fields | Boxed dark gray | Underlined minimal | **Rewrite form styling** |
| Header | Centered pill logo | Logo + nav + search + utility bar | **Build full top-nav** |
| Hero | Phone shell w/ dark blurred poster | Browser viewport w/ white product photo | **New container shell** |
| Product hero | Movie poster filter | Clean centered product on white | Different treatment |
| Sidebar | None (totals inline in phone) | Sticky right-column order summary | **New layout column** |

**Net: this is a substantial rebuild, not an adapt.** The Cinépolis reference has near-zero shared structure with Renner web.

---

## UPDATE 2026-05-22 · Screenshot #6 — REAL payment step

A 6th screenshot showing the actual `PAGAMENTO` step (not the identification step from screenshot #2) revealed structural differences:

### Layout: **3 columns** in the main area (not 2)
1. **Left recap column (~25%)** — sticky summary of completed steps
   - email, full name, phone
   - "Entrega 1 de 1 / Normal / A partir de 4 dias úteis"
   - Full address block (Avenida..., CEP, City - State)
   - **"Alterar"** link (underlined, dark)
2. **Method list column (~25%)** — vertical list with inline icons
   - Each row: icon (small, custom per method) + name (left-aligned)
   - NO radio circles, NO logos cluster on right, NO subtitles
   - Methods visible: Cartão Renner, PIX, Cartão de crédito, Meu Cartão, Cartão-Presente, Cartão Virtual de Débito Caixa, Click To Pay
3. **Center stage (~50%)** — placeholder text "ESCOLHA A FORMA DE PAGAMENTO" until a method is clicked
   - When method clicked → SDK Lite form renders here

### Step header — distinctly different
- IDENTIFICAÇÃO: light gray bg `#E0E0E0`, dark text, with `✓` checkmark prefix, narrow width
- ENTREGA: dark gray bg `#555`, white text, with `✓` checkmark prefix, narrow width
- PAGAMENTO: **solid black `#000`**, white text, NO arrow chevron tip (occupies full remaining width)
- Chevron arrows point right between the cells (not solid colored corners)

### Sidebar (right) details I missed
- **Frete** row has its own block with badge:
  - Label "Frete" + below "ENTREGA 1 DE 1 / Normal"
  - **Red rounded badge "GRÁTIS"** on right (sharp red `#E2001A`, white text, ~6-10px padding, slight border-radius)
- Total row has bag icon `🛍` to the left of "Total"

### Implication for skill workflow
**Critical lesson:** the skill MUST request a screenshot of the specific step being demoed (PAGAMENTO), not just any checkout screen. Cart screen and identification screen have completely different layouts. Going forward, Step 0b should specify: "Mandatory: screenshot of the PAYMENT step specifically."

---

## Recommended demo composition (web)

Since 3 phones side-by-side don't translate to web (each viewport is too wide), and the merchant value-prop is "same SDK across countries", suggest:

**Option A — Single-viewport storytelling (Recommended):**
- One large Renner-styled checkout page showing the BR flow (~85% of viewport)
- Yuno SDK Lite payment form embedded INSIDE the existing "PAGAMENTO" step of the chevron header
- Below the checkout: the same walkthrough section (10-step) from the Cinépolis template, restyled for light theme

**Option B — 3 tabs at top:**
- Tabs: Brasil | Argentina | Colombia (switching the entire viewport content)
- Each tab loads the localized checkout view
- Lower fidelity per country but proves multi-country story

**Option C — 3 mini-viewports side-by-side (BR/AR/CO):**
- Like the mobile version but with browser chrome instead of phone shells
- Each ~600px wide — readable but cramped
- Best for sales demos showing "look, same SDK, 3 markets"

**Default to Option A** unless user requests otherwise.
