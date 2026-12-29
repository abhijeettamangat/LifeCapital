import test from 'node:test';
import assert from 'node:assert/strict';
import {lifeStats,careerStats,investmentAt,portfolioAt,debtAt,debtPayoff,forecastAt,goalStats,emptyData} from '../src/model.js';
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} not near ${b}`);
test('exact birthday: 30% of a 100-year lifespan',()=>{
 const s=lifeStats('1995-11-21',100,new Date(2025,10,21));near(s.age,30);near(s.percent,30);near(s.remaining,70);
});
test('future and impossible dates are invalid',()=>{assert.equal(lifeStats('2099-01-01',100,new Date(2026,1,1)).valid,false);assert.equal(lifeStats('2025-02-30',100).valid,false);});
test('expired assumed lifespan is capped; leap day birth is supported',()=>{const s=lifeStats('2000-02-29',15,new Date(2025,1,28));near(s.age,25);assert.equal(s.percent,100);assert.equal(s.remaining,0);});
test('career is limited by target and prime phase ends at 40',()=>{const p={occupation:'Employee',workStart:25,retirementAge:60};const c=careerStats(31,p);near(c.workingYears,29);near(c.primeLeft,9);near(careerStats(45,p).primeLeft,0);near(careerStats(20,p).workingYears,35);near(careerStats(65,p).workingYears,0);near(careerStats(45,{...p,occupation:'Retired'}).workingYears,0);});
test('zero return, current balance, contributions and end of term',()=>{const i={balance:10000,monthly:1000,rate:0,years:2};near(investmentAt(i,5).value,34000);near(investmentAt(i,1).value,22000);near(investmentAt(i,0).value,10000);});
test('annual effective rate on lump sum and month-end SIP',()=>{near(investmentAt({balance:100000,monthly:0,rate:10,years:0},2).value,121000);const r=Math.pow(1.12,1/12)-1;near(investmentAt({balance:0,monthly:10000,rate:12,years:10},10).value,10000*(Math.pow(1+r,120)-1)/r,1e-5);});
test('negative rates cause loss and sensitivity increases growth',()=>{const i={balance:100000,monthly:0,rate:-10,years:0};near(investmentAt(i,1).gain,-10000);assert.ok(investmentAt(i,5,5).value>investmentAt(i,5,0).value);});
test('portfolio only sums investment balances',()=>{const p=portfolioAt([{balance:100,monthly:0,rate:0,years:0},{balance:200,monthly:10,rate:0,years:1}],2);near(p.value,420);near(p.gain,0);});
test('fixed EMI payoff and negative amortization',()=>{const d={balance:12000,rate:0,emi:1000};near(debtAt(d,.5).balance,6000);near(debtPayoff(d),1);assert.equal(debtPayoff({balance:12000,rate:12,emi:100}),Infinity);assert.ok(debtAt({balance:12000,rate:12,emi:100},1).balance>12000);});
test('net worth excludes insurance coverage and salary after retirement',()=>{const d=emptyData();d.profile={...d.profile,retirementAge:60};d.finance={...d.finance,cash:10000,annualIncome:100000,inflation:10};d.investments=[{balance:100000,rate:0,monthly:0,years:0}];d.policies=[{coverage:1e7,premium:10000}];d.debts=[{balance:20000,rate:0,emi:0}];const view=forecastAt(d,59,1);near(view.netWorth,90000);near(view.realWorth,90000/1.1);near(view.salary,0);});
test('goal inflation and monthly savings',()=>{const g=goalStats({target:100000,saved:10000,years:1},10);near(g.target,110000);near(g.remaining,100000);near(g.perMonth,100000/12);});
