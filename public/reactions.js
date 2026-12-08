export const reactions={
 smile:{label:'Me fez sorrir', mood:'feliz'},
 laugh:{label:'Morri de rir', mood:'animado'},
 calm:{label:'Me trouxe paz', mood:'tranquilo'},
 sleepy:{label:'Bora descansar?', mood:'cansado'},
 thinking:{label:'Tô pensando em você', mood:'preocupado'},
 playful:{label:'Olha só você…', mood:'irritado'},
 support:{label:'Tô do seu lado', mood:'triste'},
 love:{label:'Amei', mood:'saudade'},
};
export const validReaction=code=>typeof code==='string'&&Object.hasOwn(reactions,code);
export function unreadFlags({theirNoteId,theirReaction},seen={}){
 return {note:Boolean(theirNoteId&&theirNoteId!==seen.note),reaction:Boolean(theirReaction?.id&&theirReaction.id!==seen.reaction)};
}
