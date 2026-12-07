# Império do Amor V3 — entrada direta, sem Firebase

Esta versão substitui PINs por seleção de perfil. Não é um aplicativo autenticado: qualquer pessoa com acesso ao endereço pode selecionar qualquer perfil, consultar, alterar e excluir dados. O cookie apenas lembra a seleção. A regra de revelar respostas após ambos registrarem é uma regra de interface, não garantia de sigilo. Use somente com concordância dos dois e evite armazenar informações íntimas reais sem proteção de acesso externa. Repositório privado e noindex não protegem a hospedagem.

## Publicação
1. Extraia o ZIP e envie seu conteúdo à raiz do repositório privado já conectado ao projeto Vercel `imperioamordeanneerhuan`, substituindo os arquivos anteriores. Remova `public/config.js` e `firestore.rules` se ainda existirem. Commit na branch main.
2. Mantenha Framework Other, Root Directory `./`, Output Directory `public`, Build Command vazio, Node.js >=20 suportado pela Vercel. Não há dependências externas npm.
3. O único requisito de ambiente é o par REST URL/token de escrita do Upstash, configurado pela integração. São aceitos os prefixos STORAGE_REST_API, STORAGE_REDIS_REST, STORAGE_REST, STORAGE_KV_REST_API, STORAGE_UPSTASH_REDIS_REST, KV_REST_API e UPSTASH_REDIS_REST (sufixos _URL e _TOKEN). Não exponha os valores no GitHub ou navegador. RHUAN_PIN, ANNE_PIN e SESSION_SECRET não são utilizados e podem ser removidos.
4. Faça deploy da main (ou Redeploy da nova implantação se necessário). Abra o endereço de produção, toque no personagem desejado. Trocar perfil retorna à seleção. A escolha é lembrada até 30 dias, salvo troca de perfil ou limpeza de cookies. Os registros da V2 no mesmo banco e ambiente são preservados. Firebase V1 não é migrado.
5. Teste nos dois celulares. A atualização ocorre a cada 60 segundos enquanto aberto e ao retornar ao app. Preview usa namespace separado de produção.

## Testes e limites
- `npm test` usa Redis simulado e testa seleção, calendário compartilhado, check-ins, convites e preferências. A sintaxe JS foi conferida. Ainda falta testar o navegador e o banco real na implantação.
- Personagens são ilustrações animadas via CSS, não modelos 3D articulados. Lembretes internos opcionais; sem push.
- O termômetro é lúdico, não mede amor ou qualidade do relacionamento. Convites são opcionais.
