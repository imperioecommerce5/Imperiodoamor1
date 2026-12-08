export const questions=[
  "O que te fez rir hoje?",
  "Qual foi a melhor surpresa da sua semana?",
  "Que coisa pequena deixou seu dia melhor?",
  "Qual seria um domingo perfeito em casa?",
  "Que hábito nosso deixa a casa com a nossa cara?",
  "Qual comida te dá sensação de lar?",
  "Qual parte do dia você mais gosta de dividir comigo?",
  "Que música combina com o dia de hoje?",
  "Que pequeno ritual nosso você repetiria mais?",
  "Qual seria o nome de um episódio sobre nosso dia de hoje?",
  "Se a gente tivesse uma hora livre agora, o que faria?",
  "O que foi mais leve do que você esperava esta semana?",
  "Qual detalhe você lembra do nosso primeiro encontro?",
  "Qual foi nosso passeio mais engraçado?",
  "Que música te leva pra uma história nossa?",
  "Qual foto nossa você colocaria num porta-retrato?",
  "Qual perrengue nosso virou uma boa lembrança?",
  "Quando a gente fez você pensar: ainda bem que estamos juntos?",
  "Que cheiro te faz lembrar de uma época nossa?",
  "Qual brincadeira interna nossa explica melhor a gente?",
  "Qual comida traz de volta uma lembrança nossa?",
  "De que dia simples nosso você guarda carinho?",
  "Qual foi uma surpresa minha que você ainda lembra?",
  "O que você contaria para nós mesmos no começo da relação?",
  "Que gesto meu fez diferença nesta semana?",
  "Qual jeito de dar bom-dia você mais gosta?",
  "O que te faz se sentir ouvido por mim?",
  "Qual elogio você gosta de receber de mim?",
  "Como eu percebo que você precisa de um abraço?",
  "Qual detalhe meu você acha fofo?",
  "O que você admira em mim e nem sempre fala?",
  "Qual foi a última vez que você se sentiu cuidado por mim?",
  "O que é um dia romântico pra você sem gastar dinheiro?",
  "Que detalhe você gosta quando eu preparo algo pra nós?",
  "Qual é o seu jeito favorito de terminar o dia comigo?",
  "Que pergunta minha você gostaria de ouvir mais vezes?",
  "Que passeio de um dia você faria comigo?",
  "Qual coisa simples a gente devia aprender juntos?",
  "O que você quer que nunca mude na nossa rotina?",
  "Que tradição nova você inventaria para nós?",
  "Se a gente abrisse um café, que nome teria?",
  "Quem seria melhor numa gincana de casal e por quê?",
  "Se nossa casa tivesse uma trilha sonora, qual seria a primeira faixa?",
  "Que invenção salvaria nossa rotina?",
  "Que lugar você quer conhecer comigo sem precisar ser uma viagem longa?",
  "Qual desafio bobo você toparia só pra gente rir?",
  "Daqui a um ano, o que você gostaria que a gente celebrasse?",
  "Se tivéssemos uma manhã sem obrigações, como ela começaria?"
];

const DAY_MS=86400000;
const QUESTION_START=Date.UTC(2026,11,8);
export function questionOf(day){
 const elapsed=Math.round((Date.parse(day+'T00:00:00Z')-QUESTION_START)/DAY_MS);
 const index=((elapsed%questions.length)+questions.length)%questions.length;
 return questions[index]??questions[0];
}
const moods={
 rejoice:new Set(['feliz','animado','empolgado','orgulhoso','grato']),
 rest:new Set(['cansado','exausto','sobrecarregado']),
 listen:new Set(['estressado','irritado','triste','ansioso','preocupado']),
 close:new Set(['carente','saudade']),
};
const includes=(ids,group)=>ids.some(id=>moods[group].has(id));
const tales={
 space:{title:'Cada um no seu tempo',text:'Hoje, dar espaço também é um jeito de cuidar.',icon:'🌿'},
 mixed:{title:'Um chega perto, o outro respira',text:'Dá pra dividir a alegria e o descanso, sem achar que os dois precisam sentir a mesma coisa.',icon:'🌙'},
 rest:{title:'Pausa juntos',text:'O dia já pediu bastante. Aqui vocês podem só ficar perto.',icon:'☕'},
 listen:{title:'Um espaço pra conversar',text:'Se der vontade de conversar, o outro pode só escutar.',icon:'💬'},
 rejoice:{title:'Um brinde ao dia',text:'Uma boa notícia fica ainda mais gostosa quando dá pra dividir.',icon:'✨'},
 close:{title:'Mais pertinho',text:'Um reencontro de fim de dia, no ritmo de vocês.',icon:'💕'},
 calm:{title:'Uma pausa a dois',text:'Tem dia que estar ali, lado a lado, já basta.',icon:'🫶'},
};
export function togetherScene(mine=[],theirs=[]){
 if(!mine.length||!theirs.length)return null;
 const ids=[...mine,...theirs];
 const key=ids.includes('espaco')?'space':includes(ids,'rejoice')&&(includes(ids,'rest')||includes(ids,'listen'))?'mixed':
  includes(ids,'listen')?'listen':includes(ids,'rest')?'rest':includes(ids,'rejoice')?'rejoice':includes(ids,'close')?'close':'calm';
 return {key,...tales[key]};
}
