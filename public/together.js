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
// Determine the gesture in a fixed character order, not from the viewer's perspective.
const bright=new Set(['feliz','animado','empolgado','orgulhoso','grato']);
const care=new Set(['cansado','exausto','sobrecarregado','estressado','irritado','triste','ansioso','preocupado']);
const near=new Set(['carente','saudade']);
const has=(ids,group)=>ids.some(id=>group.has(id));
const tales={
 'care-anne':{title:'Rhuan acolhe Anne',text:'Rhuan se aproxima e passa o braço pelos ombros da Anne. Hoje, o carinho é por conta dele.',alt:'Rhuan envolve os ombros da Anne e ela se aconchega nele no sofá.'},
 'care-rhuan':{title:'Anne acolhe Rhuan',text:'Anne chega perto e oferece o ombro. Rhuan se apoia nela e tira um peso do dia.',alt:'Anne acolhe Rhuan, que descansa a cabeça no ombro dela.'},
 'rest':{title:'Uma pausa debaixo da manta',text:'O dia pesou pros dois. Eles dividem a manta e ficam pertinho, sem pressa de conversar.',alt:'No sofá, Rhuan e Anne encostam as cabeças e compartilham uma manta.'},
 'celebrate':{title:'Toca aqui!',text:'Os dois estão pra cima. Eles juntam as mãos num toque de vitória.',alt:'Rhuan e Anne sorriem e batem as palmas um na mão do outro.'},
 'coffee':{title:'Café e conversa',text:'Um conta do dia, o outro presta atenção. Até as canecas se encontram.',alt:'Rhuan e Anne conversam no sofá e encostam suas canecas.'},
 'embrace':{title:'Um abraço apertado',text:'Bateu saudade ou vontade de um carinho. Os dois se encontram num abraço.',alt:'Anne e Rhuan se abraçam juntinhos, rosto com rosto.'},
 'space-anne':{title:'Carinho sem invadir',text:'Rhuan deixa uma caneca por perto e dá espaço pra Anne ficar no canto dela.',alt:'Rhuan deixa uma caneca na mesa perto de Anne e não interrompe a leitura dela.'},
 'space-rhuan':{title:'Carinho sem invadir',text:'Anne deixa uma caneca por perto e dá espaço pro Rhuan ficar no canto dele.',alt:'Anne deixa uma caneca na mesa perto de Rhuan e não interrompe a leitura dele.'}
};
export function togetherScene(rhuan=[],anne=[]){
 if(!rhuan.length||!anne.length)return null;
 const rSpace=rhuan.includes('espaco'), aSpace=anne.includes('espaco'), rCare=has(rhuan,care), aCare=has(anne,care);
 const key=rSpace?'space-rhuan':aSpace?'space-anne':rCare&&aCare?'rest':rCare?'care-rhuan':aCare?'care-anne':
  has(rhuan,near)||has(anne,near)?'embrace':has(rhuan,bright)&&has(anne,bright)?'celebrate':'coffee';
 const scene={key,...tales[key]};
 if(rSpace&&aSpace)scene.text='Hoje os dois pediram espaço. Dá pra fazer um carinho e depois deixar cada um no seu canto.';
 return scene;
}

// Visible captions reflect the check-in; illustration alt text stays descriptive.
const carePhrases={
 cansado:['cansado','cansada'],exausto:['exausto','exausta'],sobrecarregado:['sobrecarregado','sobrecarregada'],
 estressado:['estressado','estressada'],irritado:['irritado','irritada'],triste:['triste','triste'],
 ansioso:['ansioso','ansiosa'],preocupado:['preocupado','preocupada'],
};
export function sceneCaption(key,rhuan=[],anne=[]){
 const feeling=(ids,f)=>carePhrases[ids.find(id=>Object.hasOwn(carePhrases,id))]?.[f];
 if(key==='care-anne')return [feeling(anne,1)?'Anne tá '+feeling(anne,1)+' hoje.':'Hoje a Anne precisa de carinho.','Hoje o carinho é por conta dele.'];
 if(key==='care-rhuan')return [feeling(rhuan,0)?'Rhuan tá '+feeling(rhuan,0)+' hoje.':'Hoje o Rhuan precisa de carinho.','Hoje o carinho é por conta dela.'];
 if(rhuan.includes('espaco')&&anne.includes('espaco'))return ['Hoje os dois precisam de um tempinho.','Dar espaço também é carinho.'];
 return ({
  'space-anne':['Anne precisa de um tempinho hoje.','Dar espaço também é carinho.'],
  'space-rhuan':['Rhuan precisa de um tempinho hoje.','Dar espaço também é carinho.'],
  rest:['O dia pesou pros dois.','Hoje vale ir com calma.'],
  celebrate:['Os dois estão pra cima hoje.','A alegria é dos dois.'],
  coffee:['Hoje é dia de ir sem pressa.','Estar junto já faz bem.'],
  embrace:[rhuan.includes('saudade')||anne.includes('saudade')?'Hoje bateu saudade.':'Hoje deu vontade de ficar mais perto.','Um carinho cai bem.'],
 })[key]||['',''];
}
