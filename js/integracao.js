(() => {
 const categorias = {infraestrutura:'Infraestrutura viária','iluminacao-publica':'Iluminação pública','limpeza-urbana':'Limpeza urbana',saneamento:'Saneamento e drenagem','espacos-publicos':'Conservação de espaços públicos',transporte:'Infraestrutura de transporte'};
 const status = {pendente:'Pendente','em-analise':'Em análise',encaminhada:'Encaminhada','em-andamento':'Em andamento',resolvida:'Resolvida',recusada:'Recusada'};
 const ler = (k, fallback=[]) => {try {const v=JSON.parse(localStorage.getItem(k)); return Array.isArray(v)?v:fallback;} catch {return fallback;}};
 const salvar = (k,v) => localStorage.setItem(k,JSON.stringify(v));
 const contas=[{id:'demo-op',nome:'Operador',email:'operador@amapa.demo',cpf:'',senha:'Operador@123',perfil:'operador'},{id:'demo-adm',nome:'Administrador',email:'admin@amapa.demo',cpf:'',senha:'Admin@123',perfil:'administrador'}];
 const usuarios=ler('usuarios'); let mudou=false;
 for(const c of contas){const existente=usuarios.find(u=>u.email===c.email);if(!existente){usuarios.push(c);mudou=true;}else if(existente.nome===c.nome+' demonstrativo'){existente.nome=c.nome;mudou=true;}}
 if(mudou) salvar('usuarios',usuarios);
 const existentes=ler('ocorrencias',window.DadosPesquisa?.ocorrencias||[]);
 let alterou=localStorage.getItem('ocorrencias')===null;
 const usados=new Set();
 for(const o of existentes){const anterior=JSON.stringify(o); if(o.autor==='Usuário '+ 'demonstrativo')o.autor='Cidadão'; o.status=({registrada:'pendente','em-atendimento':'em-andamento'})[o.status]||o.status||'pendente'; if(!o.protocolo||usados.has(o.protocolo)) o.protocolo='AP-LEG-'+o.id; usados.add(o.protocolo); if(JSON.stringify(o)!==anterior)alterou=true;}
 if(alterou) salvar('ocorrencias',existentes);
 const atual=()=>ler('usuarios').find(u=>u.email===sessionStorage.getItem('usuarioLogado'));
 const perfil=()=>atual()?.perfil|| (atual()?'cidadao':null);
 const administrativo=()=>['operador','administrador'].includes(perfil());
 const destino=u=>u.perfil==='operador'?'painel-operacional.html':u.perfil==='administrador'?'painel-gerencial.html':'../index.html';
 const ehAutor=o=>!!atual()&&o.usuarioEmail===atual().email;
 const protocolo=registros=>{let id; do{id='AP-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)).toUpperCase();}while(registros.some(o=>o.protocolo===id));return id;};
 const transicoes={pendente:['em-analise'],'em-analise':['encaminhada','recusada'],encaminhada:['em-andamento'],'em-andamento':['resolvida'],resolvida:[],recusada:[]};
 function atualizar(id,novo,info={}){if(!administrativo())throw Error('Acesso não permitido.');const lista=ler('ocorrencias');const o=lista.find(x=>String(x.id)===String(id));if(!o||!transicoes[o.status]?.includes(novo))throw Error('Transição não permitida.');if(novo==='encaminhada'){if(!window.DadosPesquisa.orgaos.some(x=>x.nome===info.orgao))throw Error('Selecione um órgão.');o.orgao=info.orgao;}if(novo==='recusada'){if(!info.justificativa?.trim())throw Error('Informe a justificativa.');o.justificativa=info.justificativa.trim();}if(novo==='resolvida'&&!info.confirmacao)throw Error('Confirme a resolução.');o.status=novo;salvar('ocorrencias',lista);return o;}
 window.AP={categorias,status,ler,salvar,atual,perfil,administrativo,destino,ehAutor,protocolo,transicoes,atualizar};
 const pagina=location.pathname.split('/').pop();
 if(pagina==='painel-operacional.html'&&!administrativo()||pagina==='painel-gerencial.html'&&perfil()!=='administrador')location.replace('login.html');
 if(['perfil.html','configuracoes.html','minhas-ocorrencias.html','registrar-ocorrencia.html'].includes(pagina)&&perfil()!=='cidadao')location.replace(administrativo()?destino(atual()):'login.html');
 if(administrativo()&&(pagina==='index.html'||pagina===''))location.replace('paginas/'+destino(atual()));
 if(administrativo() && ['ocorrencias.html','detalhes-ocorrencia.html','orgaos.html','sobre.html','suporte.html','resultados-pesquisa.html'].includes(pagina)) document.addEventListener('DOMContentLoaded',()=>{const header=document.querySelector('.ap-header');if(header){const nav=header.querySelector('.ap-nav');if(nav){nav.replaceChildren();for(const [url,label] of [['painel-operacional.html','Operacional'],...(perfil()==='administrador'?[['painel-gerencial.html','Gerencial']]:[]),['orgaos.html','Órgãos']]){const a=document.createElement('a');a.href=url;a.textContent=label;nav.append(a);}}header.querySelectorAll('.ap-avatar,.ap-search,.ap-auth').forEach(e=>e.remove());const brand=header.querySelector('.ap-brand');if(brand)brand.href=destino(atual());const actions=header.querySelector('.ap-actions');if(actions){const a=document.createElement('button');a.type='button';a.textContent='Sair';a.className='ap-theme-toggle';a.onclick=()=>{sessionStorage.removeItem('usuarioLogado');location.href='login.html';};actions.append(a);}}else{const a=document.querySelector('.botao-voltar');if(a){a.href='painel-operacional.html#ocorrencias';a.textContent='Voltar para ocorrências';}}});
})();