const qty=document.getElementById('quantity'),generate=document.getElementById('generate'),cardsEl=document.getElementById('cards'),area=document.getElementById('result-area');
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function sample(arr,n){return shuffle([...arr]).slice(0,n).sort((a,b)=>a-b)}
function makeCard(){
  let rowCols, counts, tries=0;
  do {
    rowCols=[sample(Array.from({length:9},(_,i)=>i),5),sample(Array.from({length:9},(_,i)=>i),5),sample(Array.from({length:9},(_,i)=>i),5)];
    counts=Array(9).fill(0); rowCols.flat().forEach(c=>counts[c]++);
    tries++;
  } while((counts.some(x=>x===0||x>3)) && tries<10000);
  const rows=[Array(9).fill(null),Array(9).fill(null),Array(9).fill(null)];
  for(let c=0;c<9;c++){
    const min=c===0?1:c*10, max=c===8?90:c*10+9;
    const values=sample(Array.from({length:max-min+1},(_,i)=>min+i),counts[c]);
    const occupied=[0,1,2].filter(r=>rowCols[r].includes(c));
    occupied.forEach((r,i)=>rows[r][c]=values[i]);
  }
  return rows;
}
function signature(rows){return rows.map(r=>r.map(v=>v??'-').join(',')).join('|')}
function createCard(rows,index){
  const article=document.createElement('article');article.className='bingo-card';
  const h=document.createElement('h3');h.textContent=`BANKOPLADE ${index+1}`;article.appendChild(h);
  const table=document.createElement('table');table.className='bingo-table';const body=document.createElement('tbody');
  rows.forEach(row=>{const tr=document.createElement('tr');row.forEach(v=>{const td=document.createElement('td');if(v===null){td.className='empty';td.innerHTML='&nbsp;'}else td.textContent=v;tr.appendChild(td)});body.appendChild(tr)});
  table.appendChild(body);article.appendChild(table);
  const footer=document.createElement('div');footer.className='bingo-card-footer';
  const brand=document.createElement('div');brand.className='bingo-card-brand';
  const name=document.createElement('strong');name.textContent='GratisBankoSpil';
  const url=document.createElement('span');url.textContent='gratisbankospil.github.io';
  brand.append(name,url);
  const qr=document.createElement('div');qr.className='bingo-qr';qr.setAttribute('role','img');qr.setAttribute('aria-label','QR-kode til GratisBankoSpil');
  footer.append(brand,qr);article.appendChild(footer);
  if(window.QRCode){new QRCode(qr,{text:'https://gratisbankospil.github.io/',width:76,height:76,colorDark:'#172b27',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});}
  else {qr.textContent='QR-kode kræver internetforbindelse';qr.classList.add('qr-unavailable');}
  return article;
}
function createNumberControlSheet(){
  const sheet=document.createElement('section');
  sheet.className='number-control-sheet';
  const grid=document.createElement('div');
  grid.className='number-control-grid';
  for(let n=1;n<=90;n++){
    const cell=document.createElement('div');
    cell.className='number-control-cell';
    const number=document.createElement('span');
    number.textContent=n;
    const mark=document.createElement('span');
    mark.className='number-control-box';
    mark.setAttribute('aria-hidden','true');
    cell.append(number,mark);
    grid.appendChild(cell);
  }
  sheet.append(grid);
  return sheet;
}

generate.addEventListener('click',()=>{
  const n=Math.max(1,Math.min(300,parseInt(qty.value,10)||1));
  qty.value=n;
  cardsEl.innerHTML='';
  const seen=new Set();
  let made=0,attempts=0;
  while(made<n&&attempts<n*100){
    attempts++;
    const rows=makeCard(),key=signature(rows);
    if(seen.has(key))continue;
    seen.add(key);
    if(made%3===0){
      const page=document.createElement('div');
      page.className='print-page';
      cardsEl.appendChild(page);
    }
    cardsEl.lastElementChild.appendChild(createCard(rows,made));
    made++;
  }
  const pages=cardsEl.querySelectorAll('.print-page');
  if(pages.length) pages[pages.length-1].classList.add('print-page-last');
  cardsEl.appendChild(createNumberControlSheet());
  document.getElementById('result-count').textContent=`${made} unikke bankoplader genereret`;
  area.hidden=false;
  area.scrollIntoView({behavior:'smooth'});
});
document.getElementById('print').addEventListener('click',()=>window.print());