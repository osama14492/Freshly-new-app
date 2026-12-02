(function(){
'use strict';
if(window.__freshlyGlobalI18nV1)return;window.__freshlyGlobalI18nV1=true;
const polish=document.createElement('style');
polish.id='freshly-final-polish';
polish.textContent=`
:root{--fresh-ink:#07384d;--fresh-teal:#087f9c;--fresh-deep:#032d40;--fresh-gold:#efbd36;--fresh-paper:#f4fbfd}
body{background:radial-gradient(ellipse at 50% 0%,rgba(85,205,224,.25),transparent 44%),linear-gradient(155deg,rgba(216,244,248,.34),rgba(234,248,251,.42) 44%,rgba(197,231,239,.58)),url('./images/hero_freshly_banner_1795980938863.jpg') center top/cover fixed no-repeat!important;color:var(--fresh-ink)}
.pos-topbar{background:linear-gradient(115deg,rgba(3,45,64,.76),rgba(7,112,139,.62)),url('./images/hero_freshly_banner_1795980938863.jpg') center 35%/cover no-repeat!important;border-bottom:2px solid var(--fresh-gold);padding:10px 14px;gap:12px}
.brand-name{letter-spacing:1.4px}
.lang-pills{gap:7px}
.lang-pill{min-height:34px;padding:6px 12px;border:1px solid rgba(255,244,190,.8);box-shadow:0 2px 7px #001d2b55}
.pages-nav-bar{background:#032f43!important;padding:8px 10px;gap:7px;scrollbar-width:thin}
.page-nav-btn{border-radius:11px;padding:9px 13px;min-height:38px}
.full-page-view{padding:14px;max-width:1480px}
.page-card,.catalog-panel{border-radius:18px;box-shadow:0 8px 22px rgba(3,45,64,.10)}
.page-card{border:1px solid #c5e0e8;background:rgba(255,255,255,.97)}
.prod-card{border:1px solid #d5b65b;border-radius:16px;box-shadow:0 5px 14px rgba(3,45,64,.12);overflow:hidden}
.prod-card:active{transform:scale(.985)}
.prod-img{border-radius:11px}
.order-panel{border:1px solid #d5b65b;box-shadow:0 9px 24px rgba(3,45,64,.20)}
.pos-dock{background:linear-gradient(180deg,#064c66,#022737)!important;border-top:2px solid var(--fresh-gold);padding:7px 9px calc(7px + env(safe-area-inset-bottom,0px))}
.dock-btn{min-height:48px;border-radius:12px}
.modal-box{border-radius:20px;box-shadow:0 18px 55px #001c2b66}
.freshly-catalog-sheet{border-radius:20px;box-shadow:0 20px 60px #001c2b70}
.freshly-catalog-head{padding:15px 18px}
.freshly-catalog-body{gap:12px;padding:12px}
.fc-menu{border-radius:0}
button,input,select,textarea{font-family:inherit}
button{touch-action:manipulation}
@media(max-width:700px){
 .pos-topbar{display:grid;grid-template-columns:1fr auto;align-items:center;padding:8px 10px;gap:8px}
 .brand-name{font-size:22px}
 .brand-cup{width:36px;height:42px}
 .lang-pills{grid-column:1/-1;justify-content:center;flex-wrap:nowrap;overflow-x:auto;padding:2px 0}
 .lang-pill{flex:0 0 auto;padding:6px 10px;font-size:11px}
 .right-meta{position:absolute;top:9px;inset-inline-end:10px}
 .pages-nav-bar{padding:7px;gap:6px}
 .page-nav-btn{padding:8px 10px;font-size:11px}
 .full-page-view{padding:9px}
 .pos-dock{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 .dock-btn{font-size:10px;padding:5px 3px;min-height:46px}
 .freshly-catalog-sheet{border-radius:0}
}
@media(max-width:390px){.brand-name{font-size:19px}.lang-pill{padding:5px 8px}.page-nav-btn{font-size:10px;padding:7px 9px}}
`;
document.head.appendChild(polish);
const L={
'POS Cashier':['كاشير نقاط البيع','POS-Kasse','Caisse POS','Касса POS'],
'Home & Room Search':['الرئيسية والبحث عن الغرف','Startseite & Zimmersuche','Accueil et recherche de chambre','Главная и поиск номера'],
'Menu & Categories':['المنيو والأقسام','Menü & Kategorien','Menu et catégories','Меню и категории'],
'Orders & Expenses':['الطلبات والمصروفات','Bestellungen & Ausgaben','Commandes et dépenses','Заказы и расходы'],
'Shift & Reports':['الوردية والتقارير','Schicht & Berichte','Service et rapports','Смена и отчёты'],
'Settings & Backup':['الإعدادات والنسخ الاحتياطي','Einstellungen & Backup','Paramètres et sauvegarde','Настройки и резервная копия'],
'Current Order':['الطلب الحالي','Aktuelle Bestellung','Commande actuelle','Текущий заказ'],
'Search for product...':['ابحث عن صنف...','Produkt suchen...','Rechercher un produit...','Поиск товара...'],
'Size/Platter:':['الحجم / طبق الفاكهة:','Größe / Platte:','Taille / plateau :','Размер / тарелка:'],
'Sugar/Ice:':['السكر / الثلج:','Zucker / Eis:','Sucre / glace :','Сахар / лёд:'],
'Small':['صغير','Klein','Petit','Маленький'],
'Medium':['وسط','Mittel','Moyen','Средний'],
'Large':['كبير','Groß','Grand','Большой'],
'Platter S':['طبق صغير','Platte S','Plateau S','Тарелка S'],
'Platter M':['طبق وسط','Platte M','Plateau M','Тарелка M'],
'Platter L':['طبق كبير','Platte L','Plateau L','Тарелка L'],
'Normal · Normal Ice':['سكر عادي · ثلج عادي','Normaler Zucker · Normales Eis','Sucre normal · Glaçons normaux','Обычный сахар · Обычный лёд'],
'No Sugar · Ice':['بدون سكر · ثلج','Ohne Zucker · Eis','Sans sucre · Glaçons','Без сахара · Лёд'],
'Less Sugar · +Ice':['سكر أقل · ثلج زيادة','Weniger Zucker · Mehr Eis','Moins de sucre · Plus de glace','Меньше сахара · Больше льда'],
'No Ice':['بدون ثلج','Ohne Eis','Sans glace','Без льда'],
'Discount':['الخصم','Rabatt','Remise','Скидка'],
'Tax':['الضريبة','Steuer','Taxe','Налог'],
'Total':['الإجمالي','Gesamt','Total','Итого'],
'Orders':['الطلبات','Bestellungen','Commandes','Заказы'],
'Reports':['التقارير','Berichte','Rapports','Отчёты'],
'Settings':['الإعدادات','Einstellungen','Paramètres','Настройки'],
'Print Bill':['طباعة الفاتورة','Beleg drucken','Imprimer le reçu','Печать чека'],
'Cash':['نقدي','Bar','Espèces','Наличные'],
'Pay by Visa':['الدفع بفيزا','Mit Visa bezahlen','Payer par carte','Оплата картой'],
'Complete Order':['إتمام الطلب','Bestellung abschließen','Valider la commande','Завершить заказ'],
'Today Offers':['عروض اليوم','Tagesangebote','Offres du jour','Предложения дня'],
"Today's Offers":['عروض اليوم','Tagesangebote','Offres du jour','Предложения дня'],
'Room number or customer name (optional)':['رقم الغرفة أو اسم العميل (اختياري)','Zimmernummer oder Kundenname (optional)','Numéro de chambre ou nom du client (facultatif)','Номер комнаты или имя клиента (необязательно)'],
'Room / Target':['الغرفة / الوجهة','Zimmer / Ziel','Chambre / destination','Номер / место'],
'Room / Customer':['الغرفة / العميل','Zimmer / Kunde','Chambre / client','Номер / клиент'],
'Hold Order':['تعليق الطلب','Bestellung parken','Mettre en attente','Отложить заказ'],
'Held Orders':['الطلبات المعلقة','Geparkte Bestellungen','Commandes en attente','Отложенные заказы'],
'Load to POS':['تحميل إلى الكاشير','In Kasse laden','Charger en caisse','Загрузить в кассу'],
'No held room/table/boat orders.':['لا توجد طلبات معلقة.','Keine geparkten Bestellungen.','Aucune commande en attente.','Нет отложенных заказов.'],
'Incoming QR Orders':['طلبات QR الواردة','Eingehende QR-Bestellungen','Commandes QR entrantes','Входящие QR-заказы'],
'No expenses recorded.':['لا توجد مصروفات مسجلة.','Keine Ausgaben erfasst.','Aucune dépense enregistrée.','Расходы не записаны.'],
'No completed orders yet.':['لا توجد طلبات مكتملة حتى الآن.','Noch keine abgeschlossenen Bestellungen.','Aucune commande terminée pour le moment.','Завершённых заказов пока нет.'],
'Completed Orders':['الطلبات المكتملة','Abgeschlossene Bestellungen','Commandes terminées','Завершённые заказы'],
'Cash Sales (EGP)':['مبيعات النقدي (جنيه)','Barumsatz (EGP)','Ventes espèces (EGP)','Продажи за наличные (EGP)'],
'Visa Sales (EGP)':['مبيعات فيزا (جنيه)','Visa-Umsatz (EGP)','Ventes carte (EGP)','Продажи картой (EGP)'],
'Held / QR Pending':['معلق / طلبات QR','Geparkt / QR ausstehend','En attente / QR','Ожидают / QR'],
'No matching orders found for':['لا توجد طلبات مطابقة لـ','Keine passenden Bestellungen gefunden für','Aucune commande correspondante pour','Заказы не найдены для'],
'Order':['الطلب','Bestellung','Commande','Заказ'],
'Payment':['الدفع','Zahlung','Paiement','Оплата'],
'Total (EGP)':['الإجمالي (جنيه)','Gesamt (EGP)','Total (EGP)','Итого (EGP)'],
'Items':['الأصناف','Artikel','Articles','Товары'],
'Action':['الإجراء','Aktion','Action','Действие'],
'Type':['النوع','Typ','Type','Тип'],
'Amount':['المبلغ','Betrag','Montant','Сумма'],
'EGP Equiv.':['ما يعادل بالجنيه','EGP-Gegenwert','Équiv. EGP','Эквивалент EGP'],
'Date':['التاريخ','Datum','Date','Дата'],
'Note':['ملاحظات','Notiz','Note','Примечание'],
'Actions':['إجراءات','Aktionen','Actions','Действия'],
'Edit':['تعديل','Bearbeiten','Modifier','Изменить'],
'Delete':['حذف','Löschen','Supprimer','Удалить'],
'Method':['طريقة الدفع','Zahlungsart','Mode de paiement','Способ оплаты'],
'Currency':['العملة','Währung','Devise','Валюта'],
'Order ID':['رقم الطلب','Bestellnummer','N° de commande','Номер заказа'],
'Room / Target':['الغرفة / الوجهة','Zimmer / Ziel','Chambre / destination','Номер / место'],
'Cash Collected (EGP)':['النقدية المحصلة (جنيه)','Eingenommenes Bargeld (EGP)','Espèces collectées (EGP)','Получено наличными (EGP)'],
'Visa / Card (EGP)':['فيزا / بطاقة (جنيه)','Visa / Karte (EGP)','Carte (EGP)','Карта (EGP)'],
'Expenses (EGP)':['المصروفات (جنيه)','Ausgaben (EGP)','Dépenses (EGP)','Расходы (EGP)'],
'Expected Net Drawer (EGP)':['صافي الدرج المتوقع (جنيه)','Erwarteter Kassenbestand (EGP)','Solde net prévu (EGP)','Ожидаемый остаток кассы (EGP)'],
'EGP Orders Total':['إجمالي طلبات الجنيه','Bestellungen gesamt EGP','Total commandes EGP','Всего заказов EGP'],
'USD Orders Total':['إجمالي طلبات الدولار','Bestellungen gesamt USD','Total commandes USD','Всего заказов USD'],
'EUR Orders Total':['إجمالي طلبات اليورو','Bestellungen gesamt EUR','Total commandes EUR','Всего заказов EUR'],
'Net Drawer (EGP)':['صافي الدرج (جنيه)','Kassenbestand netto (EGP)','Solde net (EGP)','Остаток кассы (EGP)'],
'Save':['حفظ','Speichern','Enregistrer','Сохранить'],
'Cancel':['إلغاء','Abbrechen','Annuler','Отмена'],
'Close':['إغلاق','Schließen','Fermer','Закрыть'],
'Search':['بحث','Suchen','Rechercher','Поиск'],
'Backup':['نسخة احتياطية','Backup','Sauvegarde','Резервная копия'],
'Export Backup':['تصدير نسخة احتياطية','Backup exportieren','Exporter la sauvegarde','Экспортировать резервную копию'],
'Import Backup':['استيراد نسخة احتياطية','Backup importieren','Importer la sauvegarde','Импортировать резервную копию'],
'Exchange Rates':['أسعار الصرف','Wechselkurse','Taux de change','Курсы валют'],
'USD Rate':['سعر الدولار','USD-Kurs','Taux USD','Курс USD'],
'EUR Rate':['سعر اليورو','EUR-Kurs','Taux EUR','Курс EUR'],
'Save Rates':['حفظ أسعار الصرف','Kurse speichern','Enregistrer les taux','Сохранить курсы'],
'Cash Custody':['العهدة النقدية','Bargeldbestand','Caisse de garde','Денежная касса'],
'Cash received':['استلام نقدية','Bargeld erhalten','Espèces reçues','Получение наличных'],
'Cash withdrawn':['سحب نقدية','Bargeld entnommen','Retrait d’espèces','Выдача наличных'],
'Description / responsible person':['البيان / اسم المسؤول','Beschreibung / Verantwortlicher','Description / responsable','Описание / ответственный'],
'Add movement':['إضافة حركة','Bewegung hinzufügen','Ajouter un mouvement','Добавить операцию'],
'Amount':['المبلغ','Betrag','Montant','Сумма'],
'Inventory':['المخزون','Bestand','Inventaire','Склад'],
'Purchases':['المشتريات','Einkäufe','Achats','Закупки'],
'Suppliers':['الموردون','Lieferanten','Fournisseurs','Поставщики'],
'Kitchen':['المطبخ','Küche','Cuisine','Кухня'],
'Staff':['الموظفون','Mitarbeiter','Personnel','Персонал'],
'Profit':['الأرباح','Gewinn','Bénéfice','Прибыль'],
'Room number or customer name:':['رقم الغرفة أو اسم العميل:','Zimmernummer oder Kundenname:','Numéro de chambre ou nom du client :','Номер комнаты или имя клиента:'],
'Edit Total (EGP):':['تعديل الإجمالي (جنيه):','Gesamtbetrag bearbeiten (EGP):','Modifier le total (EGP) :','Изменить итог (EGP):'],
'Edit Payment Method (Cash / Visa):':['تعديل طريقة الدفع (نقدي / فيزا):','Zahlungsart bearbeiten (Bar / Visa):','Modifier le paiement (espèces / carte) :','Изменить способ оплаты (наличные / карта):'],
'Edit Expense Type:':['تعديل نوع المصروف:','Ausgabenart bearbeiten:','Modifier le type de dépense :','Изменить тип расхода:'],
'Edit Note:':['تعديل الملاحظة:','Notiz bearbeiten:','Modifier la note :','Изменить примечание:'],
'Receipt':['الإيصال','Beleg','Reçu','Квитанция'],
'Paid:':['المدفوع:','Bezahlt:','Payé :','Оплачено:'],
'Firebase Synced':['تمت المزامنة مع Firebase','Mit Firebase synchronisiert','Synchronisé avec Firebase','Синхронизировано с Firebase'],
'Queued for Retry':['في انتظار إعادة المحاولة','Wartet auf erneuten Versuch','En attente de nouvelle tentative','Ожидает повтора']
};
const sourceText=new WeakMap(),sourceAttr=new WeakMap();
function lang(){try{return (window.posState&&posState.lang)||document.documentElement.lang||'en'}catch(e){return 'en'}}
function translate(s){const k=s.replace(/\s+/g,' ').trim();const v=L[k];const n={ar:0,de:1,fr:2,ru:3}[lang()];return v&&n!==undefined?v[n]:s}
function apply(root){const n=lang();document.documentElement.lang=n;document.documentElement.dir=n==='ar'?'rtl':'ltr';document.body.dir=n==='ar'?'rtl':'ltr';
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=w.nextNode()){if(!sourceText.has(node))sourceText.set(node,node.nodeValue);const original=sourceText.get(node);const lead=(original.match(/^\s*/)||[''])[0],tail=(original.match(/\s*$/)||[''])[0];const raw=original.trim();const tr=translate(raw);const next=tr===raw?original:lead+tr+tail;if(node.nodeValue!==next)node.nodeValue=next;}
 root.querySelectorAll('*').forEach(el=>['placeholder','title','aria-label'].forEach(attr=>{if(!el.hasAttribute(attr))return;let m=sourceAttr.get(el);if(!m){m={};sourceAttr.set(el,m)}if(!(attr in m))m[attr]=el.getAttribute(attr);const v=m[attr],tr=translate(v);if(el.getAttribute(attr)!==(tr===v?v:tr))el.setAttribute(attr,tr)}));
}
let queued=false;function schedule(){if(queued)return;queued=true;setTimeout(()=>{queued=false;apply(document.body)},0)}
document.addEventListener('click',e=>{if(e.target.closest('[data-lang],.lang-pill,[data-fclang]'))schedule()},true);
document.addEventListener('change',e=>{if(e.target.matches('[data-lang]'))schedule()},true);
const mo=new MutationObserver(schedule);function start(){apply(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true});schedule()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.FreshlyApplyGlobalLanguage=apply;
})();