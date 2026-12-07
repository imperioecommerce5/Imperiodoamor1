# Império do Amor — v1

Aplicativo web responsivo para duas pessoas. Código estático, sem instalação de dependências nem build. Os avatares são ilustrações com animação CSS e troca de cena; não são modelos 3D articulados.

## 1. Firebase (projeto novo e separado)

1. Abra https://console.firebase.google.com/ e crie um projeto `imperio-do-amor` (nome/ID disponível). Analytics é opcional.
2. Em Visão geral do projeto, adicione um aplicativo Web (ícone `</>`). Registre o app, sem Firebase Hosting. Copie os valores de `firebaseConfig` para `public/config.js`; mantenha as exportações `firebaseConfig` e `couple`.
3. Em Build > Authentication > Get started > Sign-in method, habilite Email/Password. Em Users > Add user, crie as duas contas, com e-mails diferentes e senhas fortes e diferentes. Não coloque senhas em nenhum arquivo.
4. Copie o UID de cada conta para os respectivos campos em `public/config.js` e substitua todas as ocorrências de `UID_RHUAN` e `UID_ANNE` em `firestore.rules` pelos mesmos UIDs. Não confunda UID com e-mail.
5. Em Build > Firestore Database, crie um banco padrão (Standard), em modo de produção. Escolha a região cuidadosamente. Abra Rules, cole todo o conteúdo de `firestore.rules` já preenchido e clique Publish. Não use modo de teste nem regras abertas. As regras permitem apenas os dois UIDs, impedem que uma conta escreva a vontade da outra e escondem a resposta do outro até o próprio check-in.
6. Não é necessário criar coleções manualmente. Elas surgem com os primeiros registros.

## 2. GitHub

1. Extraia o ZIP. Crie um repositório privado em https://github.com/new, com nome `imperio-do-amor`.
2. Suba os itens `public/` (com sua subpasta `assets/` e todos os arquivos), `vercel.json`, `firestore.rules` e `README.md` para a raiz do repositório. Pelo navegador, Add file > Upload files e arraste a pasta public e os outros arquivos. Se o navegador não preservar diretórios, use o GitHub Desktop ou Git. Não suba o ZIP em vez dos arquivos.
3. Commit na branch `main`. Confirme que `public/index.html` existe no repositório.

## 3. Vercel

1. Acesse https://vercel.com/new, conecte a conta GitHub e permita acesso ao repositório privado recém-criado.
2. Import ao lado de `imperio-do-amor`. Project Name: a seu gosto. Framework Preset: Other. Root Directory: raiz (`./`). Output Directory: `public` (já definido no vercel.json). Build Command: vazio/sem build. Install Command: vazio. Environment Variables: nenhuma obrigatória para esta arquitetura.
3. Clique Deploy. Abra o domínio de produção `.vercel.app`. Em Settings > Git, confirme que a Production Branch é `main` (quando exibida). Os commits futuros em main geram novas publicações.
4. No Firebase, Authentication > Settings > Authorized domains, adicione o domínio da Vercel (sem https://). Se usar domínio próprio, adicione também.
5. Entre com as duas contas em celulares/navegadores distintos e teste: marcar um dia e verificar no outro aparelho; registrar desejo em apenas uma conta e confirmar que a outra não o vê antes de responder; responder nas duas contas; remover registro e atualizar; enviar e aceitar/recusar convite. Teste que uma terceira conta não acessa o banco. O app não foi conectado a um Firebase real durante a criação do pacote.

## 4. Instalar na tela inicial

No iPhone, abra o endereço HTTPS no Safari > Compartilhar > Adicionar à Tela de Início. No Android, Chrome > menu > Adicionar à tela inicial (ou Instalar, se oferecido). Requer internet para autenticação e sincronização. Não há funcionamento offline nem notificações push nesta versão.

## Privacidade e decisões

- Repositório privado não torna a URL da Vercel privada. Os dados íntimos ficam no Firestore, protegidos pelas regras e pelas contas. A página, o código cliente, os nomes/UIDs configurados e os arquivos de avatar são ativos públicos da hospedagem; quem souber a URL pode acessá-los. Não publique as imagens pessoais se isso não for aceitável. Substitua os WebP por avatares genéricos ou use proteção de acesso da hospedagem se disponível para seu plano. Não inclua a foto original. O projeto contém somente as ilustrações dos dois adultos.
- O `firebaseConfig` Web e os UIDs não são senhas; não inclua chave de conta de serviço, token privado ou credenciais administrativas.
- Sessão do Firebase limitada à sessão do navegador. Nenhum registro íntimo é armazenado em localStorage pelo aplicativo. Firebase armazena dados no servidor; não há criptografia ponta a ponta. Respostas vistas anteriormente não podem ser “desvistas”.
- Lembretes são opcionais e ficam ativos somente na sessão atual. Convites são exibidos no app, sem push. Aceitar convite não equivale a consentimento para intimidade.
- O termômetro considera até 60 pontos por frequência (10 por dia registrado nos últimos 30 dias, teto de 60) e até 40 por recência (40 menos 5 por dia desde o último registro, mínimo zero). Sem registros, não exibe pontuação. Mede registros, não a saúde do relacionamento. Um registro por dia, sem limite de dias.
- Antes da configuração, há modo de demonstração com dados fictícios que não são persistidos. Após preencher config.js, o modo de demonstração desaparece.
- Se necessário, teste localmente com `python -m http.server 8000 --directory public` na raiz; abra http://localhost:8000. Não abra index.html diretamente via file://.
