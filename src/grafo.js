export class Capital {
  constructor(nome, pedagio) {
    this.nome = nome;
    this.pedagio = pedagio;
    this.vizinhos = new Map();
  }

  adicionarVizinho(nomeVizinho, distancia) {
    this.vizinhos.set(nomeVizinho, distancia);
  }
}

export class Grafo {
  constructor() {
    this.capitais = new Map();
  }

  adicionarCapital(nome, pedagio = 0) {
    if (!this.capitais.has(nome)) {
      this.capitais.set(nome, new Capital(nome, pedagio));
    }
    return this;
  }

  adicionarRota(origem, destino, distancia) {
    this.capitais.get(origem)?.adicionarVizinho(destino, distancia);
    this.capitais.get(destino)?.adicionarVizinho(origem, distancia);
    return this;
  }

  mostrar() {
    return [...this.capitais.entries()].map(([nome, capital]) => {
      const vizinhos = [...capital.vizinhos.entries()]
        .map(([viz, dist]) => `${viz} (${dist}km)`)
        .join(', ');
      return `${nome} (Pedágio: R$${capital.pedagio}) → ${vizinhos || 'Nenhum vizinho'}`;
    }).join('\n');
  }

  carregarDeJSON(dadosJSON) {
    dadosJSON.forEach(item => {
      const nomeCidade = Object.keys(item)[0];
      const { toll } = item[nomeCidade];
      this.adicionarCapital(nomeCidade, toll);
    });

    dadosJSON.forEach(item => {
      const nomeCidade = Object.keys(item)[0];
      const { neighbors } = item[nomeCidade];
      for (const [vizinho, distancia] of Object.entries(neighbors)) {
        this.adicionarRota(nomeCidade, vizinho, distancia);
      }
    });

    return this;
  }
}
