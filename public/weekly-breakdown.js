import { weeklySummary } from './checkin.js';
const DAY=86400000;
export function shiftDay(day,offset){
 return new Date(Date.parse(day+'T12:00:00Z')+offset*DAY).toISOString().slice(0,10);
}
export function weeklyBreakdown(records,today){
 const week=weeklySummary(records,today),previous=weeklySummary(records,shiftDay(week.start,-1)),marked=new Set(records);
 const days=Array.from({length:7},(_,i)=>{
  const date=shiftDay(week.start,i);
  return {date,label:['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][i],logged:date<=today&&marked.has(date),future:date>today};
 });
 return {...week,previous:previous.count,days};
}
