/* FRESHLY cashier workspace: product catalogue opens on demand; order panel stays visible. */
(function(){
'use strict';
if(window.__freshlyCashierLayoutV1)return;window.__freshlyCashierLayoutV1=true;
const tr={ar:{open:'📦 الأقسام والأصناف',title:'اختيار الأقسام والأصناف',close:'العودة إلى الفاتورة',hint:'اختر القسم ثم الصنف لإضافته إلى الفاتورة.'},en:{open:'📦 Sections & Products',title:'Choose Sections & Products',close:'Back to Invoice',hint:'Choose a section, then tap a product to add it to the invoice.'},de:{open:'📦 Kategorien & Artikel',title:'Kategorien und Artikel auswählen',close:'Zur Rechnung',hint:'Kategorie und anschließend Artikel auswählen.'},fr:{open:'📦 Catégories et articles',title:'Choisir catégories et articles',close:'Retour à la facture',hint:'Choisissez une catégorie puis un article.'},ru:{open:'📦 Разделы и товары',title:'Выбор разделов и товаров',close:'К счёту',hint:'Выберите раздел, затем товар.'}};
function language(){try{return window.posState&&tr[posState.lang]?posState.lang:'en';}catch(e){return 'en';}}
function text(k){return tr[language()][k]||tr.en[k];}
function init(){
const page=document.getElementById('page-pos'),main=page&&page.querySelector('.pos-main');
const cats=document.getElementById('categorySidebar'),catalog=page&&page.querySelector('.catalog-panel'),order=page&&page.querySelector('.order-panel');
if(!main||!cats||!catalog||!order||document.getElementById('freshlyCatalogModal'))return false;
const opener=document.createElement('button');opener.type='button';opener.id='freshlyCatalogOpen';opener.className='freshly-catalog-open';opener.innerHTML='<span>📦</span><span id="freshlyCatalogOpenLabel"></span><span class="freshly-catalog-chevron">⌄</span>';
const modal=document.createElement('div');modal.id='freshlyCatalogModal';modal.className='freshly-catalog-modal';modal.innerHTML='<section class="freshly-catalog-sheet" role="dialog" aria-modal="true"><header class="freshly-catalog-head"><div><strong id="freshlyCatalogTitle"></strong><small id="freshlyCatalogHint"></small></div><button type="button" id="freshlyCatalogClose" class="freshly-catalog-close"></button></header><div class="freshly-catalog-body"></div></section>';
document.body.appendChild(modal);
const body=modal.querySelector('.freshly-catalog-body');body.appendChild(cats);body.appendChild(catalog);
main.insertBefore(opener,order);
opener.addEventListener('click',()=>{updateLabels();modal.classList.add('open');document.body.classList.add('freshly-catalog-lock');});
function close(){modal.classList.remove('open');document.body.classList.remove('freshly-catalog-lock');}
modal.querySelector('#freshlyCatalogClose').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
function updateLabels(){opener.querySelector('#freshlyCatalogOpenLabel').textContent=text('open');modal.querySelector('#freshlyCatalogTitle').textContent=text('title');modal.querySelector('#freshlyCatalogHint').textContent=text('hint');modal.querySelector('#freshlyCatalogClose').textContent='✕ '+text('close');}
window.FreshlyOpenProductCatalog=()=>{updateLabels();modal.classList.add('open');};
window.FreshlyCloseProductCatalog=close;
window.FreshlyRefreshCatalogLabels=updateLabels;
updateLabels();
const langBar=document.querySelectorAll('.lang-pill,[data-lang]');
langBar.forEach(b=>b.addEventListener('click',()=>setTimeout(updateLabels,0)));
const oldRender=window.renderSidebar;
if(typeof oldRender==='function')window.renderSidebar=function(){const r=oldRender.apply(this,arguments);updateLabels();return r;};
const style=document.createElement('style');style.textContent=`
#page-pos .pos-main{display:flex!important;flex-direction:column!important;gap:10px!important;max-width:100%!important}
#freshlyCatalogOpen{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;padding:13px 16px;border:2px solid #fff4b0;border-radius:15px;background:linear-gradient(135deg,#fff4b0 0%,#f2be29 55%,#b87910 100%);color:#063247;font:900 15px 'Cairo','Montserrat',sans-serif;box-shadow:0 5px 16px #032d4050;cursor:pointer}
#freshlyCatalogOpen>span:first-child{font-size:22px}#freshlyCatalogOpen .freshly-catalog-chevron{font-size:20px;margin-inline-start:auto}
#page-pos .order-panel{width:100%!important;max-width:100%!important;min-width:0!important}
.freshly-catalog-modal{display:none;position:fixed;inset:0;z-index:1000;background:rgba(0,24,38,.82);padding:2vh 2vw;align-items:center;justify-content:center}
.freshly-catalog-modal.open{display:flex}
.freshly-catalog-sheet{display:flex;flex-direction:column;width:min(1200px,100%);height:min(94vh,950px);background:#e9f8ff;border:2px solid #f2be29;border-radius:18px;overflow:hidden;box-shadow:0 18px 55px #001c2c99}
.freshly-catalog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:linear-gradient(120deg,#0c7b9d,#032d40);color:white;border-bottom:2px solid #f2be29}
.freshly-catalog-head strong{display:block;font-size:16px}.freshly-catalog-head small{display:block;font-size:11px;color:#d9f3ff;margin-top:3px}
.freshly-catalog-close{border:1px solid #fff4b0;background:linear-gradient(180deg,#fff4b0,#f2be29);color:#063247;border-radius:10px;padding:9px 12px;font-weight:900;white-space:nowrap}
.freshly-catalog-body{display:grid;grid-template-columns:190px minmax(0,1fr);gap:10px;padding:10px;overflow:auto;min-height:0}
.freshly-catalog-body .cat-sidebar{display:flex;flex-direction:column;max-height:100%;overflow:auto}
.freshly-catalog-body .catalog-panel{min-width:0;max-height:none;overflow:visible}
.freshly-catalog-body .products-grid{max-height:none}
body.freshly-catalog-lock{overflow:hidden}
@media(max-width:700px){.freshly-catalog-modal{padding:0}.freshly-catalog-sheet{width:100%;height:100dvh;max-height:100dvh;border-radius:0}.freshly-catalog-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:8px;padding:8px}.freshly-catalog-body .cat-sidebar{display:flex;flex-direction:row;gap:7px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;max-height:92px}.freshly-catalog-body .cat-sidebar>*{flex:0 0 auto;min-width:112px}.freshly-catalog-body .catalog-panel{overflow:auto}.freshly-catalog-head{padding:10px 12px}.freshly-catalog-head strong{font-size:14px}.freshly-catalog-head small{max-width:220px}}
`;document.head.appendChild(style);
return true;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();