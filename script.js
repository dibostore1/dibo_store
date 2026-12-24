let defaultProducts=[
{id:1,name:"بنطلون Essentials اسود",price:850,old:1100,img:"1.jpg",cat:"pants",avail:true,stock:5,sizes:["M","L","XL"],desc:"بنطلون Essentials خامة تقيلة"},
{id:2,name:"سويت شيرت Essentials",price:950,old:1200,img:"2.jpg",cat:"hoodie",avail:true,stock:3,sizes:["M","L","XL","XXL"],desc:"سويت شيرت أوفر سايز"},
{id:3,name:"جاكيت Essentials",price:1450,old:1800,img:"3.jpg",cat:"jacket",avail:true,stock:2,sizes:["L","XL"],desc:"جاكيت تقيل للشتا"},
{id:4,name:"هودي Essentials",price:1050,old:1300,img:"4.jpg",cat:"hoodie",avail:true,stock:7,sizes:["M","L","XL"],desc:"هودي Essentials الأصلي"},
{id:5,name:"ترينج Essentials اسود",price:1650,old:2000,img:"5.jpg",cat:"hoodie",avail:false,stock:0,sizes:["M","L"],desc:"ترينج كامل اسود"},
{id:6,name:"ترينج Essentials رمادي",price:1650,old:2000,img:"6.jpg",cat:"hoodie",avail:true,stock:4,sizes:["M","L","XL"],desc:"ترينج رمادي فاتح"},
];
let products = [...defaultProducts];

const SUPABASE_URL = "https://hocwxhdqhihwrfoqbhgy.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvY3d4aGRxaGlod3Jmb3FiaGd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NDQxOTUsImV4cCI6MjExMzQyMDE5NX0.KMdALjcTR2OP2aVAXlWY5QbFxJG_yJX5kQcj7l9-iyI";

async function loadFromSupabase(){
  try{
    let res = await fetch(SUPABASE_URL + "/rest/v1/products?select=*&order=id.desc", {
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    });
    let data = await res.json();
    let fromDB = data.map(function(p){
      return {id: 1000 + p.id, name: p.name, price: Number(p.price), old: Number(p.price)+200, img: p.image || "1.jpg", cat:"hoodie", avail: Number(p.stock) > 0, stock: Number(p.stock), sizes:["M","L","XL"], desc: p.desc || "منتج جديد من DIBO STORE"};
    });
    products = defaultProducts.concat(fromDB);
    render(products);
  }catch(e){ render(products); }
}
loadFromSupabase();
let cart=[],favs=[],selectedSize={},currentDetail=null,discount=0;

function saveCart(){
  localStorage.setItem("dibo_cart", JSON.stringify(cart));
  localStorage.setItem("dibo_discount", discount);
}
function loadCart(){
  try{
    let saved = JSON.parse(localStorage.getItem("dibo_cart") || "[]");
    if(saved.length) cart = saved;
    discount = Number(localStorage.getItem("dibo_discount") || 0);
    updateCartCount();
  }catch(e){}
}
loadCart();

