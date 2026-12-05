const cabecalho = document.querySelector('.cabecalho');
const linksMenu = document.querySelectorAll('.links a');
const secoes = document.querySelectorAll('main section');
const botaoTopo = document.getElementById('voltar-topo');

function aoRolarPagina() {
  const posicao = window.scrollY;

  cabecalho.classList.toggle('rolando', posicao > 50);
  botaoTopo.classList.toggle('visivel', posicao > 400);

  let secaoAtual = secoes[0].id;
  secoes.forEach(function (secao) {
    if (posicao >= secao.offsetTop - 150) {
      secaoAtual = secao.id;
    }
  });

  const chegouNoFim = window.innerHeight + posicao >= document.body.scrollHeight - 5;
  if (chegouNoFim) {
    secaoAtual = secoes[secoes.length - 1].id;
  }

  linksMenu.forEach(function (link) {
    const ehAtual = link.getAttribute('href') === '#' + secaoAtual;
    link.classList.toggle('ativo', ehAtual);
  });
}

window.addEventListener('scroll', aoRolarPagina);
aoRolarPagina();

botaoTopo.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const observador = new IntersectionObserver(function (entradas) {
  entradas.forEach(function (entrada) {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('revelado');
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.1 });

secoes.forEach(function (secao) {
  secao.classList.add('revelar');
  observador.observe(secao);
});

function atualizarStatusFuncionamento() {
  const status = document.getElementById('status-funcionamento');
  const agora = new Date();
  const dia = agora.getDay();
  const minutos = agora.getHours() * 60 + agora.getMinutes();

  let aberto = false;

  if (dia >= 1 && dia <= 5) {
    const manha = minutos >= 7 * 60 + 30 && minutos < 12 * 60;
    const tarde = minutos >= 13 * 60 && minutos < 17 * 60;
    aberto = manha || tarde;
  } else if (dia === 6) {
    aberto = minutos >= 7 * 60 && minutos < 12 * 60;
  }

  if (aberto) {
    status.textContent = '🟢 Estamos abertos agora!';
    status.className = 'status aberto';
  } else {
    status.textContent = '🔴 Estamos fechados no momento.';
    status.className = 'status fechado';
  }
}

atualizarStatusFuncionamento();
setInterval(atualizarStatusFuncionamento, 60000);

const campoValor = document.getElementById('valor-doacao');
const resultadoDoacao = document.getElementById('resultado-doacao');
const infoCotacao = document.getElementById('cotacao-info');
const botoesValor = document.querySelectorAll('.valor-rapido');

const custos = [
  { valor: 5,   icone: 'fa-bowl-food',   classe: 'racao',     singular: 'refeição para um cão', plural: 'refeições para os cães' },
  { valor: 40,  icone: 'fa-syringe',     classe: 'vacina',    singular: 'vacina aplicada',      plural: 'vacinas aplicadas' },
  { valor: 150, icone: 'fa-stethoscope', classe: 'castracao', singular: 'castração realizada',  plural: 'castrações realizadas' }
];

let cotacao = { USD: 5.5, EUR: 6.0 };

function formatarMoeda(valor, moeda) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: moeda });
}

async function buscarCotacao() {
  try {
    const resposta = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL');
    if (!resposta.ok) throw new Error('Erro ' + resposta.status);

    const dados = await resposta.json();

    cotacao.USD = parseFloat(dados.USDBRL.bid);
    cotacao.EUR = parseFloat(dados.EURBRL.bid);

    const atualizacao = new Date(Number(dados.USDBRL.timestamp) * 1000).toLocaleString('pt-BR');
    infoCotacao.textContent =
      `Cotação: US$ 1 = ${formatarMoeda(cotacao.USD, 'BRL')} | € 1 = ${formatarMoeda(cotacao.EUR, 'BRL')} ` +
      `(atualizada em ${atualizacao})`;
  } catch (erro) {
    infoCotacao.textContent = 'Não foi possível buscar a cotação agora. Usando valores aproximados.';
    infoCotacao.classList.add('erro');
  }

  calcularImpacto();
}

function calcularImpacto() {
  const valor = parseFloat(campoValor.value);

  if (!valor || valor <= 0) {
    resultadoDoacao.innerHTML = '';
    resultadoDoacao.classList.add('escondido');
    return;
  }

  let itens = '';
  custos.forEach(function (item) {
    const quantidade = Math.floor(valor / item.valor);
    if (quantidade > 0) {
      const texto = quantidade === 1 ? item.singular : item.plural;
      itens += `
        <li class="impacto-item">
          <span class="impacto-icone ${item.classe}"><i class="fa-solid ${item.icone}"></i></span>
          <strong class="impacto-numero">${quantidade}</strong>
          <span class="impacto-texto">${texto}</span>
        </li>`;
    }
  });

  if (itens === '') {
    itens = `
      <li class="impacto-item">
        <span class="impacto-icone racao"><i class="fa-solid fa-heart"></i></span>
        <span class="impacto-texto">Toda ajuda conta! Seu valor se soma a outras doações.</span>
      </li>`;
  }

  resultadoDoacao.innerHTML = `
    <p>Sua doação de <strong>${formatarMoeda(valor, 'BRL')}</strong> equivale a
    <strong>${formatarMoeda(valor / cotacao.USD, 'USD')}</strong> ou
    <strong>${formatarMoeda(valor / cotacao.EUR, 'EUR')}</strong>.</p>
    <p>Com ela, a Patas Amigas consegue:</p>
    <ul class="impacto-lista">${itens}</ul>
  `;
  resultadoDoacao.classList.remove('escondido');
}

