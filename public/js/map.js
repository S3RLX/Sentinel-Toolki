let map,pin,gmap;
function mapView(){
  main.innerHTML=`<h1>Peta & Lokasi</h1><div class=bar><input id=q placeholder="Alamat, mis. Monas, Jakarta"><button id=go class=pri><i data-lucide=search></i>Cari alamat</button><input id=ip placeholder="IP (kosong = IP Anda)"><button id=tr><i data-lucide=radar></i>Lacak IP</button><button id=me><i data-lucide=locate-fixed></i>Lokasi saya</button></div><div id=map></div><div class=row><pre id=info>Klik peta untuk melihat alamat titik tersebut.</pre><div id=gm></div></div>`;
  if(typeof L=='undefined'){$('#map').textContent='Leaflet gagal dimuat (cek koneksi internet).';return}
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap'}),
  sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Esri'}),
  topo=L.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png',{attribution:'OpenTopoMap'});
  map=L.map('map',{layers:[osm]}).setView([-2.5,118],5);L.control.layers({OpenStreetMap:osm,Satelit:sat,Topografi:topo}).addTo(map);pin=null;
  const show=(lat,lon,text)=>{if(pin)pin.remove();pin=L.marker([lat,lon]).addTo(map);map.setView([lat,lon],Math.max(map.getZoom(),14));
    $('#info').textContent=text+`\nKoordinat: ${(+lat).toFixed(5)}, ${(+lon).toFixed(5)}`;
    $('#gm').innerHTML=`<a target=_blank rel=noopener href="https://www.google.com/maps/search/?api=1&query=${lat},${lon}">Buka di Google Maps</a> | <a target=_blank rel=noopener href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}">OpenStreetMap</a><iframe loading=lazy src="https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed"></iframe>`};
  const fail=e=>$('#info').textContent='Error: '+e.message;
  const rev=async(lat,lon)=>{try{const r=await get(`/reverse?lat=${lat}&lon=${lon}`);show(lat,lon,r.display_name||'Alamat tidak ditemukan')}catch(e){fail(e)}};
  map.on('click',e=>rev(e.latlng.lat,e.latlng.lng));
  $('#go').onclick=async()=>{try{const r=await get('/geocode?q='+encodeURIComponent($('#q').value));if(!r.length)throw new Error('Alamat tidak ditemukan');show(r[0].lat,r[0].lon,r[0].display_name)}catch(e){fail(e)}};
  $('#q').onkeydown=e=>e.key=='Enter'&&$('#go').click();
  $('#tr').onclick=async()=>{try{const r=await get('/ipgeo?ip='+encodeURIComponent($('#ip').value.trim()));show(r.lat,r.lon,lines(r)+'\n(Perkiraan tingkat kota, bukan lokasi presisi)')}catch(e){fail(e)}};
  $('#me').onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>rev(p.coords.latitude,p.coords.longitude),e=>fail(e),{enableHighAccuracy:true}):fail(new Error('Geolocation tidak didukung'));
}
