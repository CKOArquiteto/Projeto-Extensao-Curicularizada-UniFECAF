/**
 * PROJETO AURORA — Formulário de acolhimento e cadastro (MVP)
 * Projeto Prático de Extensão — GTI — UniFECAF
 *
 * O que este script faz
 *  1) criarFormulario(): cria o Google Forms (com desvio por plataforma), a planilha
 *     restrita e o gatilho de envio.
 *  2) aoEnviarFormulario(e): a cada envio, grava o cadastro na planilha, gera o ID e as
 *     etiquetas, define o status, divide os acolhimentos entre os administradores e avisa.
 *
 * ATENÇÃO: nos testes, use SOMENTE dados fictícios. Não publique no GitHub os links,
 * e-mails ou IDs reais: deixe os valores "[Inserir]" no repositório.
 */

// ===== CONFIGURAÇÃO =====
const CONFIG = {
  TITULO_FORM: 'Bem-vindo(a) ao Projeto Aurora',
  LINKS: {
    DISCORD: 'https://discord.gg/52ArewvRq',
    WHATSAPP: 'https://discord.gg/52ArewvRq',
    INSTAGRAM: 'https://discord.gg/52ArewvRq'
  },
  EMAIL_AVISO: 'scketerd@gmail.com', // um único endereço (caixa compartilhada)
  EDITORES: ['scketerd@gmail.com'], // e-mails dos administradores com acesso à planilha
  ADMINS_ROTACAO: ['ADM', 'CK'], // nomes ou apelidos que dividem os acolhimentos
  CANAL_DUVIDAS: 'scketerd@gmail.com',
  PRAZO_GUARDA: 'Respostas em até 1 dia',
  AVISO_MENORES: '', // opcional: texto mostrado só a quem tem 16–17 anos (política definida pelos administradores)
  AVISO_SEGURANCA: true  // mostra CVV 188 e SAMU 192 (sugestão; os administradores devem aprovar)
};

// ===== TEXTOS E OPÇÕES =====
const P = {
  CIENCIA: 'Ciência sobre o uso das respostas',
  APELIDO: 'Como podemos te chamar?',
  FAIXA: 'Qual é a sua faixa de idade?',
  PARTICIPACAO: 'Como você gostaria de participar no começo?',
  CONTATO: 'Como prefere ser recebido(a) por um administrador?',
  AJUDA: 'O que ajudaria você a se sentir à vontade? (marque o que quiser)',
  PLATAFORMA: 'Em qual plataforma você prefere participar?'
};

const OP = {
  CIENCIA: 'Li e entendi como as minhas respostas serão usadas',
  FAIXA: { A: '16 a 17 anos', B: '18 a 25 anos', FORA: 'Outra faixa de idade' },
  PART: {
    PARTICIPAR: 'Quero participar das conversas e receber avisos de eventos',
    OBSERVAR: 'Prefiro apenas acompanhar por enquanto (posso mudar de ideia depois)',
    INDECISO: 'Ainda não sei'
  },
  CONTATO: {
    ESCRITO: 'Por mensagem escrita',
    VOZ: 'Por chamada de voz',
    VIDEO: 'Por chamada de vídeo',
    NENHUM: 'Prefiro não ser contatado(a) agora e conhecer o grupo sozinho(a)',
    TANTOFAZ: 'Tanto faz'
  },
  AJUDA: {
    CALMA: 'Ser recebido(a) com calma, sem perguntas pessoais',
    GUIA: 'Receber um resumo das regras e dos canais para ler no meu tempo',
    APRESENTACAO: 'Ter alguém para me mostrar o grupo',
    NADA: 'Nada em especial'
  },
  PLAT: {
    DISCORD: 'Discord',
    WHATSAPP: 'WhatsApp',
    INSTAGRAM: 'Instagram',
    NAOSEI: 'Ainda não sei, quero ver as opções'
  }
};

const STATUS = {
  AGUARDANDO: 'Aguardando acolhimento',
  ANDAMENTO: 'Em acolhimento',
  ACOLHIDO: 'Acolhido',
  SEM_CONTATO: 'Sem contato solicitado',
  SEM_RESPOSTA: 'Sem resposta'
};

