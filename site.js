'use strict';
const $ = s => document.querySelector(s);
const choices = document.querySelectorAll('.choices button');
const selected = new Set();
const response = $('.response');
choices.forEach(button => {
  button.onclick=()=>{
    if(selected.has(button)) selected.delete(button);
    else selected.add(button);
    button.setAttribute('aria-pressed',String(selected.has(button)));
    const latest=[...selected].pop();
    response.hidden=!latest;
    $('.response span').textContent=selected.size+' of '+choices.length+' selected';
    $('.response p').textContent=latest ? latest.dataset.note : '';
    if(latest && response.getBoundingClientRect().bottom>innerHeight-20 &&
       response.getBoundingClientRect().bottom-button.getBoundingClientRect().top < innerHeight-100)
      response.scrollIntoView({block:'nearest'});
  };
});

const apply = $('#apply'), film = $('#film');
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if(e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
  });
});
document.querySelectorAll('[data-book]').forEach(button => button.onclick = () => {
  showQuestion(0);
  apply.showModal();
});
const phone = $('input[type=tel]');
phone.oninput = () => {
  const value = phone.value.trim();
  phone.setCustomValidity(/^\+?[\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g,'')) ? '' : 'Enter a phone number with 7 to 15 digits.');
};
const form = $('form');
const questions = [...form.querySelectorAll('.slide')];
let current=0;
function showQuestion(index){
  current=index;
  questions.forEach((slide,i)=>{
    slide.hidden=i!==index;
    slide.querySelectorAll('input').forEach(input=>input.disabled=slide.hidden);
  });
  const slide=questions[index];
  const heading=slide.querySelector('h2');
  apply.setAttribute('aria-labelledby',heading.id);
  $('#count').textContent=(index+1)+' of '+questions.length;
  $('.progress span').style.width=(index+1)/questions.length*100+'%';
  $('#back').disabled=index===0;
  $('.form-controls .cta span').textContent=index===questions.length-1?'Choose a time':'Next';
  if(apply.open){
    const field=slide.querySelector('input');
    (field.type==='radio'?heading:field).focus();
  }
}
$('#back').onclick=()=>showQuestion(current-1);
form.onsubmit=e=>{
  e.preventDefault();
  if(current<questions.length-1){
    showQuestion(current+1);
    return;
  }
  phone.oninput();
  if(!phone.reportValidity()) return;
  apply.close();
  location.assign('booking.html');
};
apply.onclose=()=>{
  form.reset();
  phone.setCustomValidity('');
};

const player = $('video');
// Set this to the approved video URL or a local MP4 when the introduction is ready.
const VSL = '';
$('.intro').onclick=()=>{
  if(VSL) return showVideo(VSL,'A message from Imad');
  $('#intro-note').hidden=false;
  film.setAttribute('aria-label','Meet Imad Naassi');
  film.showModal();
};
function showVideo(src,label){
  film.setAttribute('aria-label',label);
  player.hidden=false;
  player.src=src;
  film.showModal();
  player.play().catch(()=>{ /* Native controls remain available if playback is blocked. */ });
}
document.querySelectorAll('[data-video]').forEach(button=>button.onclick=()=>{
  showVideo('https://files.leadconnectorhq.com/file/'+button.dataset.video,button.textContent.trim());
});
player.onerror=()=>{ if(player.hasAttribute('src')) $('.error').hidden=false; };
film.onclose=()=>{

  player.pause();
  player.removeAttribute('src');
  player.load();
  player.hidden=$('#intro-note').hidden=$('.error').hidden=true;
};
