// Prévia do cardápio com pedidos (Pedido Certo · Boost TI). Tudo roda no navegador:
// o pedido fica salvo neste aparelho (localStorage) só para o painel de demonstração mostrar.
(() => {
  const L = window.LOJA;
  const CATS = window.CATEGORIAS;
  const $ = (s, el = document) => el.querySelector(s);
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const KEY_CART = "pc_julie_cart";
  const KEY_ORDERS = "pc_demo_orders_julie";
  const allItems = CATS.flatMap((c) => c.itens);
  const byId = (id) => allItems.find((i) => i.id === id);

  const KEY_CFG = "pc_julie_cfg";
  const cfg = () => load(KEY_CFG, { pix: true, cartao: true, retirada: true, esgotados: [] });
  const esgotado = (id) => cfg().esgotados.includes(id);
  let cart = load(KEY_CART, []);
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }
  function save() { localStorage.setItem(KEY_CART, JSON.stringify(cart)); renderBar(); }

  // ---------- regras de horário ----------
  const now = () => new Date();
  const minutesOf = (d) => d.getHours() * 60 + d.getMinutes();
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtDay = (d) => `${DIAS[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  const prontaAberta = () => L.prontaDias.includes(now().getDay()) && minutesOf(now()) >= L.prontaInicio && minutesOf(now()) < L.prontaFim;
  function proximosDiasPronta(n = 4) {
    const out = [];
    for (let i = 0; out.length < n && i < 14; i++) {
      const d = addDays(now(), i);
      if (!L.prontaDias.includes(d.getDay())) continue;
      if (i === 0 && minutesOf(now()) >= L.prontaFim) continue;
      out.push(d);
    }
    return out;
  }
  const minEncomenda = () => addDays(now(), L.encomendaDiasMin);

  function renderStatus() {
    const s = $("#status");
    const prox = proximosDiasPronta(1)[0];
    const pronta = prontaAberta()
      ? `<span class="chip open">Pronta entrega aberta até 16h</span>`
      : `<span class="chip closed">Pronta entrega: ${prox ? (ymd(prox) === ymd(now()) ? "hoje" : DIAS[prox.getDay()]) + " às 14h" : "consulte"}</span>`;
    s.innerHTML = `${pronta}<span class="chip">Encomendas abertas · a partir de ${fmtDay(minEncomenda())}</span>`;
  }

  // ---------- cardápio ----------
  function priceFrom(item) {
    if (item.consulta) return "Sob consulta";
    const g = (item.grupos || []).find((x) => x.tipo === "one" && x.opcoes.some((o) => o.price));
    if (!g) return brl(item.price);
    const ps = g.opcoes.map((o) => o.price).filter(Boolean);
    const mn = Math.min(...ps), mx = Math.max(...ps);
    return mn === mx ? brl(mn) : `a partir de ${brl(mn)}`;
  }
  const unitTxt = (item) => (item.unidade === "cento" ? " / cento" : "");

  function renderMenu() {
    $("#tabs").innerHTML = [`<a href="#festa">Planeje sua festa</a>`, ...CATS.map((c) => `<a href="#cat-${c.id}">${esc(c.nome)}</a>`)].join("");
    const cats = CATS.map((c) => `
      <section class="cat" id="cat-${c.id}">
        <h2>${esc(c.nome)}</h2>
        <p class="note">${c.itens[0].kind === "encomenda" ? `<b>Encomenda:</b> mínimo de ${L.encomendaDiasMin} dias de antecedência e sinal de ${L.sinalPct}%. ` : ""}${esc(c.nota.replace(/^Encomenda com 3 dias de antecedência ?·? ?/, ""))}</p>
        <div class="grid">${c.itens.map(card).join("")}</div>
      </section>`).join("");
    $("#menu").innerHTML = planner() + cats;
    observeTabs();
  }
  function card(item) {
    const tag = item.kind === "encomenda" ? `<span class="tag enc">Encomenda</span>` : `<span class="tag">Pronta entrega</span>`;
    const off = esgotado(item.id);
    return `<button class="card ${item.img ? "" : "noimg"} ${item.destaque ? "featured" : ""}" ${off ? 'disabled style="opacity:.55;cursor:not-allowed"' : `data-item="${item.id}"`}>
      <div><h3>${esc(item.nome)}</h3><p>${esc(item.desc || "")}</p>
      <div class="price">${priceFrom(item)}${unitTxt(item)} ${off ? '<span class="tag enc">Esgotado hoje</span>' : tag}</div></div>
      ${item.img ? `<img src="${item.img}" alt="${esc(item.nome)}" loading="lazy" width="112" height="112">` : ""}
    </button>`;
  }
  function observeTabs() {
    const links = [...document.querySelectorAll("#tabs a")];
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("#menu section, #festa").forEach((s) => io.observe(s));
  }

  // ---------- planejador de festa ----------
  // Tamanhos e rendimento da tabela da Julie; docinhos: sugestão de 4 por convidado (ajustável na conversa).
  const BOLOS = [
    { cm: 10, min: 1, max: 7 }, { cm: 15, min: 13, max: 15 }, { cm: 20, min: 20, max: 24 }, { cm: 25, min: 32, max: 38 }, { cm: 30, min: 52, max: 56 },
  ];
  function planner() {
    return `<section class="planner" id="festa">
      <h2>Vai fazer uma festa?</h2>
      <p>Diga quantos convidados vêm e a gente sugere o tamanho do bolo e a quantidade de docinhos.</p>
      <div class="planner-row">
        <input class="input" id="convidados" type="number" min="1" max="300" inputmode="numeric" placeholder="Ex.: 30" aria-label="Número de convidados">
        <button class="btn small" id="planejar" type="button">Calcular</button>
      </div>
      <div class="plan-out" id="planOut"></div>
    </section>`;
  }
  function planejar() {
    const n = Math.round(Number($("#convidados").value));
    const out = $("#planOut");
    if (!n || n < 1) { out.innerHTML = `<p class="err">Digite quantos convidados.</p>`; return; }
    const bolo = BOLOS.find((b) => b.max >= n);
    const docinhos = Math.max(100, Math.ceil((n * 4) / 100) * 100);
    const boloTxt = bolo
      ? `Bolo de <b>${bolo.cm} cm</b> (rende ${bolo.min === 1 ? "até" : `${bolo.min} a`} ${bolo.max} fatias)`
      : `Para ${n} convidados: <b>2 bolos</b> ou um bolo sob medida (fale com a Julie)`;
    out.innerHTML = `
      <div class="sug"><span>${boloTxt}</span>${bolo ? `<button class="btn small" data-item="bolo" data-tam="${bolo.cm}">Montar o bolo</button>` : ""}</div>
      <div class="sug"><span>Cerca de <b>${docinhos} docinhos</b> (${docinhos / 100} ${docinhos === 100 ? "cento" : "centos"}), uns 4 por convidado</span><a class="btn small ghost" href="#cat-docinhos">Ver docinhos</a></div>
      <p class="note" style="margin:0;font-size:12.5px;color:var(--muted)">Sugestão para ajudar a escolher. A quantidade final você combina com a Julie.</p>`;
  }

  // ---------- item ----------
  function openItem(id, preset = {}) {
    const item = byId(id);
    if (!item || esgotado(id)) return;
    const rules = item.kind === "encomenda"
      ? `<div class="notice warn"><b>Encomenda</b><ul>
          <li>Peça com no mínimo ${L.encomendaDiasMin} dias de antecedência (a partir de ${fmtDay(minEncomenda())}).</li>
          <li>Produzida após o sinal de ${L.sinalPct}% do valor. <b style="display:inline">O sinal não é devolvido em caso de desistência.</b></li>
          <li>Sabores e decorações são combinados com você, um a um.</li>
          ${item.unidade === "cento" ? "<li>10, 25 ou 50 unidades: preço sob consulta.</li>" : ""}
        </ul></div>`
      : `<div class="notice"><b>Pronta entrega</b>Segunda, quarta, sábado e domingo, das 14h às 16h. Retirada no Centro ou Uber solicitado por você.</div>`;
    if (item.consulta) {
      sheet(`${item.img ? `<img class="sheet-img" src="${item.img}" alt="">` : ""}<div class="sheet-content">
        <h2 id="sheetTitle">${esc(item.nome)}</h2><p class="desc">${esc(item.desc)}</p>${rules}
        <a class="btn block" style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="https://api.whatsapp.com/send?phone=55${L.whatsapp}&text=${encodeURIComponent("Olá! Quero saber preços e modelos de cupcakes.")}" target="_blank" rel="noopener">Consultar no WhatsApp</a></div>`);
      return;
    }
    const groups = (item.grupos || []).map((g) => groupHtml(g, preset)).join("");
    sheet(`${item.img ? `<img class="sheet-img" src="${item.img}" alt="">` : ""}
      <form class="sheet-content" id="itemForm">
        <h2 id="sheetTitle">${esc(item.nome)}</h2><p class="desc">${esc(item.desc || "")}</p>
        ${rules}
        ${groups}
        <label class="field">Observação <small>opcional · ex.: sem granulado, tema da festa, cores</small>
          <textarea class="input" name="obs" rows="2" maxlength="300"></textarea></label>
        <p class="err" id="itemErr" hidden></p>
        <div class="sheet-foot">
          <div class="stepper" aria-label="Quantidade"><button type="button" data-q="-1" aria-label="Menos">−</button><output id="qty">1</output><button type="button" data-q="1" aria-label="Mais">+</button></div>
          <button class="btn" type="submit" id="addBtn">Adicionar</button>
        </div>
      </form>`);
    const form = $("#itemForm");
    let qty = 1;
    const update = () => {
      const { unit } = readItem(item, form);
      $("#qty").textContent = qty;
      $("#addBtn").textContent = `Adicionar · ${brl(unit * qty)}`;
    };
    form.addEventListener("input", update);
    form.addEventListener("click", (e) => {
      const q = e.target.closest("[data-q]");
      if (q) { qty = Math.max(1, Math.min(50, qty + Number(q.dataset.q))); update(); }
      const c = e.target.closest("[data-c]");
      if (c) {
        const o = form.querySelector(`output[data-cv="${c.dataset.c}"]`);
        o.value = Math.max(0, Math.min(30, Number(o.value) + Number(c.dataset.d)));
        o.textContent = o.value;
        update();
      }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const r = readItem(item, form);
      if (r.error) { const er = $("#itemErr"); er.textContent = r.error; er.hidden = false; return; }
      cart.push({ id: item.id, nome: item.nome, kind: item.kind, qty, unit: r.unit, escolhas: r.escolhas, obs: form.obs.value.trim() });
      save();
      closeSheet();
      toast(`${item.nome} na sacola`);
    });
    update();
  }
  function groupHtml(g, preset) {
    const req = g.obrigatorio ? "<small>obrigatório</small>" : "<small>opcional</small>";
    if (g.tipo === "count") {
      return `<fieldset class="group"><legend>${esc(g.nome)} ${req}</legend><div class="opts">${g.opcoes.map((o, i) => `
        <div class="opt"><span class="n">${esc(o.nome)} <span class="p">+ ${brl(o.add)} cada</span></span>
        <span class="stepper"><button type="button" data-c="${g.id}-${i}" data-d="-1" aria-label="Menos">−</button><output data-cv="${g.id}-${i}" value="0">0</output><button type="button" data-c="${g.id}-${i}" data-d="1" aria-label="Mais">+</button></span></div>`).join("")}</div></fieldset>`;
    }
    const type = g.tipo === "one" ? "radio" : "checkbox";
    return `<fieldset class="group"><legend>${esc(g.nome)} ${g.tipo === "many" ? "<small>escolha um ou mais</small>" : req}</legend><div class="opts">${g.opcoes.map((o, i) => {
      const checked = preset.tam && g.id === "tamanho" && o.nome.startsWith(`${preset.tam} cm`) && o.nome.includes("chantilly") ? "checked" : "";
      const p = o.price ? brl(o.price) : o.add ? `+ ${brl(o.add)}` : "";
      return `<label class="opt"><input type="${type}" name="${g.id}" value="${i}" ${checked}><span class="n">${esc(o.nome)}</span>${p ? `<span class="p">${p}</span>` : ""}</label>`;
    }).join("")}</div></fieldset>`;
  }
  function readItem(item, form) {
    let unit = item.price || 0;
    const escolhas = [];
    let error = "";
    for (const g of item.grupos || []) {
      if (g.tipo === "count") {
        g.opcoes.forEach((o, i) => {
          const n = Number(form.querySelector(`output[data-cv="${g.id}-${i}"]`).value);
          if (n > 0) { unit += o.add * n; escolhas.push(`${n}× ${o.nome}`); }
        });
        continue;
      }
      const picked = [...form.querySelectorAll(`input[name="${g.id}"]:checked`)].map((x) => g.opcoes[Number(x.value)]);
      if (g.obrigatorio && !picked.length && !error) error = `Escolha: ${g.nome.toLowerCase()}.`;
      picked.forEach((o) => {
        if (o.price) unit = o.price;
        if (o.add) unit += o.add;
      });
      if (picked.length) escolhas.push(`${g.nome}: ${picked.map((o) => o.nome).join(", ")}`);
    }
    return { unit, escolhas, error };
  }

  // ---------- sacola e pedido ----------
  const total = () => cart.reduce((s, l) => s + l.unit * l.qty, 0);
  const hasEnc = () => cart.some((l) => l.kind === "encomenda");
  function renderBar() {
    const bar = $("#cartBar");
    const n = cart.reduce((s, l) => s + l.qty, 0);
    bar.hidden = !n;
    bar.innerHTML = `<span><span class="count">${n}</span>Ver sacola</span><span>${brl(total())}</span>`;
  }
  function openCart(err = "") {
    if (!cart.length) { closeSheet(); return; }
    const enc = hasEnc();
    const pronta = cart.some((l) => l.kind === "pronta");
    const sinal = enc ? Math.round(total() * L.sinalPct) / 100 : 0;
    const dias = proximosDiasPronta(4);
    const min = ymd(minEncomenda());
    sheet(`<form class="sheet-content" id="checkout" novalidate>
      <h2 id="sheetTitle">Sua sacola</h2>
      ${cart.map((l, i) => `<div class="line"><b>${l.qty}× ${esc(l.nome)}</b><span>${brl(l.unit * l.qty)}</span>
        ${l.escolhas.length || l.obs ? `<span class="opts-txt">${esc([...l.escolhas, l.obs && `Obs.: ${l.obs}`].filter(Boolean).join(" · "))}</span>` : ""}
        <button type="button" class="rm" data-rm="${i}">remover</button></div>`).join("")}
      <div class="totals"><div class="big"><span>Total</span><span>${brl(total())}</span></div>
        ${enc ? `<div class="sinal"><span>Sinal de ${L.sinalPct}% para confirmar</span><span>${brl(sinal)}</span></div>` : ""}</div>
      ${enc && pronta ? `<div class="notice"><b>Pedido com encomenda</b>Os itens de pronta entrega vão junto com a encomenda, na data escolhida.</div>` : ""}

      <label class="field">Seu nome<input class="input" name="nome" autocomplete="name" required maxlength="60"></label>
      <label class="field">WhatsApp<input class="input" name="zap" inputmode="tel" autocomplete="tel" placeholder="(31) 99999-9999" required maxlength="20"></label>

      <div class="field">Como você quer receber?
        <div class="radios">
          <label class="opt"><input type="radio" name="receber" value="Retirada" checked><span class="n">Retirada<br><small style="color:var(--muted);font-weight:400">${esc(L.endereco)}</small></span></label>
          <label class="opt"><input type="radio" name="receber" value="Uber"><span class="n">Uber<br><small style="color:var(--muted);font-weight:400">Você solicita a corrida e compartilha com a Julie</small></span></label>
        </div></div>

      ${enc
        ? `<label class="field">Data da encomenda <small>mínimo de ${L.encomendaDiasMin} dias · retirada das 14h às 18h</small><input class="input" type="date" name="data" min="${min}" value="${min}" required></label>`
        : `<div class="field">Quando? <small>pronta entrega das 14h às 16h</small><div class="radios">${dias.map((d, i) => `<label class="opt"><input type="radio" name="data" value="${ymd(d)}" ${i === 0 ? "checked" : ""}><span class="n">${ymd(d) === ymd(now()) ? "Hoje, " : ""}${fmtDay(d)}</span></label>`).join("")}</div></div>`}

      <div class="field">Pagamento <small>a Julie escolhe no painel quais formas aparecem aqui</small><div class="radios">${pagOpts(enc)}</div></div>

      ${enc ? `<label class="check"><input type="checkbox" name="aceite" required><span>Entendi: a encomenda só é produzida após o sinal de ${L.sinalPct}% (${brl(sinal)}), e <b>o sinal não é devolvido em caso de desistência</b>.</span></label>` : ""}
      <p class="err" id="coErr" ${err ? "" : "hidden"}>${esc(err)}</p>
      <div class="sheet-foot"><button class="btn" type="submit">${enc ? `Fazer pedido e pagar o sinal` : "Fazer pedido"}</button></div>
    </form>`);
    const f = $("#checkout");
    f.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm]");
      if (rm) { cart.splice(Number(rm.dataset.rm), 1); save(); openCart(); }
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const zap = f.zap.value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
      const er = $("#coErr");
      const fail = (m) => { er.textContent = m; er.hidden = false; };
      if (f.nome.value.trim().length < 2) return fail("Digite seu nome.");
      if (zap.length < 10 || zap.length > 11) return fail("Confira o WhatsApp, com DDD.");
      const data = enc ? f.data.value : (f.querySelector('input[name="data"]:checked') || {}).value;
      if (!data) return fail("Escolha a data.");
      if (enc && data < min) return fail(`Encomendas a partir de ${fmtDay(minEncomenda())}.`);
      if (enc && !f.aceite.checked) return fail("Confirme que entendeu a regra do sinal.");
      const pedido = {
        id: Math.floor(1000 + Math.random() * 9000),
        criado: new Date().toISOString(),
        nome: f.nome.value.trim(), zap,
        receber: f.querySelector('input[name="receber"]:checked').value,
        pag: f.querySelector('input[name="pag"]:checked').value,
        data, encomenda: enc, total: total(), sinal, itens: cart, status: "novo",
      };
      const orders = load(KEY_ORDERS, []);
      orders.unshift(pedido);
      localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
      cart = [];
      save();
      showDone(pedido);
    });
  }

  function pagOpts(enc) {
    const c = cfg();
    const list = [
      c.pix && ["Pix", `Pix${enc ? " (sinal agora, restante na retirada)" : ""}`],
      c.cartao && ["Cartão (Mercado Pago)", "Cartão de crédito ou débito online"],
      c.retirada && !enc && ["Na retirada", "Pagar na retirada"],
    ].filter(Boolean);
    if (!list.length) list.push(["Pix", "Pix"]);
    return list.map(([v, l], i) => `<label class="opt"><input type="radio" name="pag" value="${v}" ${i === 0 ? "checked" : ""}><span class="n">${l}</span></label>`).join("");
  }

  const STEPS = [["novo", "Pedido recebido"], ["preparo", "Em preparo"], ["pronto", "Pronto para retirada ou Uber"], ["entregue", "Entregue"]];
  function showDone(p) {
    const idx = Math.max(0, STEPS.findIndex((s) => s[0] === p.status));
    const [y, m, d] = p.data.split("-");
    sheet(`<div class="sheet-content done" id="done" data-id="${p.id}">
      <div class="big-ok">🎉</div>
      <h2 id="sheetTitle">Pedido #${p.id} feito!</h2>
      <p class="desc">${esc(p.receber)} em ${d}/${m}. Total ${brl(p.total)}.</p>
      ${p.pag === "Pix" ? `<div class="pix-demo"><b style="color:var(--ink)">Aqui aparece o QR Code Pix${p.encomenda ? ` do sinal de ${brl(p.sinal)}` : ` de ${brl(p.total)}`}</b><br>Na versão real, o pagamento cai direto na conta da Julie e o pedido é confirmado sozinho.</div>` : ""}
      ${p.pag.startsWith("Cartão") ? `<div class="pix-demo"><b style="color:var(--ink)">Aqui abre o pagamento com cartão</b><br>Na versão real, pelo Mercado Pago, direto na conta da Julie.</div>` : ""}
      <ol class="track">${STEPS.map((s, i) => `<li class="${i <= idx ? "on" : ""}">${s[1]}</li>`).join("")}</ol>
      <p class="desc" style="font-size:13px">Esta tela se atualiza sozinha quando a Julie muda o pedido no painel. <a href="painel.html" target="_blank" rel="noopener">Abrir o painel da Julie</a></p>
      <button class="btn block" data-close>Voltar ao cardápio</button>
    </div>`);
  }
  window.addEventListener("storage", (e) => {
    if (e.key === KEY_CFG) { renderMenu(); return; }
    if (e.key !== KEY_ORDERS) return;
    const done = $("#done");
    if (!done) return;
    const p = load(KEY_ORDERS, []).find((o) => String(o.id) === done.dataset.id);
    if (p) showDone(p);
  });

  // ---------- sheet & toast ----------
  let lastFocus = null;
  function sheet(html) {
    lastFocus = document.activeElement;
    $("#sheetBody").innerHTML = html;
    $("#sheet").hidden = false;
    document.body.style.overflow = "hidden";
    $(".sheet-panel").scrollTop = 0;
    $(".sheet-x").focus();
  }
  function closeSheet() {
    $("#sheet").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:#1f7a4d;color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;font-weight:600;z-index:50;box-shadow:0 8px 20px rgba(0,0,0,.2)";
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  document.addEventListener("click", (e) => {
    const it = e.target.closest("[data-item]");
    if (it) { openItem(it.dataset.item, { tam: it.dataset.tam }); return; }
    if (e.target.closest("[data-close]")) closeSheet();
    if (e.target.closest("#cartBar")) openCart();
    if (e.target.closest("#planejar")) planejar();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#sheet").hidden) closeSheet();
    if (e.key === "Enter" && e.target.id === "convidados") { e.preventDefault(); planejar(); }
  });

  renderStatus();
  renderMenu();
  renderBar();
  setInterval(renderStatus, 60_000);
})();