const ABA = 'Cadastros';
const CABECALHO = ['ID', 'Data e hora', 'Apelido', 'Faixa de idade', 'Participação', 'Contato preferido',
  'O que ajuda', 'Plataforma', 'Etiquetas', 'Status', 'Responsável', 'Primeiro contato em',
  'Horas até o primeiro contato'];
const COL = { ID: 1, DATA: 2, APELIDO: 3, FAIXA: 4, PART: 5, CONTATO: 6, AJUDA: 7, PLAT: 8,
  ETIQ: 9, STATUS: 10, RESP: 11, PRIMEIRO: 12, HORAS: 13 };
const FORMATO_DATA = 'dd/MM/yyyy HH:mm';

// ===== CRIAÇÃO DO FORMULÁRIO E DA PLANILHA =====
function criarFormulario() {
  validarConfig_();

  const form = FormApp.create(CONFIG.TITULO_FORM);
  form.setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setLimitOneResponsePerUser(false)
    .setProgressBar(true)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Obrigado! Suas respostas foram recebidas. Se você pediu para ser recebido(a), '
      + 'um administrador vai falar com você. Se preferiu entrar sozinho(a), fique à vontade para conhecer '
      + 'o grupo no seu ritmo.');

  let desc = 'Leva cerca de 2 minutos. Serve só para receber você no grupo do jeito que for mais confortável. '
    + 'Não pedimos documentos, e você não precisa contar nada sobre sua história ou sua saúde.';
  if (CONFIG.AVISO_SEGURANCA) {
    desc += '\n\nSe você estiver em perigo ou em sofrimento muito intenso agora, ligue 188 (CVV, 24 horas, '
      + 'gratuito) ou 192 (SAMU).';
  }
  form.setDescription(desc);

  // Página 1: ciência sobre o uso das respostas
  form.addSectionHeaderItem().setTitle('Antes de começar').setHelpText(textoCiencia_());
  form.addCheckboxItem().setTitle(P.CIENCIA).setChoiceValues([OP.CIENCIA]).setRequired(true);

  // Página 2: sobre você
  form.addPageBreakItem().setTitle('Sobre você');
  form.addTextItem()
    .setTitle(P.APELIDO)
    .setHelpText('Pode ser um apelido. É assim que os administradores vão te receber. '
      + 'Se puder, use o mesmo nome do seu perfil na plataforma que escolher.')
    .setRequired(true);
  const faixa = form.addMultipleChoiceItem().setTitle(P.FAIXA).setRequired(true);

  // Página opcional: aviso só para 16–17 anos
  let pgMenor = null;
  if (CONFIG.AVISO_MENORES) {
    pgMenor = form.addPageBreakItem().setTitle('Um aviso para quem tem menos de 18 anos');
    form.addSectionHeaderItem().setTitle('Aviso').setHelpText(CONFIG.AVISO_MENORES);
  }

  // Página 3: como prefere participar
  const pgParticipar = form.addPageBreakItem().setTitle('Como você prefere participar');
  form.addMultipleChoiceItem()
    .setTitle(P.PARTICIPACAO)
    .setHelpText('Você pode mudar de ideia quando quiser.')
    .setChoiceValues([OP.PART.PARTICIPAR, OP.PART.OBSERVAR, OP.PART.INDECISO])
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle(P.CONTATO)
    .setChoiceValues([OP.CONTATO.ESCRITO, OP.CONTATO.VOZ, OP.CONTATO.VIDEO, OP.CONTATO.NENHUM, OP.CONTATO.TANTOFAZ])
    .setRequired(false);
  form.addCheckboxItem()
    .setTitle(P.AJUDA)
    .setHelpText('Opcional. Não precisa contar nada pessoal.')
    .setChoiceValues([OP.AJUDA.CALMA, OP.AJUDA.GUIA, OP.AJUDA.APRESENTACAO, OP.AJUDA.NADA])
    .setRequired(false);

  // Página 4: plataforma
  form.addPageBreakItem().setTitle('Onde você quer participar');
  const plat = form.addMultipleChoiceItem().setTitle(P.PLATAFORMA).setRequired(true);

  // Páginas finais: uma por plataforma (cada uma termina enviando o formulário)
  const pgDiscord = paginaLink_(form, OP.PLAT.DISCORD, [CONFIG.LINKS.DISCORD]);
  const pgWhats = paginaLink_(form, OP.PLAT.WHATSAPP, [CONFIG.LINKS.WHATSAPP]);
  const pgInsta = paginaLink_(form, OP.PLAT.INSTAGRAM, [CONFIG.LINKS.INSTAGRAM]);
  const pgTodos = paginaLink_(form, 'qualquer uma das plataformas', [
    'Discord: ' + CONFIG.LINKS.DISCORD,
    'WhatsApp: ' + CONFIG.LINKS.WHATSAPP,
    'Instagram: ' + CONFIG.LINKS.INSTAGRAM]);

  // Página para quem está fora da faixa de idade (não segue o cadastro)
  const pgFora = form.addPageBreakItem().setTitle('Obrigado pelo interesse');
  let textoFora = 'O Projeto Aurora é voltado a jovens de 16 a 25 anos, então não vamos seguir com o cadastro '
    + 'por aqui. Se você acha que houve um engano, fale com os administradores: ' + CONFIG.CANAL_DUVIDAS + '.';
  if (CONFIG.AVISO_SEGURANCA) {
    textoFora += '\n\nSe você precisar conversar com alguém agora, o CVV atende pelo 188, 24 horas, de graça.';
  }
  form.addSectionHeaderItem().setTitle('Obrigado').setHelpText(textoFora);
  pgFora.setGoToPage(FormApp.PageNavigationType.SUBMIT);

  // Desvios (precisam ser definidos depois de criar as páginas de destino)
  faixa.setChoices([
    faixa.createChoice(OP.FAIXA.A, pgMenor || pgParticipar),
    faixa.createChoice(OP.FAIXA.B, pgParticipar),
    faixa.createChoice(OP.FAIXA.FORA, pgFora)
  ]);
  plat.setChoices([
    plat.createChoice(OP.PLAT.DISCORD, pgDiscord),
    plat.createChoice(OP.PLAT.WHATSAPP, pgWhats),
    plat.createChoice(OP.PLAT.INSTAGRAM, pgInsta),
    plat.createChoice(OP.PLAT.NAOSEI, pgTodos)
  ]);

  // Planilha restrita
  const ss = SpreadsheetApp.create('Projeto Aurora — Cadastros (acesso restrito)');
  prepararPlanilha_(ss);
  if (CONFIG.EDITORES.length) ss.addEditors(CONFIG.EDITORES);

  PropertiesService.getScriptProperties().setProperties({
    FORM_ID: form.getId(), SHEET_ID: ss.getId(), ULTIMO_ID: '0', PROX_ADMIN: '0'
  });
  ScriptApp.newTrigger('aoEnviarFormulario').forForm(form).onFormSubmit().create();

  Logger.log('Formulário (editar): ' + form.getEditUrl());
  Logger.log('Formulário (link público): ' + form.getPublishedUrl());
  Logger.log('Planilha: ' + ss.getUrl());
}

