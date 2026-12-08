const bands=[
 {key:'ice', icon:'🧊', name:'Gelo', color:'#a4ddff', arc:8},
 {key:'spark', icon:'✨', name:'Faísca', color:'#f6c5aa', arc:26},
 {key:'warm', icon:'🌡️', name:'Esquentando', color:'#f6a562', arc:51},
 {key:'ember', icon:'❤️‍🔥', name:'Em brasa', color:'#ff805c', arc:76},
 {key:'fire', icon:'🔥', name:'Pegando fogo', color:'#ff5e71', arc:100},
];
export const warmth=count=>bands[Math.min(4,Math.max(0,Math.floor(Number(count)||0)))];
export const scenes=[
 {title:'Só nós dois',text:'Um daqueles momentos que ficam só entre vocês.',theme:'rose'},
 {title:'Abraço que fica',text:'O momento foi salvo. O abraço pode durar mais um pouco.',theme:'warm'},
 {title:'No mesmo ritmo',text:'Registro salvo. O mundo lá fora pode esperar.',theme:'rose'},
 {title:'Pausa pro chamego',text:'Mais uma lembrança guardada no calendário de vocês.',theme:'warm'},
 {title:'Um beijo a mais',text:'Momento registrado. Agora falta só aquele beijo demorado.',theme:'rose'},
 {title:'Sintonia no olhar',text:'Aquele sorriso que só vocês entendem. Momento salvo.',theme:'warm'},
];
export function pickScene(last=-1,random=Math.random){
 const choices=scenes.map((_,i)=>i).filter(i=>i!==last);
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))];
}