botoesValor.forEach(function (botao) {
  botao.addEventListener('click', function () {
    campoValor.value = botao.dataset.valor;
    botoesValor.forEach(function (b) { b.classList.remove('selecionado'); });
    botao.classList.add('selecionado');
    calcularImpacto();
  });
});

campoValor.addEventListener('input', function () {
  botoesValor.forEach(function (b) { b.classList.remove('selecionado'); });
  calcularImpacto();
});

buscarCotacao();

const form = document.getElementById('form');
const mensagemForm = document.getElementById('mensagem-form');
const campoCep = document.getElementById('cep');

const regras = {
  nome: function (valor) {
    return valor.trim().length >= 3 ? '' : 'Digite seu nome (mínimo de 3 letras).';
  },
  email: function (valor) {
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return formatoEmail.test(valor.trim()) ? '' : 'Digite um e-mail válido. Ex: nome@email.com';
  },
  telefone: function (valor) {
    const numeros = valor.replace(/\D/g, '');
    return numeros.length >= 10 ? '' : 'Digite o telefone com DDD.';
  },
  cep: function (valor) {
    return valor.replace(/\D/g, '').length === 8 ? '' : 'O CEP precisa ter 8 números.';
  },
  numero: function (valor) {
    return valor.trim() !== '' ? '' : 'Informe o número (ou "S/N").';
  },
  rua: function (valor) {
    return valor.trim() !== '' ? '' : 'Informe a rua.';
  },
  cidade: function (valor) {
    return valor.trim() !== '' ? '' : 'Informe a cidade.';
  },
  uf: function (valor) {
    return /^[A-Za-z]{2}$/.test(valor.trim()) ? '' : 'Use a sigla do estado. Ex: PB';
  }
};

function validarCampo(campo) {
  const regra = regras[campo.id];
  if (!regra) return true;

  const mensagem = regra(campo.value);
  const areaErro = campo.parentElement.querySelector('.mensagem-erro');

  areaErro.textContent = mensagem;
  campo.classList.toggle('invalido', mensagem !== '');
  campo.classList.toggle('valido', mensagem === '');

  return mensagem === '';
}

function mascaraTelefone(valor) {
  const n = valor.replace(/\D/g, '').slice(0, 11);
  if (n.length > 10) return n.replace(/(\d{2})(\d{5})(\d{1,4})/, '($1) $2-$3');
  if (n.length > 6) return n.replace(/(\d{2})(\d{4})(\d{1,4})/, '($1) $2-$3');
  if (n.length > 2) return n.replace(/(\d{2})(\d{1,4})/, '($1) $2');
  return n;
}

function mascaraCep(valor) {
  const n = valor.replace(/\D/g, '').slice(0, 8);
  return n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n;
}

Object.keys(regras).forEach(function (id) {
  const campo = document.getElementById(id);

  campo.addEventListener('blur', function () {
    validarCampo(campo);
  });

  campo.addEventListener('input', function () {
    if (id === 'telefone') campo.value = mascaraTelefone(campo.value);
    if (id === 'cep') campo.value = mascaraCep(campo.value);
    if (id === 'uf') campo.value = campo.value.toUpperCase();

    if (campo.classList.contains('valido') || campo.classList.contains('invalido')) {
      validarCampo(campo);
    }
  });
});

async function buscarEndereco() {
  const cep = campoCep.value.replace(/\D/g, '');
  const areaErro = campoCep.parentElement.querySelector('.mensagem-erro');
  const campos = {
    rua: document.getElementById('rua'),
    bairro: document.getElementById('bairro'),
    cidade: document.getElementById('cidade'),
    uf: document.getElementById('uf')
  };

  areaErro.textContent = 'Buscando endereço...';
  campoCep.classList.remove('invalido');

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!resposta.ok) throw new Error('Falha na requisição');

    const dados = await resposta.json();

    if (dados.erro) {
      areaErro.textContent = 'CEP não encontrado. Confira os números.';
      campoCep.classList.add('invalido');
      return;
    }

    campos.rua.value = dados.logradouro;
    campos.bairro.value = dados.bairro;
    campos.cidade.value = dados.localidade;
    campos.uf.value = dados.uf;

    areaErro.textContent = '';
    campoCep.classList.add('valido');
    validarCampo(campos.cidade);
    validarCampo(campos.uf);

    if (dados.logradouro) {
      validarCampo(campos.rua);
      document.getElementById('numero').focus();
    } else {
      campos.rua.focus();
    }
  } catch (erro) {
    areaErro.textContent = 'Não foi possível buscar o CEP agora. Preencha o endereço manualmente.';
  }
}

campoCep.addEventListener('input', function () {
  if (campoCep.value.replace(/\D/g, '').length === 8) {
    buscarEndereco();
  }
});

form.addEventListener('submit', function (event) {
  event.preventDefault();

  let formularioValido = true;
  Object.keys(regras).forEach(function (id) {
    const campoOk = validarCampo(document.getElementById(id));
    if (!campoOk) formularioValido = false;
  });

  if (!formularioValido) {
    mensagemForm.textContent = 'Corrija os campos destacados em vermelho.';
    mensagemForm.className = 'mensagem-form erro';
    form.querySelector('.invalido').focus();
    return;
  }

  const nome = document.getElementById('nome').value.trim();
  const cidade = document.getElementById('cidade').value.trim();

  mensagemForm.textContent =
    `Obrigado, ${nome}! Seu cadastro de voluntário em ${cidade} foi recebido. Em breve entraremos em contato.`;
  mensagemForm.className = 'mensagem-form sucesso';

  form.reset();
  form.querySelectorAll('input').forEach(function (campo) {
    campo.classList.remove('valido', 'invalido');
  });
  form.querySelectorAll('.mensagem-erro').forEach(function (area) {
    area.textContent = '';
  });
});