function render(list){
let box=document.getElementById("products");
let html="";
list.forEach((p,i)=>{
let sizeBtns=p.sizes.map(s=>`<button onclick="pickSize(${p.id},'${s}',this)">${s}</button>`).join("");
let heart=favs.includes(p.id)?"❤️":"🤍";
let loadType = i<2 ? "eager" : "lazy";
html+=`<div class="card">
<button class="fav" onclick="toggleFav(${p.id})">${heart}</button>
<img src="${p.img}" onclick="openDetail(${p.id})" loading="${loadType}" decoding="async" onerror="this.src='1.jpg'" style="cursor:pointer;width:100%;height:250px;object-fit:cover;border-radius:10px;background:#222">
<h3 onclick="openDetail(${p.id})" style="cursor:pointer">${p.name}</h3>
<span class="price">${p.price} جنيه</span> <span class="old">${p.old} جنيه</span><br>
<span class="badge ${p.avail?'ok':'out'}">${p.avail?'✅ متاح - فاضل '+p.stock+' قطع':'❌ خلصان'}</span>
<p>المقاسات:</p><div class="sizes">${sizeBtns}</div>
<p>الألوان:</p><div class="colors" style="display:flex;gap:8px;justify-content:center"><span style="background:black;width:22px;height:22px;border-radius:50%;display:inline-block;border:2px solid #d4af37"></span><span style="background:grey;width:22px;height:22px;border-radius:50%;display:inline-block;border:2px solid #555"></span><span style="background:white;width:22px;height:22px;border-radius:50%;display:inline-block;border:2px solid #555"></span></div>
${p.avail?`<button class="add" onclick="addToCart(${p.id})">🛒 ضيف للسلة</button>`:`<button class="add" disabled>خلصان</button><button class="notify" onclick="notifyMe('${p.name}')">🔔 نبهني لما يرجع</button>`}
<p style="font-size:12px;color:#aaa">دوس على الصورة للتفاصيل</p></div>`;
});
box.innerHTML=html;
}
function pickSize(id,size,el){selectedSize[id]=size;el.parentElement.querySelectorAll("button").forEach(b=>b.classList.remove("active"));el.classList.add("active");}
function addToCart(id,qty=1,img2){
if(typeof id === 'string'){
  let name = id; let price = qty; let img = img2 || "1.jpg";
  let found = cart.find(c=>c.name==name);
  if(found) found.qty+=1; else cart.push({id:Date.now()+Math.floor(Math.random()*1000),name:name,price:price,size:"M",qty:1,img:img});
  updateCartCount(); saveCart();
  document.getElementById("msg").innerText="اتضاف: "+name+" 🔥";
  return;
}
let p=products.find(x=>x.id==id);
if(!p) return;
let size=selectedSize[id]||p.sizes[0];
let found=cart.find(c=>c.id==id&&c.size==size);
if(found) found.qty+=qty; else cart.push({id:p.id,name:p.name,price:p.price,size:size,qty:qty});
updateCartCount(); saveCart(); document.getElementById("msg").innerText="اتضاف: "+p.name+" مقاس "+size+" 🔥";
}
function updateCartCount(){let n=0;cart.forEach(c=>n+=c.qty);document.getElementById("cartCount").innerText=n;}
function toggleFav(id){
if(favs.includes(id)) favs=favs.filter(f=>f!==id); else favs.push(id);
document.getElementById("favCount").innerText=favs.length;render(products);
}
function showFavs(){render(products.filter(p=>favs.includes(p.id)));if(favs.length==0) alert("لسه مفيش مفضلة، دوس 🤍 على أي قطعة");}
function doSearch(){let q=document.getElementById("search").value;render(products.filter(p=>p.name.includes(q)));}
function filterCat(c){render(products.filter(p=>p.cat==c));}
function filterAll(){render(products);}
function openDetail(id){
let p=products.find(x=>x.id==id);currentDetail=id;
if(!p) return;
let img=document.getElementById("dImg");
img.src=p.img;
img.style.width="100%";
img.style.maxHeight="280px";
img.style.objectFit="cover";
img.style.borderRadius="12px";
document.getElementById("dName").innerText=p.name;
document.getElementById("dDesc").innerText=p.desc;document.getElementById("dPrice").innerText=p.price+" جنيه";
let box=document.getElementById("detailBox");
box.style.display="flex";
box.style.position="fixed";
box.style.top="0";
box.style.left="0";
box.style.right="0";
box.style.bottom="0";
box.style.zIndex="10000";
box.style.background="rgba(0,0,0,0.8)";
box.style.justifyContent="center";
box.style.alignItems="center";
box.style.overflowY="auto";
box.style.padding="15px";
let inner=box.querySelector(".modal-in");
if(inner){
inner.style.width="92%";
inner.style.maxWidth="380px";
inner.style.maxHeight="85vh";
inner.style.overflowY="auto";
inner.style.background="#1a1a1a";
inner.style.borderRadius="15px";
inner.style.padding="15px";
}
}
function closeDetail(){document.getElementById("detailBox").style.display="none";}
function addFromDetail(){addToCart(currentDetail);closeDetail();}
function notifyMe(name){
let text="عايز تنبيه لما "+name+" يرجع متاح في DIBO STORE";
window.open("https://wa.me/201203666379?text="+encodeURIComponent(text),"_blank");
}
function addReview(){
let n=document.getElementById("revName").value||"زبون";
let s=document.getElementById("revStars").value;
let t=document.getElementById("revText").value||"جامد";
document.getElementById("reviewsList").innerHTML+=`<div class="rev">${s}<br><b>${n}</b><br>${t}</div>`;
document.getElementById("revText").value="";alert("شكرا على رأيك ❤️");
}
function showCart(){
let box = document.getElementById("cartBox");
box.style.display="block";
box.style.position="fixed";
box.style.top="10px";
box.style.left="10px";
box.style.right="10px";
box.style.zIndex="9999";
box.style.background="#1a1a1a";
box.style.maxHeight="85vh";
box.style.overflowY="auto";
box.style.border="2px solid #d4af37";
box.style.borderRadius="15px";
box.style.padding="15px";
box.scrollIntoView({behavior:"smooth"});
let items=document.getElementById("cartItems");items.innerHTML=cart.length==0?"السلة فاضية":"";
let sub=0;
cart.forEach((c,i)=>{sub+=c.price*c.qty;
items.innerHTML+=`<p>${c.name} - مقاس ${c.size}<br>${c.price}ج × <button onclick="changeQty(${i},-1)">-</button> ${c.qty} <button onclick="changeQty(${i},1)">+</button> = ${c.price*c.qty}ج <button onclick="removeItem(${i})" style="background:red;color:white;border:none;padding:4px 8px;border-radius:5px">❌</button></p>`;});
let ship=parseInt(document.getElementById("ship").value||60);
let disc=sub*discount/100;
let total=sub-disc+ship;
document.getElementById("total").innerText=`المجموع: ${sub}ج - خصم ${disc}ج + شحن ${ship}ج = ${total}ج`;
}
function changeQty(i,d){cart[i].qty+=d;if(cart[i].qty<=0) cart.splice(i,1);updateCartCount();saveCart();showCart();}
function removeItem(i){cart.splice(i,1);updateCartCount();saveCart();showCart();}
function clearCart(){cart=[];updateCartCount();saveCart();showCart();}
function closeCart(){document.getElementById("cartBox").style.display="none"; document.getElementById("cartBox").style.position="";}
function applyCoupon(){
let c=document.getElementById("coupon").value;
if(c=="DIBO10"){discount=10;document.getElementById("discountMsg").innerText="✅ تم الخصم 10%";} else {discount=0;document.getElementById("discountMsg").innerText="❌ الكود غلط";}
saveCart(); showCart();
}
function orderWhats(){
if(cart.length==0){alert("السلة فاضية");return;}
let text="عايز اطلب من DIBO STORE:\n";cart.forEach(c=>{text+=`- ${c.name} مقاس ${c.size} × ${c.qty}\n`;});
text+="كود الخصم: "+(discount? "DIBO10":"مفيش")+"\nالمحافظة: "+document.getElementById("ship").options[document.getElementById("ship").selectedIndex].text;
window.open("https://wa.me/201203666379?text="+encodeURIComponent(text),"_blank");
}
render(products);
