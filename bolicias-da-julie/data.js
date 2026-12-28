// Cardápio da Bolícias da Julie, conforme o PDF enviado (preços de dez/2026).
// kind: "pronta" = pronta entrega (seg, qua, sáb e dom, 14h–16h) · "encomenda" = mínimo de 3 dias.
// Grupos de opção: one = escolhe 1 (price troca o preço, add soma) · many = vários · count = quantidade com preço por unidade.
window.LOJA = {
  nome: "Bolícias da Julie",
  slogan: "confeitaria artesanal",
  whatsapp: "31975637105",
  endereco: "R. São Paulo, 351 - Centro, Belo Horizonte - MG",
  prontaDias: [1, 3, 6, 0], // seg, qua, sáb, dom
  prontaInicio: 14 * 60,
  prontaFim: 16 * 60,
  retiradaInicio: 14 * 60,
  retiradaFim: 18 * 60,
  encomendaDiasMin: 3,
  sinalPct: 50,
};

const SABORES_COPINHO = ["Brigadeiro tradicional", "Brigadeiro de ninho", "Dois amores", "Maracujá", "Morango"];
const SABORES_COPINHO_GOURMET = ["Ninho com Nutella", "Ferrero", "Doce de leite", "Oreo", "Kinder Bueno"];
const SABORES_MINI = ["Brigadeiro tradicional", "Brigadeiro de ninho", "Dois amores", "Maracujá com brigadeiro"];
const SABORES_MINI_GOURMET = ["Ninho com Nutella", "Ferrero", "Oreo", "Kinder Bueno"];
const SABORES_BRIG = ["Brigadeiro tradicional (granulado de açúcar)", "Brigadeiro de ninho", "Casadinho", "Maracujá", "Morango"];
const SABORES_BRIG_GOURMET = ["Brigadeiro gourmet (granulado de chocolate)", "Ninho com Nutella", "Ferrero", "Churros", "Red velvet", "Paçoca", "Oreo"];

