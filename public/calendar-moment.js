// One stable illustration per date, shared by both profiles, without adding
// fields to the saved record or persisting anything when an illustration opens.
export const momentNames = [
 'Testa com testa', 'Abraço perto da janela', 'Beijo no rosto', 'Dança devagar',
 'Bilhete no travesseiro', 'Uma rosa pra você', 'Mãos entrelaçadas', 'Risadas e travesseiros',
 'Debaixo da manta', 'Sorrisos no banco do quarto', 'A lua na janela', 'Um carinho no nariz',
 'Beijo na mão', 'Cuidado com a manta', 'Uma pausa no tapete',
];
const DAY=86400000, ANCHOR=Date.UTC(2026,11,1);
export function momentForDate(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const time=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==date)return null;
 const index=((Math.floor((time-ANCHOR)/DAY)%momentNames.length)+momentNames.length)%momentNames.length;
 return { index, alt:'Rhuan e Anne no quarto: '+momentNames[index].toLowerCase()+'.',
  src:'/assets/momentos-v16/'+String(index+1).padStart(2,'0')+'.webp' };
}
