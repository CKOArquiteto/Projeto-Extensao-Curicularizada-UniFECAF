# Projeto Aurora — Formulário de acolhimento (MVP)

Reformulação do formulário de admissão do Projeto Aurora, com automação do cadastro.
Projeto Prático de Extensão — GTI — UniFECAF.

> **Dados reais não vão para este repositório.** Mantenha os valores `COLE_AQUI...` em `Codigo.gs`
> ao publicar. Nos testes, use apenas dados fictícios.

## O que o formulário pede (7 itens, cerca de 2 minutos)

| Página | Pergunta | Tipo | Obrigatória | Para que serve |
|---|---|---|---|---|
| 1 | Ciência sobre o uso das respostas | Caixa de seleção | Sim | Informar quem vê, para que usa, por quanto tempo guarda e como pedir correção ou exclusão |
| 2 | Como podemos te chamar? | Texto curto | Sim | Os administradores recebem a pessoa por esse nome (pode ser apelido) |
| 2 | Qual é a sua faixa de idade? | Escolha única | Sim | 16 a 17, 18 a 25 ou outra faixa (esta encerra o cadastro com mensagem gentil) |
| 3 | Como você gostaria de participar no começo? | Escolha única | Sim | Participar e receber avisos, apenas acompanhar, ou ainda não sei |
| 3 | Como prefere ser recebido(a) por um administrador? | Escolha única | Não | Mensagem escrita, voz, vídeo, não ser contatado(a) agora ou tanto faz |
| 3 | O que ajudaria você a se sentir à vontade? | Caixa de seleção | Não | Opções prontas, sem texto livre |
| 4 | Em qual plataforma você prefere participar? | Escolha única | Sim | Leva à página com o link da plataforma escolhida |

**Não pedimos:** documentos, telefone, e-mail, nome completo, nem qualquer informação sobre saúde ou história pessoal.

Cada plataforma tem uma página final com o seu link: Discord, WhatsApp, Instagram, ou "ainda não sei", que mostra os três.

## Etiquetas automáticas

| Resposta | Etiqueta |
|---|---|
| 16 a 17 anos | `MENOR_DE_18` |
| Participar e receber avisos / apenas acompanhar / ainda não sei | `PARTICIPAR_E_AVISOS` / `APENAS_OBSERVAR` / `PARTICIPACAO_INDEFINIDA` |
| Contato escrito / voz / vídeo / não contatar | `CONTATO_ESCRITO` / `CONTATO_VOZ` / `CONTATO_VIDEO` / `SEM_CONTATO` |
| O que ajuda | `RITMO_CALMO`, `GUIA_DO_GRUPO`, `APRESENTACAO_GUIADA` |
| Plataforma | `DISCORD`, `WHATSAPP`, `INSTAGRAM` |

Quem escolhe "prefiro não ser contatado(a) agora" recebe o status **Sem contato solicitado** e **nenhum responsável**.

## Como instalar (cerca de 15 minutos)

1. Entre com a **conta do grupo** (não com uma conta pessoal) em script.google.com e crie um projeto novo.
2. Cole o conteúdo de `Codigo.gs`.
3. Preencha o bloco `CONFIG` no topo: links dos grupos, e-mail que recebe os avisos, e-mails dos administradores com acesso à planilha, nomes para o rodízio, canal de dúvidas e prazo de guarda.
4. Execute `criarFormulario` e autorize as permissões. Os links do formulário e da planilha aparecem no **Registro de execução**.
5. Teste com `simularEntradas(8)`, depois com 22 e 37, e confira a planilha. Apague os testes com `limparTestes`.
6. Envie o formulário de verdade apenas com dados fictícios, para conferir o aviso por e-mail e a coluna "Horas até o primeiro contato".

## Como medir os indicadores

- **Tempo até o primeiro acolhimento:** o administrador preenche "Primeiro contato em", e a coluna "Horas até o primeiro contato" calcula sozinha.
- **Cadastros completos / com erro:** conte as linhas com campos obrigatórios vazios ou apelidos repetidos.
- **Tempo por cadastro:** cronometre nas sessões de teste, com o processo antigo e com o novo.

## Decisões que cabem aos administradores

- **Política para 16 e 17 anos.** O campo `AVISO_MENORES` aceita o texto que será mostrado só a essa faixa (por exemplo, sobre autorização do responsável). Eu não defini essa regra.
- **Prazo de guarda e canal de pedidos de correção ou exclusão** (`PRAZO_GUARDA`, `CANAL_DUVIDAS`).
- **Aviso de segurança com CVV 188 e SAMU 192** (`AVISO_SEGURANCA`). É uma sugestão e precisa de aprovação.
- **Pessoas fora da faixa de idade:** hoje elas recebem uma mensagem e não são registradas. Confirme se é essa a política.

## Segurança e limites

- Ative a **verificação em duas etapas** na conta do grupo e compartilhe a planilha **só com os administradores**.
- O Google Forms **também guarda as respostas** dentro do próprio formulário, além da planilha. Defina se serão apagadas de lá depois de copiadas.
- O aviso por e-mail usa um único destinatário, para não estourar a cota diária de contas gratuitas (cerca de 100 destinatários por dia). Confira a cota vigente na documentação do Google.
- **WhatsApp e Instagram:** não há automação dentro dos grupos. A ligação entre o cadastro e a pessoa depende de ela usar, no formulário, o mesmo nome do perfil.
- Entradas de pessoas fora da faixa ficam só no Forms, e não na planilha.