window.CATEGORIAS = [
  {
    id: "copos",
    nome: "Copos da felicidade",
    nota: "Copos de 200 ml · pronta entrega",
    itens: [
      {
        id: "copo", nome: "Copo da felicidade (200 ml)", img: "img/copos.webp", kind: "pronta", unidade: "unidade", price: 15,
        desc: "Camadas de creme, brownie e recheio, no sabor que você escolher.",
        grupos: [{ id: "sabor", nome: "Sabor", tipo: "one", obrigatorio: true, opcoes: [
          { nome: "Kinder Bueno", price: 18 }, { nome: "Ferrero", price: 18 }, { nome: "Ninho com Nutella", price: 18 },
          { nome: "Ninho com geleia de morango", price: 15 }, { nome: "Maracujá com brigadeiro", price: 15 },
        ] }],
      },
    ],
  },
  {
    id: "brownies",
    nome: "Brownies e tortas",
    nota: "Pronta entrega",
    itens: [
      { id: "brownie", nome: "Brownie supremo", img: "img/brownie.webp", kind: "pronta", unidade: "unidade", price: 22,
        desc: "Recheio de ninho, brownie e recheio de brigadeiro, finalizado com granulado." },
      { id: "torta", nome: "Torta cookie", img: "img/torta.webp", kind: "pronta", unidade: "unidade", price: 12,
        desc: "Torta de cookie recheada.",
        grupos: [
          { id: "tamanho", nome: "Tamanho", tipo: "one", obrigatorio: true, opcoes: [{ nome: "Grande", price: 17 }, { nome: "Pequena", price: 12 }] },
          { id: "sabor", nome: "Sabor", tipo: "one", obrigatorio: true, opcoes: [{ nome: "Nutella" }, { nome: "Ninho com Nutella" }] },
        ] },
      { id: "afogadinho", nome: "Afogadinho de brownie", img: "img/afogadinho.webp", kind: "pronta", unidade: "unidade", price: 10,
        desc: "Creme de ninho, brownie e Nutella." },
      { id: "uva", nome: "Surpresa de uva", img: "img/uva.webp", kind: "pronta", unidade: "unidade", price: 10,
        desc: "Creme de ninho, uvas verdes sem sementes, recheio de brigadeiro e granulado." },
      { id: "oreo", nome: "Bombom de Oreo", img: "img/oreo.webp", kind: "pronta", unidade: "unidade", price: 10,
        desc: "Casquinha de chocolate envolvida na pasta americana, recheio de ninho, biscoito Oreo e Nutella." },
    ],
  },
  {
    id: "docinhos",
    nome: "Docinhos (cento)",
    nota: "Encomenda com 3 dias de antecedência · 10, 25 ou 50 unidades: preço sob consulta",
    itens: [
      { id: "brig", nome: "Brigadeiro tradicional", img: "img/brigadeiros.webp", kind: "encomenda", unidade: "cento", price: 160,
        desc: "Cento de brigadeiros nos sabores tradicionais.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_BRIG.map((nome) => ({ nome })) }] },
      { id: "brig-gourmet", nome: "Brigadeiro gourmet", img: "img/brigadeiros.webp", kind: "encomenda", unidade: "cento", price: 180,
        desc: "Cento de brigadeiros gourmet.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_BRIG_GOURMET.map((nome) => ({ nome })) }] },
      { id: "brig-pers", nome: "Brigadeiro personalizado", img: "img/brigadeiros.webp", kind: "encomenda", unidade: "cento", price: 180,
        desc: "Sabores e decorações combinados com você.",
        grupos: [{ id: "modelo", nome: "Modelo", tipo: "one", obrigatorio: true, opcoes: [
          { nome: "Carimbado", price: 180 }, { nome: "Com nome", price: 200 }, { nome: "Moldado", price: 220 }, { nome: "Pintado", price: 250 },
        ] }] },
      { id: "copinho", nome: "Copinhos recheados", kind: "encomenda", unidade: "cento", price: 200,
        desc: "Cento de copinhos de chocolate recheados.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_COPINHO.map((nome) => ({ nome })) }] },
      { id: "copinho-gourmet", nome: "Copinhos recheados gourmet", kind: "encomenda", unidade: "cento", price: 230,
        desc: "Cento de copinhos recheados nos sabores gourmet.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_COPINHO_GOURMET.map((nome) => ({ nome })) }] },
      { id: "mini", nome: "Minis brownies", kind: "encomenda", unidade: "cento", price: 240,
        desc: "Cento de minis brownies.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_MINI.map((nome) => ({ nome })) }] },
      { id: "mini-gourmet", nome: "Minis brownies gourmet", kind: "encomenda", unidade: "cento", price: 270,
        desc: "Cento de minis brownies nos sabores gourmet.",
        grupos: [{ id: "sabores", nome: "Sabores", tipo: "many", obrigatorio: true, opcoes: SABORES_MINI_GOURMET.map((nome) => ({ nome })) }] },
    ],
  },
  {
    id: "bolos",
    nome: "Bolos",
    nota: "Encomenda com 3 dias de antecedência",
    itens: [
      { id: "bolo", nome: "Monte seu bolo", kind: "encomenda", unidade: "bolo", price: 115, destaque: true,
        desc: "Escolha tamanho, cobertura, massa, recheio e os adicionais.",
        grupos: [
          { id: "tamanho", nome: "Tamanho e cobertura", tipo: "one", obrigatorio: true, opcoes: [
            { nome: "10 cm (até 7 fatias) · chantilly", price: 115 },
            { nome: "10 cm (até 7 fatias) · acetato", price: 125 },
            { nome: "10 cm (até 7 fatias) · buttercream", price: 145 },
            { nome: "15 cm (13 a 15 fatias) · chantilly", price: 145 },
            { nome: "15 cm (13 a 15 fatias) · acetato", price: 155 },
            { nome: "15 cm (13 a 15 fatias) · buttercream", price: 175 },
            { nome: "20 cm (20 a 24 fatias) · chantilly", price: 160 },
            { nome: "20 cm (20 a 24 fatias) · buttercream", price: 210 },
            { nome: "25 cm (32 a 38 fatias) · chantilly", price: 200 },
            { nome: "25 cm (32 a 38 fatias) · buttercream", price: 245 },
            { nome: "30 cm (52 a 56 fatias) · chantilly", price: 250 },
            { nome: "30 cm (52 a 56 fatias) · buttercream", price: 295 },
          ] },
          { id: "massa", nome: "Massa", tipo: "one", obrigatorio: true, opcoes: [{ nome: "Baunilha" }, { nome: "Chocolate" }, { nome: "Red velvet" }] },
          { id: "recheio", nome: "Recheio", tipo: "one", obrigatorio: true, opcoes: [
            "Ninho com geleia de morango", "Rainha de copas", "Dois amores", "Ninho com Nutella", "Chocolate branco",
            "Maracujá com brigadeiro", "Kinder Bueno", "Ferrero",
          ].map((nome) => ({ nome })) },
          { id: "extras", nome: "Adicionais", tipo: "many", opcoes: [
            { nome: "Topo personalizado", add: 15 }, { nome: "Naked cake", add: 20 }, { nome: "Flores", add: 20 },
          ] },
          { id: "unid", nome: "Adicionais por unidade", tipo: "count", opcoes: [
            { nome: "Bombom Ferrero", add: 4 }, { nome: "Kinder Bueno extra", add: 8 },
          ] },
        ] },
      { id: "cupcake", nome: "Cupcakes (25 a 50 unidades)", kind: "encomenda", unidade: "pedido", consulta: true,
        desc: "Preços e modelos sob consulta." },
    ],
  },
];
