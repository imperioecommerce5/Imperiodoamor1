# Império do Amor V8 — humor de hoje e termômetro semanal

Esta versão mantém a seleção de perfil sem PIN e o banco existente. Não é um aplicativo autenticado: qualquer pessoa com acesso ao endereço pode selecionar qualquer perfil, consultar, alterar e excluir dados. O cookie apenas lembra a seleção. A regra de revelar respostas após ambos registrarem é uma regra de interface, não garantia de sigilo. Use somente com concordância dos dois. Antes de publicar esta versão, prefira um repositório privado e proteja o endereço do aplicativo com controle de acesso para os dois. Não publique os convites íntimos em repositório aberto. Repositório privado e noindex não protegem a hospedagem.

## Publicação
1. Extraia o ZIP e envie seu conteúdo à raiz do repositório privado já conectado ao projeto Vercel `imperioamordeanneerhuan`, substituindo os arquivos anteriores. Remova `public/config.js` e `firestore.rules` se ainda existirem. Commit na branch main.
2. Mantenha Framework Other, Root Directory `./`, Output Directory `public`, Build Command vazio, Node.js >=20 suportado pela Vercel. Não há dependências externas npm.
3. O único requisito de ambiente é o par REST URL/token de escrita do Upstash, configurado pela integração. São aceitos os prefixos STORAGE_REST_API, STORAGE_REDIS_REST, STORAGE_REST, STORAGE_KV_REST_API, STORAGE_UPSTASH_REDIS_REST, KV_REST_API e UPSTASH_REDIS_REST (sufixos _URL e _TOKEN). Não exponha os valores no GitHub ou navegador. RHUAN_PIN, ANNE_PIN e SESSION_SECRET não são utilizados e podem ser removidos.
4. Faça deploy da main (ou Redeploy da nova implantação se necessário). Abra o endereço de produção, toque no personagem desejado. Trocar perfil retorna à seleção. A escolha é lembrada até 30 dias, salvo troca de perfil ou limpeza de cookies. Os registros existentes no mesmo banco e ambiente são preservados. O humor é um campo novo e separado. Nenhuma migração ou limpeza do banco é necessária. Firebase V1 não é migrado.
5. Teste nos dois celulares. A atualização ocorre a cada 60 segundos enquanto aberto e ao retornar ao app. Preview usa namespace separado de produção.

## Testes e limites
- `npm test` usa Redis simulado e testa seleção, calendário compartilhado, check-ins, convites e preferências. Inclui testes para virada no domingo, faixas semanais, seleção de humor, privacidade de interface e convites por perfil. Banco de produção não é acessado pelos testes.
- Personagens têm artes renderizadas com visual 3D, poses diferentes por família de humor e animação em CSS com respeito à preferência de menos movimento; não usam modelos 3D articulados. Lembretes internos opcionais; sem push.
- O termômetro é lúdico, não mede amor ou qualidade do relacionamento. Convites são opcionais.

## O que mudou
- Login com close individual em WebP transparente; a foto do casal permanece no topo.
- Termômetro de domingo a sábado: zero dias, 1 dia ou 2 dias ou mais. Os registros antigos ficam no histórico.
- No check-in, escolha até dois humores e salve junto com o nível de vontade. O humor aparece para o outro perfil sem precisar responder; o nível de vontade continua oculto até os dois responderem. Tocar no humor do outro abre até três sugestões, sem presentes pelo app.
- Quatro convites por perfil, com duas frases compartilhadas. Convites e registros antigos são preservados.

- V5: cartões de corpo inteiro em primeiro lugar, painel de close com reações alternáveis, nove poses e nove retratos por personagem, chinelos e layout para tablet e desktop.

- V6: roupas alternativas só em Sintonia, termômetro circular de Gelo a Pegando fogo (4+ dias) e seis cenas de confirmação dentro do app. A confirmação só aparece para quem salva um novo registro, sem push; a contagem continua sendo por dia, de domingo a sábado.

- V7: datas do casal, recado diário, 48 perguntas, interações dos dois personagens, convites agrupados e calendário menstrual. O histórico menstrual é local. O resumo é compartilhado por código opcional, criptografado no dispositivo e revogável. Sem contracepção ou previsão confirmada.

- V8: Início virou resumo com avisos de recado/reação novos. Cenas interativas e envio de expressões ficaram em Sintonia. Lido é lembrado por perfil neste navegador. O app mostra a última reação do dia, sem push.