function paginaLink_(form, nome, linhas) {
  const pg = form.addPageBreakItem().setTitle('Pronto! Agora é só entrar: ' + nome);
  form.addSectionHeaderItem()
    .setTitle('Seu link')
    .setHelpText(linhas.join('\n') + '\n\nDepois de abrir o link, volte aqui e clique em Enviar. '
      + 'Se você pediu para ser recebido(a), um administrador vai falar com você. '
      + 'Se preferiu entrar sozinho(a), fique à vontade para conhecer o grupo no seu ritmo.');
  pg.setGoToPage(FormApp.PageNavigationType.SUBMIT);
  return pg;
}

function textoCiencia_() {
  return 'Quem vê as respostas: só os administradores do Projeto Aurora.\n'
    + 'Para que usamos: para receber você no grupo e organizar o acolhimento. Não usamos para outra finalidade.\n'
    + 'O que não pedimos: documentos, telefone, e-mail, nem qualquer informação sobre sua saúde ou sua história.\n'
    + 'Por quanto tempo guardamos: ' + CONFIG.PRAZO_GUARDA + '.\n'
    + 'Seus direitos: você pode pedir para corrigir ou apagar suas respostas quando quiser, por '
    + CONFIG.CANAL_DUVIDAS + '.';
}

function prepararPlanilha_(ss) {
  const sh = ss.getSheets()[0];
  sh.setName(ABA);
  sh.getRange(1, 1, 1, CABECALHO.length).setValues([CABECALHO]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const regra = SpreadsheetApp.newDataValidation().requireValueInList(Object.values(STATUS), true).build();
  sh.getRange(2, COL.STATUS, 999, 1).setDataValidation(regra);
  sh.getRange(2, COL.DATA, 999, 1).setNumberFormat(FORMATO_DATA);
  sh.getRange(2, COL.PRIMEIRO, 999, 1).setNumberFormat(FORMATO_DATA);
}

function validarConfig_() {
  const valores = [CONFIG.LINKS.DISCORD, CONFIG.LINKS.WHATSAPP, CONFIG.LINKS.INSTAGRAM, CONFIG.EMAIL_AVISO,
    CONFIG.CANAL_DUVIDAS, CONFIG.PRAZO_GUARDA];
  if (valores.some(function (v) { return String(v).indexOf('COLE_AQUI') === 0; })) {
    throw new Error('Preencha todos os campos COLE_AQUI em CONFIG antes de criar o formulário.');
  }
  if (!CONFIG.ADMINS_ROTACAO.length) throw new Error('Informe ao menos um nome em ADMINS_ROTACAO.');
}

// ===== 4. AUTOMAÇÃO A CADA ENVIO =====
function aoEnviarFormulario(e) {
  const dados = lerResposta_(e.response);
  if (dados.faixa === OP.FAIXA.FORA) return; // fora da faixa: não registra
  registrar_(dados, { semEmail: false });
}

function lerResposta_(response) {
  const d = { apelido: '', faixa: '', participacao: '', contato: '', ajuda: [], plataforma: '' };
  response.getItemResponses().forEach(function (ir) {
    const titulo = ir.getItem().getTitle();
    const r = ir.getResponse();
    if (titulo === P.APELIDO) d.apelido = limpar_(r);
    else if (titulo === P.FAIXA) d.faixa = r;
    else if (titulo === P.PARTICIPACAO) d.participacao = r;
    else if (titulo === P.CONTATO) d.contato = r;
    else if (titulo === P.AJUDA) d.ajuda = Array.isArray(r) ? r : [r];
    else if (titulo === P.PLATAFORMA) d.plataforma = r;
  });
  return d;
}

function registrar_(d, opcoes) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sh = ss.getSheetByName(ABA);

    const id = proximoId_(props);
    const etiquetas = calcularEtiquetas_(d);
    const semContato = d.contato === OP.CONTATO.NENHUM;
    const status = semContato ? STATUS.SEM_CONTATO : STATUS.AGUARDANDO;
    const responsavel = semContato ? '' : proximoAdmin_(props);

    sh.appendRow([id, new Date(), d.apelido, d.faixa, d.participacao, d.contato || '',
      (d.ajuda || []).join('; '), d.plataforma, etiquetas.join(', '), status, responsavel, '', '']);
    const linha = sh.getLastRow();
    sh.getRange(linha, COL.DATA).setNumberFormat(FORMATO_DATA);
    sh.getRange(linha, COL.HORAS).setFormula(
      '=IF(L' + linha + '="","",ROUND((L' + linha + '-B' + linha + ')*24,1))');

    if (!(opcoes && opcoes.semEmail)) avisar_(ss, id, d, etiquetas, status, responsavel);
  } finally {
    lock.releaseLock();
  }
}

