export const moodGroups = [
 ['Pra cima', [
  ['feliz','Feliz','😊','joy','Me conta a melhor parte do seu dia?','Bora comemorar com sua sobremesa favorita?'],
  ['animado','Animado','🤩','joy','Qual foi a boa notícia?','Quer escolher uma música pra comemorar comigo?'],
  ['empolgado','Empolgado','✨','joy','Me conta o que te deixou assim?','Bora planejar o próximo passo juntos?'],
  ['orgulhoso','Orgulhoso','🏆','joy','Quero ouvir como você conseguiu.','Conta o que mais te deu orgulho?'],
  ['grato','Grato','💛','joy','Que tal lembrarmos de um dia especial nosso?','Me conta uma coisa boa que aconteceu hoje?'],
 ]],
 ['De boa', [
  ['tranquilo','Tranquilo','😌','calm','Topa um café juntos?','Bora dar uma volta sem pressa?'],
  ['aliviado','Aliviado','🌤️','calm','Quer me contar o que saiu das suas costas?','Quer só curtir um pouco de sossego comigo?'],
  ['descansado','Descansado','🌱','calm','Bora fazer algo leve juntos?','Que tal separar um tempo pra nós mais tarde?'],
  ['em-paz','Em paz','🕊️','calm','Quer sentar aqui comigo um pouco?','Que tal uma caminhada sem pressa?'],
 ]],
 ['Dia puxado', [
  ['cansado','Cansado','😴','tired','Deixa a louça comigo hoje.','Quer uma massagem ou um tempo pra descansar?'],
  ['exausto','Exausto','🪫','tired','Descansa. Eu cuido do jantar.','Quer que eu assuma uma tarefa sua hoje?'],
  ['estressado','Estressado','😣','tender','Qual tarefa eu posso tirar da sua lista?','Quer desabafar ou prefere sossego?'],
  ['sobrecarregado','Sobrecarregado','🫠','tired','O que eu consigo resolver por você hoje?','Quer que eu cuide do jantar?'],
  ['irritado','Irritado','😤','tender','Quer que eu te ouça ou prefere um tempo?','Posso cuidar de algo prático pra aliviar aí?'],
 ]],
 ['Mais sensível', [
  ['triste','Triste','😢','tender','Quer um abraço ou prefere um tempinho?','Deixe um bilhete carinhoso, sem cobrar resposta.'],
  ['ansioso','Ansioso','😟','tender','Quer conversar ou prefere só companhia?','Topa uma caminhada curta comigo?'],
  ['preocupado','Preocupado','💭','tender','Quer me contar o que anda pesando?','Posso te ajudar a pensar num próximo passo?'],
  ['carente','Carente','🥺','tender','Vem cá, quer um abraço demorado?','Bora reservar um tempinho só nosso?'],
  ['saudade','Com saudade','💕','tender','Mande um áudio curto dizendo que também lembrou da pessoa.','Combina um horário só pra vocês dois.'],
  ['espaco','Precisando de espaço','🌿','calm','Tudo bem, amor. Tô por aqui se precisar.','Dê um tempo, sem cobrar resposta.'],
 ]],
];
export const moods=Object.fromEntries(moodGroups.flatMap(([,items])=>items.map(([id,label,emoji,pose,...ideas])=>[id,{label,emoji,pose,ideas}])));
export const validMoods=ids=>Array.isArray(ids)&&ids.length<=2&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&Object.hasOwn(moods,id));

export function weeklySummary(days, today) {
 const date=new Date(today+'T12:00:00Z');
 const shift=n=>{const d=new Date(date);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const start=shift(-date.getUTCDay()),end=shift(6-date.getUTCDay());
 const count=new Set([...days].filter(d=>d>=start&&d<=today)).size;
 return {start,end,count, band:count===0?'low':count===1?'medium':'high', level:count===0?0:count===1?50:100};
}

const shared=[
 'Hoje eu te chupo. Quero começar com uns beijos, ir descendo devagar e te ouvir dizer como gosta. Tá a fim? 😏',
 'Hoje você me chupa? Passa aquele perfume seu que eu adoro e vem me beijar. Quero sentir seu cheiro de pertinho e curtir você sem pressa. Topa? 😏',
];
const newInvites=[
 'Faço um café e você me conta do seu dia. Vem?',
 'Que tal deitar mais cedo só pra conversar e ficar de conchinha?',
 'Quer uma massagem? Você escolhe onde eu começo.',
 'Passa aquele perfume que eu adoro. Quero te roubar um beijo demorado.',
 'Hoje eu quero tomar a iniciativa. Quer que eu te mostre o que imaginei?',
 'Tô com vontade de te dar prazer hoje. Me conta o que você quer?',
];
export const invitations={
 rhuan:['Tô com vontade de namorar minha esposa hoje. Tá no clima também? 😏','Quer uma massagem nas costas hoje? Escolhe a música que eu cuido do resto.',...shared,...newInvites],
 anne:['Hoje eu escolho o filme, você escolhe o doce. Fechado?','Vem cá me beijar como se a gente ainda estivesse no primeiro encontro.',...shared,...newInvites],
};
export const inviteGroups=[
 ['Aconchego',[4,5]],['Clima a dois',[0,1,6,7]],['Faísca',[2,3,8,9]],
];
const extraThoughts=[
 [['cansado','exausto'],'Aconchego','Deixa a louça comigo. Você prefere descansar ou quer companhia?'],
 [['sobrecarregado','estressado','irritado','exausto'],'Aconchego','Me fala uma coisa da sua lista que eu posso resolver hoje.'],
 [['triste','ansioso','preocupado'],'Aconchego','Quer desabafar ou prefere que eu só fique aqui com você?'],
 [['espaco'],'Aconchego','Tudo bem, amor. Te dou um tempo. Tô aqui quando quiser conversar.'],
 [['feliz','orgulhoso','animado','empolgado','grato'],'Clima a dois','Me conta a melhor parte. Quero comemorar com você.'],
 [['saudade','carente'],'Clima a dois','Quer escolher um horário hoje pra gente ficar só nós dois?'],
];
const flirtyThoughts=['Quer começar com um beijo demorado e ver onde vai?','Passa aquele perfume seu que eu amo e vem ficar pertinho.','Quer uma massagem mais íntima? Você me diz o que gosta.'];
export function careGroups(ids,mutual=false){
 if(!ids.length)return [];
 const light=extraThoughts.filter(([states,theme])=>theme==='Aconchego'&&states.some(s=>ids.includes(s))).map(([, ,line])=>line);
 const date=extraThoughts.filter(([states,theme])=>theme==='Clima a dois'&&states.some(s=>ids.includes(s))).map(([, ,line])=>line);
 const base=moodIdeas(ids);
 const out=[['Aconchego',[...new Set([...light,...base])]]];
 if(!ids.includes('espaco')){
   if(date.length)out.push(['Clima a dois',date]);
   if(mutual)out.push(['Faísca',flirtyThoughts]);
 }
 return out;
}
const legacy=['Que tal um tempo a dois?','Estou com saudade de você!','Bora marcar um encontro?'];
export const validInvite=(who,text)=>Object.hasOwn(invitations,who)&&(invitations[who].includes(text)||legacy.includes(text));
export function moodIdeas(ids) {
 if(ids.includes('espaco'))return moods.espaco.ideas;
 const chosen=ids.map(id=>moods[id]).filter(Boolean);
 return [...new Set([...chosen.map(m=>m.ideas[0]),...chosen.map(m=>m.ideas[1])])].slice(0,3);
}
