export const reactions = {
 neutral:{tile:0, motion:'calm'},
 smile:{tile:1, motion:'bright'},
 celebrate:{tile:2, motion:'joy'},
 serene:{tile:3, motion:'calm'},
 tired:{tile:4, motion:'tired'},
 worried:{tile:5, motion:'thought'},
 tense:{tile:6, motion:'tense'},
 sad:{tile:7, motion:'tender'},
 affection:{tile:8, motion:'tender'},
};

const expressions={
 feliz:'smile',animado:'celebrate',empolgado:'celebrate',orgulhoso:'celebrate',grato:'affection',
 tranquilo:'serene',aliviado:'serene',descansado:'serene','em-paz':'serene',
 cansado:'tired',exausto:'tired',estressado:'tense',sobrecarregado:'worried',irritado:'tense',
 triste:'sad',ansioso:'worried',preocupado:'worried',carente:'affection',saudade:'affection',espaco:'serene'
};
export function avatarReaction(mood){
 const key=Object.hasOwn(expressions,mood)?expressions[mood]:'neutral';
 const {tile,motion}=reactions[key];
 return {key,motion,x:(tile%3)*50,y:Math.floor(tile/3)*50};
}
