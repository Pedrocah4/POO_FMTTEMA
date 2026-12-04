# DESIGN.md — Sistema de Design Oficial da FMTTEMA

> **Fonte única de verdade visual e de UX** para a plataforma da **Federação de Muaythai Tradicional do Estado do Maranhão (FMTTEMA)**.
> Inspirado no padrão `awesome-design-md` e alinhado às regras de `taste-skill` e `web-design-guidelines`.

---

## 1. Princípio Estético & Direção de Arte

- **Identidade:** Institucional esportiva oficial do Estado do Maranhão — clara, confiável, legível e sóbria, sem aparência de template genérico.
- **Um único sistema visual:** Todas as páginas (Vitrine Pública, Login, Auto-Cadastro, Painel Restrito e telas de erro/carregamento) compartilham o **tema claro institucional** (`#F4F4F5` + superfícies `#FFFFFF`), reservando o Azul Marinho (`#002868`) para estrutura/autoridade e o Vermelho (`#D91C22`) para ações primárias críticas e destaques esportivos.
- **Conteúdo real primeiro:** Nunca exibir métricas estáticas ou placeholders decorativos onde houver dado real disponível na API (`/api/publico/*`, `/api/dashboard/resumo`).
- **Sem "sopa de badges":** Limitar pílulas arredondadas (`rounded-full`) a indicadores de status reais (`PAGO`, `PENDENTE`, `ATIVO`, `CONFIRMADO`). Evitar pílulas meramente decorativas empilhadas em cabeçalhos.

---

## 2. Paleta de Cores (Tokens Tailwind v3.4)

Definidos em [`frontend/tailwind.config.js`](frontend/tailwind.config.js):

| Token | Hex | Uso Obrigatório |
| :--- | :--- | :--- |
| `fmt-blue` | `#002868` | Cabeçalhos (`Navbar`, `Sidebar`), títulos principais (`h1`/`h2`), foco de inputs, botões institucionais e Corner Azul. |
| `fmt-blue-hover` | `#001e4e` | Estado `:hover` de botões e itens ativos sobre fundo azul. |
| `fmt-blue-light` | `#e8edf6` | Superfícies suaves de destaque institucional e badges de categoria. |
| `fmt-red` | `#D91C22` | Ação primária de destaque (`Entrar`, `Sair`, `Homologar Súmula`), borda institucional do cabeçalho, alertas críticos e Corner Vermelho. |
| `fmt-red-hover` | `#b51419` | Estado `:hover` de ações vermelhas. |
| `fmt-red-light` | `#fde8e9` | Fundo suave de alertas críticos e badges de perfil/erro. |
| `fmt-light` | `#F4F4F5` | Fundo global da aplicação (`<body>` e layouts públicos). |
| `fmt-dark` | `#111111` | Texto principal de alto contraste. |

### Cores Semânticas de Status
- **Sucesso / Regularizado (`PAGO`, `ATIVO`, `CONFIRMADO`):** `bg-emerald-50` / `bg-emerald-100`, `text-emerald-800`, `border-emerald-300`.
- **Atenção / Pendente (`PENDENTE`, `PENDENTE_APROVACAO`):** `bg-amber-50` / `bg-amber-100`, `text-amber-800`, `border-amber-300`.
- **Erro / Bloqueio / Recusa (`RECUSADO`, `REJEITADO`, erro 4xx):** `bg-red-50`, `text-red-800`, `border-red-200`.
- **Proibido:** Violeta/lavanda como cor de destaque institucional (manter `purple-*` restrito apenas à diferenciação de ícone/badge do tipo `ACADEMIA`, se necessário, ou migrar para `fmt-blue-light`).

---

## 3. Tipografia & Alinhamento Numérico

Carregadas via Google Fonts em [`frontend/index.html`](frontend/index.html):

| Papel | Família | Peso | Classe Tailwind |
| :--- | :--- | :--- | :--- |
| **Títulos (`h1`–`h3`)** | `Montserrat` | `700`–`800` | `font-heading font-extrabold tracking-tight` |
| **Subtítulos / Botões CTA** | `Montserrat` | `600`–`700` | `font-heading font-bold` |
| **Corpo / Tabelas / Forms** | `Inter` | `400`–`600` | `font-sans` |
| **Códigos / CPF / IDs / Cartel** | Monospace | `500`–`700` | `font-mono tabular-nums` |