function avisar_(ss, id, d, etiquetas, status, responsavel) {
  try {
    const corpo = [
      'Apelido: ' + d.apelido,
      'Plataforma: ' + d.plataforma,
      'Etiquetas: ' + etiquetas.join(', '),
      'Status: ' + status,
      'Responsável: ' + (responsavel || '(ninguém: a pessoa pediu para não ser contatada agora)'),
      '',
      'Planilha: ' + ss.getUrl()
    ].join('\n');
    MailApp.sendEmail(CONFIG.EMAIL_AVISO, 'Novo cadastro ' + id + ' — ' + d.plataforma, corpo);
  } catch (erro) {
    Logger.log('Não foi possível enviar o aviso: ' + erro); // o cadastro já foi gravado
  }
}

function proximoId_(props) {
  const n = Number(props.getProperty('ULTIMO_ID') || 0) + 1;
  props.setProperty('ULTIMO_ID', String(n));
  return 'AUR-' + ('0000' + n).slice(-4);
}

function proximoAdmin_(props) {
  const lista = CONFIG.ADMINS_ROTACAO;
  const i = Number(props.getProperty('PROX_ADMIN') || 0) % lista.length;
  props.setProperty('PROX_ADMIN', String(i + 1));
  return lista[i];
}

function calcularEtiquetas_(d) {
  const t = [];
  if (d.faixa === OP.FAIXA.A) t.push('MENOR_DE_18');
  const part = {};
  part[OP.PART.PARTICIPAR] = 'PARTICIPAR_E_AVISOS';
  part[OP.PART.OBSERVAR] = 'APENAS_OBSERVAR';
  part[OP.PART.INDECISO] = 'PARTICIPACAO_INDEFINIDA';
  if (part[d.participacao]) t.push(part[d.participacao]);
  const contato = {};
  contato[OP.CONTATO.ESCRITO] = 'CONTATO_ESCRITO';
  contato[OP.CONTATO.VOZ] = 'CONTATO_VOZ';
  contato[OP.CONTATO.VIDEO] = 'CONTATO_VIDEO';
  contato[OP.CONTATO.NENHUM] = 'SEM_CONTATO';
  if (contato[d.contato]) t.push(contato[d.contato]);
  const ajuda = {};
  ajuda[OP.AJUDA.CALMA] = 'RITMO_CALMO';
  ajuda[OP.AJUDA.GUIA] = 'GUIA_DO_GRUPO';
  ajuda[OP.AJUDA.APRESENTACAO] = 'APRESENTACAO_GUIADA';
  (d.ajuda || []).forEach(function (a) { if (ajuda[a]) t.push(ajuda[a]); });
  const plat = {};
  plat[OP.PLAT.DISCORD] = 'DISCORD';
  plat[OP.PLAT.WHATSAPP] = 'WHATSAPP';
  plat[OP.PLAT.INSTAGRAM] = 'INSTAGRAM';
  if (plat[d.plataforma]) t.push(plat[d.plataforma]);
  return t;
}

