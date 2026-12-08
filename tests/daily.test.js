import test from 'node:test';
import assert from 'node:assert/strict';
import {isDailyDate,nextAnnual,nextMonthly,renderDaily,NOTE_LIMIT} from '../public/daily.js';

test('validates ISO dates and real calendar days',()=>{
 assert.equal(isDailyDate(''),true);
 assert.equal(isDailyDate('',{allowEmpty:false}),false);
 for(const invalid of [null,123,'2026-02-29','2024-02-30','2026-13-01','2026-3-01','2026-03-00','1899-01-01'])assert.equal(isDailyDate(invalid),false);
 assert.equal(isDailyDate('2024-02-29'),true);
 assert.equal(isDailyDate('2026-12-09',{today:'2026-12-08'}),false);
});

test('allows an anniversary today, advances the year and handles leap-day anniversaries',()=>{
 assert.deepEqual(nextAnnual('2020-12-08','2026-12-08'),{at:'2026-12-08',days:0,years:6});
 assert.deepEqual(nextAnnual('2020-12-08','2026-12-09'),{at:'2027-12-08',days:364,years:7});
 assert.deepEqual(nextAnnual('2020-02-29','2027-02-26'),{at:'2027-02-28',days:2,years:7});
 assert.deepEqual(nextAnnual('2020-02-29','2027-03-01'),{at:'2028-02-29',days:365,years:8});
 assert.equal(nextAnnual('2026-12-09','2026-12-08'),null);
});

test('clamps short monthly anniversaries and rolls into next year',()=>{
 assert.deepEqual(nextMonthly('2020-01-31','2026-02-25'),{at:'2026-02-28',days:3});
 assert.deepEqual(nextMonthly('2020-01-31','2026-02-28'),{at:'2026-02-28',days:0});
 assert.deepEqual(nextMonthly('2020-01-31','2024-02-28'),{at:'2024-02-29',days:1});
 assert.deepEqual(nextMonthly('2020-01-30','2026-12-31'),{at:'2027-01-30',days:30});
});

test('renders only the partner birthday countdown and escapes user notes',()=>{
 const s={user:{uid:'rhuan'},day:'2026-12-08',dates:{birthdays:{rhuan:'1997-12-08',anne:'1998-12-09'},wedding:'2020-12-09',monthly:false},myNote:'</textarea><script>',theirNote:'<img>'};
 const html=renderDaily(s);
 assert.match(html,/Aniversário da Anne/);
 assert.doesNotMatch(html,/Aniversário do Rhuan|Nosso dia no mês|<img>|<script>/);
 assert.match(html,/6 anos de casados/);assert.match(html,/Falta 1 dia/);
 assert.match(html,/&lt;img&gt;/);assert.match(html,/maxlength="160"/);assert.equal(NOTE_LIMIT,160);
 assert.match(renderDaily({...s,dates:{...s.dates,monthly:true}}),/Nosso dia no mês/);
});

test('Início mostra recados e Calendário mostra datas, mantendo os formulários',()=>{
 const state={user:{uid:'rhuan'},day:'2026-12-08',dates:{wedding:'2020-03-10'},theirNote:'Bom dia'};
 const home=renderDaily(state,'note'),calendar=renderDaily(state,'dates');
 assert.match(home,/data-daily-form="note"/);assert.match(home,/Bom dia/);
 assert.doesNotMatch(home,/data-daily-form="dates"/);
 assert.match(calendar,/data-daily-form="dates"/);assert.match(calendar,/Aniversário de casamento/);
 assert.doesNotMatch(calendar,/data-daily-form="note"/);
});

test('Próximas datas mostra o aniversário do outro e descarta o que não está cadastrado', async()=>{
 const {upcomingDates}=await import('../public/daily.js');
 const state={user:{uid:'rhuan'},day:'2026-12-08',dates:{birthdays:{rhuan:'1995-12-09',anne:'1997-12-19'},wedding:'2021-12-08',monthly:false}};
 assert.deepEqual(upcomingDates(state).map(x=>[x.title,x.count]),[['Aniversário de casamento','Hoje!'],['Aniversário da Anne','Faltam 11 dias']]);
 assert.equal(upcomingDates({...state,dates:{birthdays:{rhuan:'1995-12-09'}}}).length,0);
});
