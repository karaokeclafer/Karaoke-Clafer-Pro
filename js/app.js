const firebaseConfig = {
    apiKey: "AIzaSyCieYgvzfWRlGgMWiyKqkTDUBGce2SqpSI",
    authDomain: "karaokeclafer-8fb39.firebaseapp.com",
    databaseURL: "https://karaokeclafer-8fb39-default-rtdb.firebaseio.com",
    projectId: "karaokeclafer-8fb39",
    storageBucket: "karaokeclafer-8fb39.firebasestorage.app",
    messagingSenderId: "402030104443",
    appId: "1:402030104443:web:5317424606771e860953a9"
  };
  
  firebase.initializeApp(firebaseConfig);
  const database = firebase.database();
  
  const pMesas = document.getElementById('contenedor-mesas');
  const lEspera = document.getElementById('lista-espera');
  const lHistorial = document.getElementById('lista-historial');
  const vLocal = document.getElementById('v-local');
  const zonaVideo = document.getElementById('contenedor-pantalla');
  let contador = 0;
  
  for (let i = 1; i <= 20; i++) {
      const div = document.createElement('div');
      div.className = 'm-btn';
      div.innerText = `MESA ${i}`;
      div.onclick = () => registrarManual(i);
      pMesas.appendChild(div);
  }
  
  function registrarManual(mesa) {
      const cliente = prompt("Nombre del cliente:");
      if (!cliente) return;
      const track = prompt("Canción o Link YouTube:");
      if (!track) return;
      database.ref('pedidos').push({ mesa, cliente, cancion: track, hora: new Date().toLocaleTimeString() });
  }
  
  database.ref('pedidos').on('child_added', (snapshot) => {
      const p = snapshot.val();
      const id = snapshot.key;
      const li = document.createElement('li');
      li.id = id;
      li.innerHTML = `
          <div onclick="lanzarTurno('${p.cliente}', '${p.cancion}', '${p.mesa}', '${id}')">
              <strong>M${p.mesa} - ${p.cliente.toUpperCase()}</strong><br>
              <small>${p.cancion}</small>
          </div>
      `;
      lEspera.appendChild(li);
  });
  
  function lanzarTurno(nom, track, mesa, id) {
      document.getElementById('display-mesa').innerText = `MESA ${mesa}`;
      document.getElementById('display-cliente').innerText = nom.toUpperCase();
      document.getElementById('display-cancion').innerText = track.toUpperCase();
      const h = document.createElement('li');
      h.innerHTML = `<span>${nom}</span> <small style="float:right">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</small>`;
      lHistorial.prepend(h);
      database.ref('pedidos/' + id).remove();
      const el = document.getElementById(id); if(el) el.remove();
      contador++; document.getElementById('contador-v').innerText = contador;
      if (track.includes("youtu")) reproducirYT(track);
      else lanzarLocal('puente');
  }
  
  function lanzarClip(clip) {
      const yt = document.getElementById('yt-player'); if(yt) yt.remove();
      vLocal.style.display = "block";
      vLocal.src = `assets/videos/${clip}.mp4`;
      vLocal.play();
      vLocal.onended = () => { if(clip !== 'inicio' && clip !== 'receso') lanzarLocal('inicio'); };
  }
  
  function control(accion) {
      const yt = document.getElementById('yt-player');
      if (accion === 'stop') { if(yt) yt.remove(); vLocal.pause(); vLocal.src = ""; document.getElementById('display-cliente').innerText = "DETENIDO"; }
      else if (yt) yt.contentWindow.postMessage(`{"event":"command","func":"${accion}Video","args":""}`, '*');
      else { if(accion === 'play') vLocal.play(); else vLocal.pause(); }
  }
  
  function reproducirYT(url) {
      let id = url.includes("v=") ? url.split("v=")[1].split("&")[0] : url.split("youtu.be/")[1];
      const old = document.getElementById('yt-player'); if(old) old.remove();
      vLocal.style.display = "none"; vLocal.pause();
      const frame = document.createElement('iframe');
      frame.id = "yt-player"; 
      frame.src = `https://www.youtube.com/embed/${id}?autoplay=1&enablejsapi=1`;
      frame.setAttribute("allow", "autoplay; encrypted-media");
      zonaVideo.appendChild(frame);
  }
  
  function lanzarLocal(archivo) {
      const old = document.getElementById('yt-player'); if(old) old.remove();
      vLocal.style.display = "block"; vLocal.src = `assets/videos/${archivo}.mp4`; vLocal.play();
  }
  
  function buscarEnLista() {
      const f = document.getElementById('input-buscador').value.toUpperCase();
      const items = lEspera.getElementsByTagName('li');
      for (let i = 0; i < items.length; i++) { items[i].style.display = items[i].innerText.toUpperCase().includes(f) ? "" : "none"; }
  }
  
  function borronYCuentaNueva() {
      if(confirm("¿Limpiar todo?")) { database.ref('pedidos').set(null); lEspera.innerHTML = ""; lHistorial.innerHTML = ""; contador = 0; document.getElementById('contador-v').innerText = "0"; control('stop'); }
  }
  
  function toggleFull() { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
  setInterval(() => { document.getElementById('reloj-digital').innerText = new Date().toLocaleTimeString(); }, 1000);