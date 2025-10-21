export class MinHeap {
  constructor() {
    this.heap = [];
  }

  inserir(elemento) {
    this.heap.push(elemento);
    this.subir(this.heap.length - 1);
  }

  extrairMinimo() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.descer(0);
    return min;
  }

  subir(i) {
    while (i > 0) {
      const pai = Math.floor((i - 1) / 2);
      if (this.heap[i].custo < this.heap[pai].custo) {
        [this.heap[i], this.heap[pai]] = [this.heap[pai], this.heap[i]];
        i = pai;
      } else break;
    }
  }

  descer(i) {
    const n = this.heap.length;
    while (true) {
      const esq = 2 * i + 1;
      const dir = 2 * i + 2;
      let menor = i;

      if (esq < n && this.heap[esq].custo < this.heap[menor].custo) menor = esq;
      if (dir < n && this.heap[dir].custo < this.heap[menor].custo) menor = dir;

      if (menor !== i) {
        [this.heap[i], this.heap[menor]] = [this.heap[menor], this.heap[i]];
        i = menor;
      } else break;
    }
  }

  estaVazio() {
    return this.heap.length === 0;
  }
}

export class Dijkstra {
  constructor(grafo, precoCombustivel, autonomia) {
    this.grafo = grafo;
    this.precoCombustivel = precoCombustivel;
    this.autonomia = autonomia;
  }

  calcular(origem, destino) {
    if (!this.grafo.capitais.has(origem) || !this.grafo.capitais.has(destino)) {
      return null;
    }

    const custos = new Map();
    const antecessores = new Map();
    const visitados = new Set();
    const heap = new MinHeap();
    const distancias = new Map();

    for (const nome of this.grafo.capitais.keys()) {
      custos.set(nome, Infinity);
      distancias.set(nome, Infinity);
    }

    custos.set(origem, 0);
    distancias.set(origem, 0);
    heap.inserir({ cidade: origem, custo: 0 });

    while (!heap.estaVazio()) {
      const { cidade: atual } = heap.extrairMinimo();
      if (visitados.has(atual)) continue;
      visitados.add(atual);

      const capitalAtual = this.grafo.capitais.get(atual);
      for (const [vizinho, distancia] of capitalAtual.vizinhos.entries()) {
        const custoCombustivel = (distancia / this.autonomia) * this.precoCombustivel;
        const pedagioVizinho = this.grafo.capitais.get(vizinho)?.pedagio || 0;

        const novoCusto = custos.get(atual) + custoCombustivel + pedagioVizinho;
        const novaDistancia = distancias.get(atual) + distancia;

        if (novoCusto < custos.get(vizinho)) {
          custos.set(vizinho, novoCusto);
          distancias.set(vizinho, novaDistancia);
          antecessores.set(vizinho, atual);
          heap.inserir({ cidade: vizinho, custo: novoCusto });
        }
      }
    }

    if (!antecessores.has(destino)) return null;

    const caminho = this._reconstruirCaminho(antecessores, destino);
    const totalDistancia = distancias.get(destino);
    const litros = totalDistancia / this.autonomia;
    const custoCombustivel = litros * this.precoCombustivel;

    const pedagioTotal = caminho.slice(1, -1).reduce(
      (s, c) => s + (this.grafo.capitais.get(c)?.pedagio || 0), 0
    );

    const custoTotal = custoCombustivel + pedagioTotal;

    return {
      rota: caminho,
      totalDistancia: Math.round(totalDistancia),
      litros: parseFloat(litros.toFixed(2)),
      custoCombustivel: parseFloat(custoCombustivel.toFixed(2)),
      pedagioTotal: parseFloat(pedagioTotal.toFixed(2)),
      custoTotal: parseFloat(custoTotal.toFixed(2))
    };
  }

  _reconstruirCaminho(antecessores, destino) {
    const caminho = [];
    for (let at = destino; at; at = antecessores.get(at)) {
      caminho.unshift(at);
    }
    return caminho;
  }
}