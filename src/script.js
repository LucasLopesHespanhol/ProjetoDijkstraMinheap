import { Grafo } from './grafo.js';
import { Dijkstra } from './dijkstra.js';

const coordenadasCapitais = {
  "Porto Alegre": [-30.0346, -51.2177],
  "Florianópolis": [-27.5954, -48.5480],
  "Curitiba": [-25.4284, -49.2733],
  "São Paulo": [-23.5505, -46.6333],
  "Rio de Janeiro": [-22.9068, -43.1729],
  "Belo Horizonte": [-19.9167, -43.9345],
  "Vitória": [-20.3155, -40.3128],
  "Campo Grande": [-20.4697, -54.6201],
  "Cuiabá": [-15.6014, -56.0979],
  "Brasília": [-15.7801, -47.9292],
  "Goiânia": [-16.6869, -49.2648],
  "Salvador": [-12.9714, -38.5014],
  "Aracaju": [-10.9472, -37.0731],
  "Maceió": [-9.6498, -35.7089],
  "Recife": [-8.0476, -34.8770],
  "João Pessoa": [-7.1153, -34.8610],
  "Natal": [-5.7945, -35.2110],
  "Fortaleza": [-3.7172, -38.5433],
  "Teresina": [-5.0892, -42.8016],
  "São Luís": [-2.5307, -44.3068],
  "Belém": [-1.4558, -48.4902],
  "Macapá": [0.0349, -51.0694],
  "Palmas": [-10.2399, -48.3558],
  "Boa Vista": [2.8238, -60.6753],
  "Manaus": [-3.1190, -60.0217],
  "Rio Branco": [-9.9747, -67.8249],
  "Porto Velho": [-8.7608, -63.8999]
};

let grafoPronto = null;
let map = null;
let routeLayer = null;
let markersLayer = null;

function inicializarMapa() {
  if (map) map.remove();
  map = L.map('map').setView([-15.78, -47.93], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);
}

function limparMarcadores() {
  if (markersLayer) map.removeLayer(markersLayer);
  markersLayer = L.layerGroup().addTo(map);
}

async function desenharRotaNoMapa(caminho) {
  if (caminho.length < 2) return;

  limparMarcadores();
  const waypoints = caminho.map(cidade => coordenadasCapitais[cidade]).filter(Boolean);

  try {
    const coordsFormatadas = waypoints.map(coord => `${coord[1]},${coord[0]}`).join(';');
    const resposta = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsFormatadas}?overview=full&geometries=geojson`);
    const data = await resposta.json();

    if (data.routes?.[0]) {
      if (routeLayer) map.removeLayer(routeLayer);
      routeLayer = L.geoJSON(data.routes[0].geometry, {
        style: { color: '#3b82f6', weight: 5 }
      }).addTo(map);

      waypoints.forEach((coord, i) => {
        L.circleMarker(coord, {
          radius: 8,
          color: i === 0 ? 'green' : i === waypoints.length - 1 ? 'red' : 'orange',
          fillOpacity: 1
        }).bindPopup(`${caminho[i]}${i === 0 ? ' (Origem)' : i === waypoints.length - 1 ? ' (Destino)' : ''}`)
          .addTo(markersLayer);
      });

      map.fitBounds(routeLayer.getBounds());
    }
  } catch (erro) {
    console.error("Erro na rota:", erro);
    L.polyline(waypoints, { color: 'red', weight: 3, dashArray: '5' }).addTo(map);
  }
}

async function carregarGrafoAsync() {
  try {
    const resposta = await fetch('capitais.json');
    const dados = await resposta.json();
    return new Grafo().carregarDeJSON(dados);
  } catch (erro) {
    console.error("Erro ao carregar o grafo:", erro);
    return new Grafo();
  }
}

function preencherSelects(capitais) {
  const origem = document.getElementById('origem');
  const destino = document.getElementById('destino');

  origem.innerHTML = '<option value="">Selecione a origem</option>';
  destino.innerHTML = '<option value="">Selecione o destino</option>';

  capitais.sort().forEach(cidade => {
    origem.appendChild(new Option(cidade, cidade));
    destino.appendChild(new Option(cidade, cidade));
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  inicializarMapa();
  grafoPronto = await carregarGrafoAsync();
  preencherSelects([...grafoPronto.capitais.keys()]);

  document.getElementById('calcular').addEventListener('click', () => {
    const origem = document.getElementById('origem').value;
    const destino = document.getElementById('destino').value;
    const precoCombustivel = parseFloat(document.getElementById('preco').value);
    const autonomia = parseFloat(document.getElementById('autonomia').value);
    const resultadoDiv = document.getElementById('resultado');

    if (!origem || !destino || isNaN(precoCombustivel) || isNaN(autonomia)) {
      resultadoDiv.innerHTML = '<p class="erro">Preencha todos os campos corretamente.</p>';
      return;
    }

    const dijkstra = new Dijkstra(grafoPronto, precoCombustivel, autonomia);
    const resultado = dijkstra.calcular(origem, destino);

    if (!resultado) {
      resultadoDiv.innerHTML = '<p class="erro">Rota não encontrada.</p>';
      return;
    }

    resultadoDiv.innerHTML = `
      <p><strong>Rota:</strong> ${resultado.rota.join(' → ')}</p>
      <p><strong>Distância:</strong> ${resultado.totalDistancia} km</p>
      <p><strong>Litros:</strong> ${resultado.litros} L</p>
      <p><strong>Combustível:</strong> R$ ${resultado.custoCombustivel}</p>
      <p><strong>Pedágios:</strong> R$ ${resultado.pedagioTotal}</p>
      <p><strong>Total:</strong> R$ ${resultado.custoTotal}</p>
    `;

    desenharRotaNoMapa(resultado.rota);
  });
});