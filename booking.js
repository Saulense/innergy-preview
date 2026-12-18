'use strict';
// Preview only. This sample schedule is local and does not access Calendly.
const $ = selector => document.querySelector(selector);
const today = new Date();
const makeDate = (offset,day) => new Date(today.getFullYear(),today.getMonth()+offset,day,12);
const format = (date,options) => date.toLocaleDateString('en-US',options);
const prettyDay = date => format(date,{weekday:'long',month:'short',day:'numeric'});
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g,' ');
$('.zone span').textContent = 'Your time · '+zone;
let offset=0, chosen, time;
function available(date){
  return date>makeDate(0,today.getDate()) && date.getDay()>=1 && date.getDay()<=4;
}
function datesIn(month){
  return Array.from({length:makeDate(month+1,0).getDate()},(_,i)=>makeDate(month,i+1));
}
const startMonth = datesIn(0).some(available)?0:1;
offset=startMonth;
function renderMonth(){
  const dates=datesIn(offset);
  chosen=dates.find(available);
  $('#month').textContent=format(dates[0],{month:'long',year:'numeric'});
  $('#previous').disabled=offset===startMonth;
  $('#following').disabled=offset>=startMonth+2;
  $('#days').replaceChildren();
  dates.forEach((date,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=date.getDate();
    button.setAttribute('aria-label',prettyDay(date));
    if(!index) button.style.gridColumnStart=(date.getDay()+6)%7+1;
    button.disabled=!available(date);
    if(!button.disabled) button.setAttribute('aria-pressed',String(date===chosen));
    button.onclick=()=>{
      chosen=date;
      $('#days [aria-pressed=true]').setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      renderSlots();
      if(matchMedia('(max-width:700px)').matches) $('.times').scrollIntoView({block:'nearest'});
    };
    $('#days').append(button);
  });
  renderSlots();
}
function renderSlots(){
  time=null;
  $('#confirm').disabled=true;
  $('#date').textContent=prettyDay(chosen);
  $('#slots').replaceChildren();
  const times=chosen.getDate()%2 ? ['9:00 AM','10:30 AM','1:00 PM','3:30 PM','5:00 PM'] : ['9:30 AM','11:00 AM','2:30 PM','4:00 PM','5:30 PM'];
  times.forEach(t=>{
    const slot=document.createElement('button');
    slot.textContent=t;
    slot.setAttribute('aria-pressed','false');
    slot.onclick=()=>{
      time=t;
      const old=$('#slots [aria-pressed=true]');
      if(old) old.setAttribute('aria-pressed','false');
      slot.setAttribute('aria-pressed','true');
      $('#confirm').disabled=false;
    };
    $('#slots').append(slot);
  });
}
$('#previous').onclick=()=>{offset--;renderMonth();};
$('#following').onclick=()=>{offset++;renderMonth();};
$('#confirm').onclick=()=>{
  if(!time)return;
  $('#when').textContent=format(chosen,{dateStyle:'full'})+' · '+time+' ('+zone+')';
  $('#picker').hidden=$('#schedule-title').hidden=true;
  $('#confirmation').hidden=false;
  $('#confirmation').focus();
};
$('#change').onclick=()=>{
  $('#confirmation').hidden=true;
  $('#picker').hidden=$('#schedule-title').hidden=false;
  $('#slots [aria-pressed=true]').focus();
};
renderMonth();
