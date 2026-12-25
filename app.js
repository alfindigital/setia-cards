const $=id=>document.getElementById(id)
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(id,eng)=>en?eng:id
const presets=[
 ['Kopi Sore','Kopi susu gratis','Free milk coffee',5,'rust'],
 ['Biru Laundry','Cuci gratis 1 kg','1 kg free wash',8,'ink'],
 ['Cukur Rapi','Potong rambut gratis','Free haircut',10,'pine']
]
let shops,index,role
function reset(){
 shops=presets.map(([name,id,eng,goal,color])=>({name,id,eng,goal,color,count:goal-1,issued:goal-1,claimed:0}))
 index=0
 role='customer'
 draw()
}
function action(id,text,fn,primary=false,disabled=false){
 const b=document.createElement('button')
 b.id=id;b.textContent=text;b.disabled=disabled;b.onclick=fn
 if(primary)b.className='action'
 $('content').append(b)
}
function draw(){
 const shop=shops[index],ready=shop.count===shop.goal
 const reward=shop.reward||t(shop.id,shop.eng)
 const labels={customer:t('Pelanggan','Customer'),cashier:t('Kasir','Cashier'),owner:t('Pemilik','Owner')}
 document.documentElement.lang=en?'en':'id'
 $('lang').textContent=t('English','Indonesia')
 $('label').textContent=t('Demo kartu stempel','Stamp card demo')
 $('headline').textContent=t('Satu kunjungan lebih dekat.','One visit closer.')
 $('privacy').textContent=t('Simulasi lokal. Muat ulang untuk menghapus perubahan. Hadiah hanya contoh.','Local simulation. Reload to clear changes. Rewards are fictional.')
 $('reset').textContent=t('Ulangi demo','Reset demo')
 $('shop').replaceChildren(...[t('Kedai kopi','Coffee shop'),t('Penatu','Laundry'),'Barbershop'].map((s,i)=>new Option(s,String(i))))
 $('shop').selectedIndex=index
 $('shop').setAttribute('aria-label',t('Contoh usaha','Sample business'))
 $('title').textContent=shop.name
 $('number').textContent='SETIA / 00'+(index+1)
 $('card').className=shop.color
 $('gift').textContent=reward
 $('count').textContent=shop.count+' / '+shop.goal
 $('dots').replaceChildren()
 for(let i=0;i<shop.goal;i++){
  const dot=document.createElement('span')
  if(i<shop.count){dot.className='filled';dot.textContent='✳'}
  else dot.textContent=i+1
  $('dots').append(dot)
 }
 const left=shop.goal-shop.count
 $('status').textContent=ready?t('Hadiah siap ditukar di kasir.','Ready to redeem at the counter.'):t(left+' stempel lagi untuk hadiah.',left+' more stamp'+(left===1?'':'s')+' to go.')
 for(const [key,label] of Object.entries(labels)){
  $(key).textContent=label
  $(key).setAttribute('aria-pressed',String(role===key))
  $(key).onclick=()=>{role=key;draw()}
 }
 const panel=$('content')
 panel.replaceChildren()
 function line(tag,text){
  const el=document.createElement(tag);el.textContent=text;panel.append(el)
 }
 if(role==='customer'){
  line('h2',ready?t('Saatnya tukar hadiah','Claim your reward'):t('Tunjukkan kartu ke kasir','Show your card at checkout'))
  line('p',t('Setiap kunjungan mendapat satu stempel. Kumpulkan '+shop.goal+' stempel untuk mendapatkan hadiah. Coba peran kasir untuk melanjutkan.','Each visit earns one stamp. Collect '+shop.goal+' stamps for your reward. Switch to the cashier to try it.'))
  action('next',t('Coba sebagai kasir →','Try cashier mode →'),()=>{role='cashier';draw()},true)
 }else if(role==='cashier'){
  line('h2',t('Meja kasir','At the counter'))
  line('p',t('Tambahkan satu stempel per kunjungan simulasi. Penukaran memulai kartu baru.','Add one stamp per simulated visit. Redeeming starts a fresh card.'))
  action('stamp',t('+ Tambah stempel','+ Add stamp'),()=>{if(shop.count<shop.goal){shop.count++;shop.issued++;draw()}},!ready,ready)
  action('redeem',t('Tukar hadiah','Redeem reward'),()=>{if(shop.count===shop.goal){shop.claimed++;shop.count=0;draw()}},ready,!ready)
 }else{
  line('h2',t('Program loyalitas','Loyalty programme'))
  panel.insertAdjacentHTML('beforeend','<div class="row">'+t('Stempel terbit','Stamps issued')+'<strong>'+shop.issued+'</strong>'+t('Ditukar','Redeemed')+'<strong id="claimed">'+shop.claimed+'</strong></div>')
  const form=document.createElement('form')
  form.innerHTML='<label>'+t('Nama usaha','Business name')+'<input required maxlength="32" id="name"></label><label>'+t('Hadiah','Reward')+'<input required maxlength="50" id="reward"></label><label>'+t('Target stempel (3–30)','Stamp goal (3–30)')+'<input required type="number" min="3" max="30" id="goal"></label><label>'+t('Warna kartu','Card colour')+'<select id="color"><option value="rust">'+t('Terakota','Terracotta')+'</option><option value="pine">'+t('Hijau pinus','Pine')+'</option><option value="ink">'+t('Biru tinta','Ink')+'</option></select></label><button class="action" id="save">'+t('Simpan kartu','Save card')+'</button>'
  panel.append(form)
  $('name').value=shop.name;$('reward').value=reward;$('goal').value=shop.goal;$('color').value=shop.color
  form.onsubmit=e=>{
   e.preventDefault()
   const name=$('name').value.trim(),gift=$('reward').value.trim(),goal=Number($('goal').value)
   if(!name||!gift||goal<shop.count){line('p',t('Isi semua kolom. Target minimal sama dengan stempel terkumpul.','Complete all fields. The goal must cover stamps already earned.'));return}
   if(gift!==reward)shop.reward=gift
   Object.assign(shop,{name,goal,color:$('color').value})
   role='customer';draw()
  }
 }
}
$('shop').onchange=e=>{index=e.target.selectedIndex;draw()}
$('lang').onclick=()=>{en=!en;draw()}
$('reset').onclick=reset
reset()