// Evita que um apelido vire fórmula na planilha e limita o tamanho
function limpar_(texto) {
  let s = String(texto == null ? '' : texto).replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// ===== TESTES COM DADOS FICTÍCIOS =====
// Simula n entradas sem enviar e-mails (para testar a planilha, as etiquetas e a divisão de responsáveis).
function simularEntradas(n) {
  const total = n || 8;
  const partes = [OP.PART.PARTICIPAR, OP.PART.OBSERVAR, OP.PART.INDECISO];
  const contatos = [OP.CONTATO.ESCRITO, OP.CONTATO.VOZ, OP.CONTATO.NENHUM, OP.CONTATO.TANTOFAZ];
  const plats = [OP.PLAT.DISCORD, OP.PLAT.WHATSAPP, OP.PLAT.INSTAGRAM];
  for (let i = 1; i <= total; i++) {
    registrar_({
      apelido: 'TESTE ' + ('00' + i).slice(-2),
      faixa: i % 4 === 0 ? OP.FAIXA.A : OP.FAIXA.B,
      participacao: partes[i % partes.length],
      contato: contatos[i % contatos.length],
      ajuda: i % 2 === 0 ? [OP.AJUDA.CALMA] : [],
      plataforma: plats[i % plats.length]
    }, { semEmail: true });
  }
}

function simular37() { simularEntradas(37); }
