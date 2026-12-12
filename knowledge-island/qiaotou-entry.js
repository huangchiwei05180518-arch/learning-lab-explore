(() => {
 const row=document.querySelector('#planned-list [data-key="qiaotou"]');
 const info=row?.querySelector('.pin-info');
 if(!info)return;
 const entry=document.createElement('a');
 entry.id='qiaotou-entry';
 entry.className='frame-button';
 entry.href='./qiaotou/?from=island';
 entry.textContent='試走橋仔頭糖廠';
 info.append(entry);
 const url=new URL(location.href);
 if(url.searchParams.get('return')!=='qiaotou')return;
 const drawer=document.getElementById('map-drawer');
 if(!drawer)return;
 drawer.open=true;
 requestAnimationFrame(()=>(row.hidden ? drawer.querySelector('summary') : entry)?.focus());
 url.searchParams.delete('return');
 history.replaceState(history.state,'',url.pathname+url.search+url.hash);
})();
