(() => {
 if (!document.body?.matches('[data-painel]')) return;
 const chave='temaAmapaParticipaPainel';
 const obterTema=()=>localStorage.getItem(chave)==='escuro'?'escuro':'claro';
 const definirTema=tema=>{if(!['claro','escuro'].includes(tema))return;localStorage.setItem(chave,tema);aplicar();};
 const icones={claro:`<svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg>`,escuro:`<svg class="ap-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>`};
 function aplicar(){const tema=obterTema();document.documentElement.dataset.tema=tema;document.querySelectorAll('.configuracoes-tema').forEach(b=>{const ativo=b.id==='tema-'+tema;b.classList.toggle('ativo',ativo);b.setAttribute('aria-pressed',String(ativo));});document.querySelectorAll('[data-alternar-tema]').forEach(b=>{const label=tema==='escuro'?'Ativar modo claro':'Ativar modo escuro';b.innerHTML=icones[tema];b.title=label;b.setAttribute('aria-label',label);});}
 window.AmapaPreferencias={obterTema,definirTema};aplicar();
 document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.type='button';b.className='ap-theme-toggle';b.dataset.alternarTema='';b.onclick=()=>definirTema(obterTema()==='claro'?'escuro':'claro');const alvo=document.querySelector('.admin-topo nav,.ap-actions');if(alvo)alvo.append(b);else{b.classList.add('ap-theme-floating');document.body.append(b);}document.querySelectorAll('.configuracoes-tema').forEach(b=>b.addEventListener('click',()=>definirTema(b.id==='tema-escuro'?'escuro':'claro')));aplicar();});
})();