### Regras Tipográficas
- Aplicar `text-wrap: balance` em títulos de destaque (`h1`, `h2` de Hero).
- Aplicar **`tabular-nums`** em **todas** as colunas numéricas, KPIs, valores monetários (`R$`), posições de ranking, pesos (`kg`) e cartéis (`V-D-E`).
- Usar reticências tipográficas `…` em estados de carregamento (`"Carregando…"`, `"Salvando…"`, `"Autenticando…"`), nunca três pontos `...`.

---

## 4. Restrições Técnicas (Tailwind CSS v3.4.19)

> ⚠️ **Regra Crítica:** O projeto utiliza **Tailwind CSS `3.4.19`** sem o plugin `tailwindcss-animate`.

- **NUNCA usar classes exclusivas do Tailwind v4:**
  - ~~`shadow-xs`~~ → usar `shadow-sm` ou `shadow-card` / `shadow-institutional`.
  - ~~`backdrop-blur-xs`~~ → usar `backdrop-blur-sm`.
- **NUNCA usar classes de plugins não instalados:**
  - ~~`animate-in`~~, ~~`fade-in`~~, ~~`zoom-in-95`~~ → usar apenas animações declaradas em `index.css` / `tailwind.config.js` (ex: `animate-fade-in`, `animate-zoom-in`).
- **Transições explícitas:** Evitar `transition-all`. Especificar a propriedade: `transition-colors`, `transition-transform`, `transition-shadow` ou `transition-opacity`.
- **Movimento reduzido:** Toda animação e transição deve respeitar `@media (prefers-reduced-motion: reduce)` em [`frontend/src/index.css`](frontend/src/index.css).

---

## 5. Padrões de Componentes

### 5.1. Botões
- **Primário Institucional:** `bg-fmt-blue hover:bg-fmt-blue-hover text-white font-heading font-bold text-xs rounded-lg px-4 py-2.5 shadow-sm transition-colors`
- **Primário de Destaque / Ação Crítica:** `bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-xs rounded-lg px-4 py-2.5 shadow-sm transition-colors`
- **Secundário / Cancelar:** `bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs rounded-lg px-4 py-2 transition-colors`
- **Botões somente com ícone:** Sempre incluir `type="button"`, `aria-label` descritivo e área de toque adequada (mín. `p-2`).

### 5.2. Cards & Superfícies
- Superfície padrão: `bg-white rounded-xl border border-slate-200/90 shadow-sm`.
- Espaçamento interno: `p-6` (ou `p-6 sm:p-8` em painéis principais).
- Profundidade máxima de caixas aninhadas: **2 níveis** (card principal → bloco interno de resumo).

### 5.3. Modais (`Modal*.jsx`)
Todo modal da aplicação DEVE seguir esta anatomia:
1. Backdrop: `fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overscroll-contain`
2. Container: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="..."`, `bg-white rounded-2xl shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto`
3. Fechamento por teclado: `useEffect` escutando tecla `Escape` (quando não estiver salvando).
4. Botão de fechar no cabeçalho com `aria-label="Fechar modal"`.

### 5.4. Formulários & Acessibilidade
- Todo `<input>`, `<select>` e `<textarea>` deve possuir `id` vinculado a um `<label htmlFor="...">` clicável.
- Usar `autoComplete` adequado (`email`, `current-password`, `new-password`, `name`, `tel`), `spellCheck={false}` em e-mails/CPFs e `inputMode="numeric"` / `"decimal"` em campos numéricos.
- Foco visível obrigatório: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:ring-offset-1`.
- Nunca usar `<div onClick>` para escolhas interativas; usar `<button type="button">` (com `aria-pressed`) ou `<input type="radio">`.

### 5.5. Feedbacks, Toasts & Empty States
- Toasts e mensagens de status devem ter `role="status"` e `aria-live="polite"` (ou `role="alert"` para erros críticos).
- Nenhum componente deve retornar `null` silenciosamente quando uma lista estiver vazia — sempre exibir um *Empty State* ilustrado com ícone Lucide, título claro e orientação de próximo passo.
- Nunca usar `window.alert()` ou `window.confirm()`.

---

## 6. Escala de Graduações (Kruang / Prajied)

Manter consistência com `CORES_KRUANG` em [`ModalEditarCartel.jsx`](frontend/src/components/ModalEditarCartel.jsx):  
`Branco` → `Branco e Amarelo` → `Amarelo` → `Amarelo e Verde` → `Verde` → `Verde e Azul` → `Azul` → `Azul e Vermelho` → `Vermelho` → `Vermelho e Branco` → `Preto` → `Preto e Branco`.
