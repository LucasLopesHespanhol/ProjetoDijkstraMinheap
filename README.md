# Caminho Mais Barato — Projeto Dijkstra

> Implementação do Trabalho de Desenvolvimento - *Caminho Mais Barato* (UNESC, disciplina Teoria de Grafos).
Professor: André Faria Ruaro

---

## Índice
1. Descrição do projeto  
2. Requisitos e objetivos
3. Principais funcionalidades implementadas  
4. Estrutura do repositório 
5. Como executar
6. Detalhes de implementação 
7. Dijkstra com Heap
8. Interface 
9.  Tratamento de erros e casos especiais
10. Testes e exemplos de uso
11. Futuras melhorias
12. Ferramentas/tecnologias utilizadas
13. Créditos

---

## 1. Descrição do projeto
Aplicação que calcula o **caminho mais barato/curto** entre duas capitais brasileiras representadas em um grafo não direcionado. Cada capital é um vértice, cada rota entre capitais vizinhas é uma aresta com distância (km). O custo da rota leva em conta **combustível** (preço por litro e autonomia em km/l), **pedágios** onde cada capital (vértice) possui um valor de pedágio cobrado ao passar por ela. O objetivo final é retornar a rota de menor custo total (combustível + pedágios) e exibir essa rota na interface.

---

## 2. Requisitos e objetivos
- Ler os dados do arquivo `capitais.json` e fazer *seed* (popular) do grafo.  
- Grafo implementado via **lista de adjacências**.  
- Implementar função `show()` para exibir vértices e adjacentes.  
- Implementar **Dijkstra com Heap** (fila de prioridade) para encontrar o caminho mínimo, adaptando o algoritmo para considerar custo monetário e não somente distância.  
- Parâmetros de custo:
  - preço do combustível (R$ / litro)
  - autonomia (km / litro)
  - preço do pedágio por capital (toll)
- Interface (web) com inputs:
  - capital de origem (select/datalist)
  - capital de destino (select/datalist)
  - preço do combustível
  - autonomia (km/l)
  - botão para executar busca
- Mostrar rota de menor custo e valor total gasto.
- Tratar rota inexistente.

---

## 3. Principais funcionalidades implementadas
- Parser e *seed* a partir do `capitais.json` 
- Estrutura de grafo por lista de adjacências (inserção de vértices, arestas e pesos).  
- Implementação de **Dijkstra usando um min-heap** 
- Adaptação do cálculo de custo:
  - custo combustível = (distância_total_km / autonomia_km_por_l) * preco_combustivel_R$
  - custo pedágios = soma(toll das capitais visitadas)
- Interface simples (HTML/CSS/JS) com inputs e resultado exibido (rota + custo total + detalhes: distância, litros, custo combustível, pedágio, custo total).  
- Tratamento de casos: origem = destino, rota inexistente, inputs inválidos.

---

## 4. Estrutura do repositório

```
/ProjetoDijkstra
├─ /src
│  ├─ capitais.json
│  ├─ graph.js          
│  ├─ dijkstra.js      
│  ├─ index.html        
│  ├─ style.css
│  ├─ script.js            
│  └─ package.json         
└─ README.md
```

---

## 5. Como executar

### Se o projeto for em **Node.js / JavaScript**
```bash
npm install        
npx serve public   
```
ou abra `public/index.html` diretamente no navegador.



---

## 6. Detalhes de implementação

### Grafo
- Representado por lista de adjacência: `Map<Vértice, Array<{dest: Vértice, weight: number}>>`.
- Cada vértice tem propriedades extras (ex.: `toll`  valor do pedágio).

### Seed
```json
{
  "Manaus": {
    "toll": 50,
    "neighbors": {
      "Boa Vista": 785,
      "Porto Velho": 901
    }
  }
}
```

## 7 Dijkstra com Heap (adaptação)
- Distância cost-based: acumula **custo monetário**.
- custo_aresta = (distancia / autonomia) * preco_combustivel + toll(destino)
- Usa min-heap indexado por custo acumulado.
- Retorna rota, distância, litros, custo combustível, pedágios e total.

---

## 8. Interface (UX / inputs / outputs)
- Inputs:
  - Origem, destino, preço do combustível, autonomia.
- Saída:
  - Caminho, distância total, litros, custo combustível, pedágios, custo total.
- Extras:
  - Mensagem de erro em caso de rota inexistente.
  - Mapa (Leaflet)

---

## 9. Tratamento de erros e casos especiais
- Inputs inválidos → validação.  
- Origem == Destino → custo zero.  
- Grafos desconexos → aviso ao usuário.

---

## 10. Testes e exemplos de uso
### Exemplo:
```
Origem: Manaus
Destino: Boa Vista
Preço combustível: R$ 6.50/L
Autonomia: 10 km/L

Saída:
Caminho: Manaus -> Boa Vista
Distância: 785 km
Litros: 78.5 L
Custo combustível: R$ 510.25
Custo pedágios: R$ 70
Custo total: R$ 580.25
```

---

## 11. Futuras melhorias
- Múltiplos critérios (tempo x custo).
- API para preço de combustível.
- Rotas geográficas reais (Leaflet).
- Histórico de cálculos.  
- Exportar resultado (CSV/PDF).

---

## 12. Ferramentas/tecnologias utilizadas
  - HTML5 - Estrutura da página web
  - CSS3 - Estilização e layout responsivo
  - JavaScript - Lógica da aplicação
  - Leaflet.js - Biblioteca para mapas interativos
  - OpenStreetMap - Serviço de mapas/tiles
  - OSRM API - Serviço de roteamento para calcular rotas reais

## 13. Créditos
- Professor André Faria Ruaro — UNESC, Teoria de Grafos.  
- Desenvolvimento: Lucas Lopes Hespanhol e Henrique Milioli Ronchi.