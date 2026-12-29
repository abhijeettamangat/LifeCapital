// Pure calculation functions, independent of React. All rates are user assumptions.
export const SPECIES = [
  {id:'male', label:'Male (human)', max:100, human:true},
  {id:'female', label:'Female (human)', max:100, human:true},
  {id:'dog', label:'Dog', max:15, human:false},
  {id:'cat', label:'Cat', max:18, human:false},
  {id:'elephant', label:'Elephant', max:70, human:false},
  {id:'horse', label:'Horse', max:30, human:false},
  {id:'rabbit', label:'Rabbit', max:12, human:false},
  {id:'turtle', label:'Turtle', max:80, human:false},
  {id:'bird', label:'Bird', max:15, human:false},
];
export const INVESTMENT_TYPES = ['SIP (mutual fund)','Mutual fund — lump sum','Fixed deposit','Recurring deposit','PPF','EPF','NPS','Stocks','Other'];
export const num = (v, fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
export const clamp = (v,min,max) => Math.min(max, Math.max(min,num(v)));
export const positive = v => Math.max(0,num(v));
export const monthRate = annual => Math.pow(1+clamp(annual,-99,100)/100,1/12)-1;
const DAY = 86400000;
const yearDate = (date,year) => {
  const d = new Date(date);
  const month = d.getMonth(), day = d.getDate();
  d.setDate(1); d.setFullYear(year); d.setMonth(month);
  const end = new Date(year,month+1,0).getDate();
  d.setDate(Math.min(day,end)); return d;
};
export function parseDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s||'')) return null;
  const [y,m,d] = s.split('-').map(Number);
  const result = new Date(y,m-1,d);
  return result.getFullYear()===y && result.getMonth()===m-1 && result.getDate()===d ? result : null;
}
export function dateISO(date=new Date()) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function lifeStats(dob, maxAge, now=new Date()) {
  const birth=parseDate(dob);
  const max=clamp(maxAge,1,300);
  if (!birth || birth > now) return {valid:false, age:0, whole:0, percent:0, remaining:0, days:0, seconds:0};
  let whole=now.getFullYear()-birth.getFullYear();
  let last=yearDate(birth,birth.getFullYear()+whole);
  if (last>now) { whole--; last=yearDate(birth,birth.getFullYear()+whole); }
  const next=yearDate(birth,birth.getFullYear()+whole+1);
  const age=whole+(now-last)/(next-last);
  const end=yearDate(birth,birth.getFullYear()+Math.round(max));
  return {valid:true,age,whole,remaining:Math.max(0,max-age),percent:clamp(age/max*100,0,100),days:Math.floor((now-birth)/DAY),seconds:Math.floor((now-birth)/1000),remainingDays:Math.max(0,Math.ceil((end-now)/DAY))};
}
export function careerStats(age, profile) {
  const start=clamp(profile.workStart,0,100);
  const retirement=Math.max(start,clamp(profile.retirementAge,1,100));
  const workingYears=profile.occupation==='Retired'?0:Math.max(0,retirement-Math.max(start,age));
  const primeLeft=Math.max(0,Math.min(40,retirement)-Math.max(25,age,start));
  return {start,retirement,workingYears,untilRetirement:profile.occupation==='Retired'?0:Math.max(0,retirement-age),primeLeft:profile.occupation==='Retired'?0:primeLeft, progress:clamp((age-start)/Math.max(1,retirement-start)*100,0,100),primeProgress:clamp((age-25)/15*100,0,100)};
}
// Opening value earns from now; recurring contributions occur at month-end.
// After contributions stop, the balance remains invested at the selected rate.
export function investmentAt(item, years, adjustment=0) {
  const months=Math.round(clamp(years,0,300)*12);
  const depositMonths=Math.min(months,Math.round(clamp(item.years,0,100)*12));
  const opening=positive(item.balance), monthly=positive(item.monthly);
  const r=monthRate(num(item.rate)+adjustment);
  const factor=Math.pow(1+r,depositMonths);
  const recurring=Math.abs(r)<1e-10 ? monthly*depositMonths : monthly*(factor-1)/r;
  const value=opening*Math.pow(1+r,months)+recurring*Math.pow(1+r,months-depositMonths);
  const principal=opening+monthly*depositMonths;
  return {value,principal,gain:value-principal,monthly:depositMonths===months?monthly:0};
}
export function portfolioAt(items,years,adjustment=0) {
  return items.reduce((total,item)=>{
    const p=investmentAt(item,years,adjustment);
    for(const key of ['value','principal','gain']) total[key]+=p[key];
    return total;
  },{value:0,principal:0,gain:0});
}
export function debtAt(debt,years) {
  let balance=positive(debt.balance), paid=0, interest=0, months=0;
  const emi=positive(debt.emi), rate=clamp(debt.rate,0,100)/1200;
  const limit=Math.round(clamp(years,0,300)*12);
  for(;months<limit && balance>0.005;months++){
    const accrued=balance*rate;
    const payment=Math.min(emi,balance+accrued);
    interest+=accrued; paid+=payment; balance=Math.max(0,balance+accrued-payment);
  }
  return {balance:balance<0.005?0:balance,paid,interest,months};
}
export function debtPayoff(debt) {
  if (positive(debt.balance)===0) return 0;
  if (positive(debt.emi)<=positive(debt.balance)*clamp(debt.rate,0,100)/1200) return Infinity;
  const result=debtAt(debt,100);
  return result.balance===0?result.months/12:Infinity;
}
export function forecastAt(data, age, years, adjustment=0) {
  const y=clamp(years,0,100);
  const career=careerStats(age,data.profile), finance=data.finance;
  const portfolio=portfolioAt(data.investments,y,adjustment);
  const debt=data.debts.reduce((a,d)=>a+debtAt(d,y).balance,0);
  const cash=positive(finance.cash);
  const salary=data.profile.occupation==='Retired' || age+y<career.start || age+y>=career.retirement ? 0 : positive(finance.annualIncome)*Math.pow(1+clamp(finance.salaryGrowth,-50,50)/100,y);
  const inflation=Math.pow(1+clamp(finance.inflation,0,30)/100,y);
  const netWorth=portfolio.value+cash-debt;
  return {...portfolio,debt,cash,salary,netWorth,realWorth:netWorth/inflation, inflation,age:age+y};
}
export function goalStats(goal, inflation) {
  const years=positive(goal.years);
  const target=positive(goal.target)*Math.pow(1+clamp(inflation,0,30)/100,years);
  const saved=positive(goal.saved);
  return {target,saved,remaining:Math.max(0,target-saved),perMonth:years>0?Math.max(0,target-saved)/(years*12):0,progress:target===0?100:clamp(saved/target*100,0,100)};
}
export const sum=(items,key)=>items.reduce((a,x)=>a+positive(x[key]),0);
const rupee=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
export const money=n=>rupee.format(num(n));
export function compactMoney(n) {
  const v=num(n), a=Math.abs(v), sign=v<0?'−':'';
  if(a>=1e7) return sign+'₹'+(a/1e7).toLocaleString('en-IN',{maximumFractionDigits:2})+' Cr';
  if(a>=1e5) return sign+'₹'+(a/1e5).toLocaleString('en-IN',{maximumFractionDigits:2})+' L';
  return money(v);
}
export const decimal=(n,d=1)=>num(n).toLocaleString('en-IN',{maximumFractionDigits:d,minimumFractionDigits:d});
export const yearsText=n=>decimal(n)+' yrs';
export const id=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
export function demoData() {
  const now=new Date();
  const birth=yearDate(now,now.getFullYear()-30);
  return {
    sample:true,profile:{name:'',species:'male',dob:dateISO(birth),maxAge:100,occupation:'Employee',workStart:25,retirementAge:60},
    finance:{annualIncome:1200000, salaryGrowth:8,expenses:35000,cash:200000,inflation:6,passiveRate:6},
    investments:[
      {id:'inv-sip',name:'Monthly equity SIP',type:'SIP (mutual fund)',balance:150000,monthly:10000,rate:10,years:30},
      {id:'inv-mf',name:'Long-term mutual fund',type:'Mutual fund — lump sum',balance:300000,monthly:0,rate:9,years:10},
      {id:'inv-fd',name:'Bank fixed deposit',type:'Fixed deposit',balance:500000,monthly:0,rate:7,years:5},
    ],
    policies:[{id:'pol-1',name:'Health cover',type:'Health insurance',premium:15000,coverage:1000000,renewal:''}],
    debts:[{id:'debt-1',name:'Education loan (example)',balance:400000,rate:9,emi:10000}],
    goals:[{id:'goal-1',name:'Home down payment',target:1500000,saved:200000,years:5}],
  };
}
export function emptyData() {
  let d=demoData(); return {...d,sample:false,profile:{...d.profile,dob:'',name:''},finance:{annualIncome:0,salaryGrowth:0,expenses:0,cash:0,inflation:6,passiveRate:6},investments:[],policies:[],debts:[],goals:[]};
}
