const rainThreshold = 60;
let filtroActual = 'todos';

const lugaresDB = [
    { nombre: "Lavadero Express", direccion: "Av. Principal 123", lat: -34.6, lon: -58.4, tipo: "auto", horario: "Lun-Sáb 8-20h", precio: "$3500", foto: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=200&h=150&fit=crop" },
    { nombre: "Lavandería Central", direccion: "Calle 25 de Mayo 45", lat: -34.61, lon: -58.38, tipo: "ropa", horario: "Lun-Sáb 9-21h", precio: "$1200 x kg", foto: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=200&h=150&fit=crop" },
    { nombre: "AutoLimpio", direccion: "Av. San Martín 200", lat: -34.58, lon: -58.42, tipo: "auto", horario: "Lun-Dom 7-22h", precio: "$4000", foto: "https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=200&h=150&fit=crop" },
    { nombre: "Wash & Dry", direccion: "Av. del Libertador 350", lat: -34.59, lon: -58.39, tipo: "ropa", horario: "Lun-Vie 8-20h", precio: "$1500 x kg", foto: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=200&h=150&fit=crop" },
    { nombre: "Lavadero 24hs", direccion: "Av. Rivadavia 500", lat: -34.62, lon: -58.41, tipo: "auto", horario: "24 horas", precio: "$5000", foto: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=200&h=150&fit=crop" },
    { nombre: "EcoLimpio", direccion: "Calle Juan B. Justo 80", lat: -34.57, lon: -58.43, tipo: "ropa", horario: "Lun-Sáb 9-18h", precio: "$1000 x kg", foto: "https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=200&h=150&fit=crop" },
    { nombre: "CarWash Premium", direccion: "Av. Buenos Aires 120", lat: -34.605, lon: -58.385, tipo: "auto", horario: "Lun-Sáb 8-20h", precio: "$6000", foto: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=200&h=150&fit=crop" },
    { nombre: "LavaFácil", direccion: "Av. Córdoba 450", lat: -34.595, lon: -58.395, tipo: "ropa", horario: "Lun-Vie 9-19h", precio: "$800 x kg", foto: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=200&h=150&fit=crop" },
    { nombre: "FullWash", direccion: "Calle Mitre 250", lat: -34.615, lon: -58.405, tipo: "auto", horario: "Lun-Dom 8-22h", precio: "$4500", foto: "https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=200&h=150&fit=crop" },
    { nombre: "Tintorería Express", direccion: "Av. Santa Fe 300", lat: -34.585, lon: -58.375, tipo: "ropa", horario: "Lun-Sáb 9-20h", precio: "$2000 x kg", foto: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=200&h=150&fit=crop" }
];

let coordenadasActuales = null;

function distanciaKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

let map = null;
let mapMarkers = [];

function getPromedioEstrellas(nombre) {
    const resenas = JSON.parse(localStorage.getItem('resenas_' + nombre) || '[]');
    if (resenas.length === 0) return 0;
    return resenas.reduce((s, r) => s + r.estrellas, 0) / resenas.length;
}

function renderEstrellas(promedio, interactivo, nombre) {
    let html = '<div class="lugar-stars">';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.round(promedio)) {
            html += '<span class="active">&#9733;</span>';
        } else {
            html += '<span class="empty">&#9733;</span>';
        }
    }
    html += '</div>';
    if (interactivo) {
        html += '<button class="lugar-review-btn" onclick="abrirResenna(\'' + nombre.replace(/'/g, "\\'") + '\')">✍️ Reseñar</button>';
    }
    return html;
}

function initMap(lat, lon) {
    if (map) { map.remove(); map = null; }
    mapMarkers = [];
    const mapDiv = document.getElementById('mapa');
    if (!mapDiv) return;
    
    document.getElementById('mapa-section').classList.remove('hidden');
    
    map = L.map('mapa', { zoomControl: true }).setView([lat, lon], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    
    setTimeout(() => { if (map) map.invalidateSize(); }, 500);
}

function actualizarMapa(lat, lon) {
    if (!map) { initMap(lat, lon); }
    if (!map) return;
    
    mapMarkers.forEach(m => map.removeLayer(m));
    mapMarkers = [];
    
    let lugares = lugaresDB.map(l => ({
        ...l,
        distancia: distanciaKm(lat, lon, l.lat, l.lon)
    })).filter(l => l.distancia < 50);
    
    if (filtroActual !== 'todos') {
        lugares = lugares.filter(l => l.tipo === filtroActual);
    }
    
    const emojis = { auto: '🚗', ropa: '👕' };
    lugares.forEach(l => {
        const marker = L.marker([l.lat, l.lon]).addTo(map);
        const prom = getPromedioEstrellas(l.nombre);
        marker.bindPopup('<b>' + l.nombre + '</b><br>' + l.direccion +
            '<br>' + (emojis[l.tipo] || '') + ' ' + l.tipo +
            '<br>⭐ ' + prom.toFixed(1) + '/5' +
            '<br>📍 ' + l.distancia.toFixed(1) + ' km');
        mapMarkers.push(marker);
    });
    
    // Centrar en la ciudad con zoom 12
    map.setView([lat, lon], 10);
}

function mostrarLugaresCercanos(lat, lon) {
    const lugaresList = document.getElementById('lugares-list');
    if (!lugaresList) return;
    
    coordenadasActuales = { lat, lon };
    
    // Siempre mostrar el mapa centrado en la ciudad
    initMap(lat, lon);
    
    let lugaresFiltrados = lugaresDB.map(l => ({
        ...l,
        distancia: distanciaKm(lat, lon, l.lat, l.lon)
    })).filter(l => l.distancia < 50);
    
    if (filtroActual !== 'todos') {
        lugaresFiltrados = lugaresFiltrados.filter(l => l.tipo === filtroActual);
    }
    
    const lugaresOrdenados = lugaresFiltrados.sort((a, b) => a.distancia - b.distancia).slice(0, 5);
    
    if (lugaresOrdenados.length === 0) {
        lugaresList.innerHTML = '<p style="color:#64748b;font-size:0.85rem;">No hay lavaderos registrados cerca.</p>';
        return;
    }
    
    lugaresList.innerHTML = lugaresOrdenados.map(l => {
        const prom = getPromedioEstrellas(l.nombre);
        return '<div class="lugar-item">' +
            '<div class="lugar-header">' +
                '<img src="' + l.foto + '" class="lugar-foto" alt="' + l.nombre + '">' +
                '<div class="lugar-info">' +
                    '<div class="lugar-nombre">' + l.nombre + '</div>' +
                    '<div class="lugar-direccion">' + l.direccion + '</div>' +
                    '<span class="lugar-tipo ' + l.tipo + '">' + (l.tipo === 'auto' ? '🚗 Auto' : '👕 Ropa') + '</span>' +
                    '<div class="lugar-dist">📍 A ' + l.distancia.toFixed(1) + ' km</div>' +
                '</div>' +
            '</div>' +
            '<div class="lugar-detalles">' +
                '<span class="lugar-horario">🕐 ' + l.horario + '</span>' +
                '<span class="lugar-precio">💰 ' + l.precio + '</span>' +
            '</div>' +
            renderEstrellas(prom, true, l.nombre) +
            '<div class="lugar-acciones">' +
                '<a href="https://www.google.com/maps/dir/?api=1&destination=' + l.lat + ',' + l.lon + '" target="_blank" class="accion-btn">🗺️ Cómo llegar</a>' +
                '<button class="accion-btn" onclick="compartirUbicacion(\'' + l.nombre.replace(/'/g, "\\'") + '\',' + l.lat + ',' + l.lon + ')">📤 Compartir</button>' +
            '</div>' +
        '</div>';
    }).join('');
    
    // Agregar marcadores al mapa
    actualizarMapa(lat, lon);
}

// Sistema de reseñas
function abrirResenna(nombre) {
    document.getElementById('review-lugar-nombre').textContent = nombre;
    document.getElementById('review-text').value = '';
    document.querySelectorAll('.review-stars span').forEach(s => s.classList.remove('active'));
    
    // Mostrar historial de reseñas
    const historyDiv = document.getElementById('review-history');
    const resenas = JSON.parse(localStorage.getItem('resenas_' + nombre) || '[]');
    if (resenas.length === 0) {
        historyDiv.innerHTML = '<p class="review-empty">Sin reseñas aún. ¡Sé el primero!</p>';
    } else {
        historyDiv.innerHTML = resenas.slice().reverse().map(r => {
            let stars = '';
            for (let i = 1; i <= 5; i++) stars += i <= r.estrellas ? '&#9733;' : '&#9734;';
            const fecha = new Date(r.fecha).toLocaleDateString('es-AR');
            return '<div class="review-item"><div class="review-item-stars">' + stars + '</div>' +
                (r.comentario ? '<p class="review-item-text">' + r.comentario + '</p>' : '') +
                '<span class="review-item-date">' + fecha + '</span></div>';
        }).join('');
    }
    
    document.getElementById('review-modal').classList.add('visible');
    
    document.querySelectorAll('.review-stars span').forEach(s => {
        s.onclick = function() {
            document.querySelectorAll('.review-stars span').forEach(sp => sp.classList.remove('active'));
            this.classList.add('active');
            let prev = this.previousElementSibling;
            while (prev) { prev.classList.add('active'); prev = prev.previousElementSibling; }
        };
    });
}

// Review modal events
document.getElementById('review-close').onclick = function() {
    document.getElementById('review-modal').classList.remove('visible');
};

document.getElementById('review-save').onclick = function() {
    const nombre = document.getElementById('review-lugar-nombre').textContent;
    const estrellas = document.querySelectorAll('.review-stars span.active').length;
    const comentario = document.getElementById('review-text').value.trim();
    
    if (estrellas === 0) { alert('Seleccioná al menos 1 estrella'); return; }
    
    const resenas = JSON.parse(localStorage.getItem('resenas_' + nombre) || '[]');
    resenas.push({ estrellas, comentario, fecha: new Date().toISOString() });
    localStorage.setItem('resenas_' + nombre, JSON.stringify(resenas));
    
    document.getElementById('review-modal').classList.remove('visible');
    
    if (coordenadasActuales) {
        mostrarLugaresCercanos(coordenadasActuales.lat, coordenadasActuales.lon);
    }
};

function compartirUbicacion(nombre, lat, lon) {
    const texto = '📍 ' + nombre + '\n' + 'https://www.google.com/maps?q=' + lat + ',' + lon;
    window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}

// Dark mode toggle
document.getElementById('dark-toggle').onclick = function() {
    document.body.classList.toggle('dark-mode');
    this.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
};

// Cargar dark mode guardado
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    document.getElementById('dark-toggle').textContent = '☀️';
}

// Auto-geolocalización al cargar
setTimeout(() => {
    if (!localStorage.getItem('lastCity')) {
        getWeatherByLocation();
    }
}, 1000);

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroActual = btn.dataset.tipo;
        if (coordenadasActuales) {
            mostrarLugaresCercanos(coordenadasActuales.lat, coordenadasActuales.lon);
            actualizarMapa(coordenadasActuales.lat, coordenadasActuales.lon);
        }
    });
});

function displayForecast(daily) {
    const forecastDays = document.getElementById('forecast-days');
    if (!forecastDays) return;
    
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const hoy = new Date().getDay();
    
    const weatherEmoji = {
        0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',
        61:'🌧️',63:'🌧️',65:'🌧️',71:'🌨️',73:'🌨️',75:'🌨️',
        80:'🌦️',81:'🌦️',82:'🌦️',95:'⛈️',96:'⛈️',99:'⛈️'
    };
    
    forecastDays.innerHTML = daily.time.map(function(time, i) {
        if (i === 0) return '';
        const d = new Date(time + 'T12:00:00');
        const dayName = i === 1 ? 'Mañana' : days[d.getDay()];
        const tempMax = Math.round(daily.temperature_2m_max[i]);
        const tempMin = Math.round(daily.temperature_2m_min[i]);
        const pop = daily.precipitation_probability_max[i];
        const code = daily.weather_code[i];
        const emoji = weatherEmoji[code] || '☀️';
        const canWash = pop < rainThreshold;
        return '<div class="forecast-day">' +
            '<div class="forecast-day-name">' + dayName + '</div>' +
            '<div class="forecast-day-icon">' + emoji + '</div>' +
            '<div class="forecast-day-temp">' + tempMax + '° <span>↓' + tempMin + '°</span></div>' +
            '<div class="forecast-day-rain">💧 ' + (pop || 0) + '%</div>' +
            '<div class="forecast-day-status ' + (canWash ? 'ok' : 'bad') + '">' +
            (canWash ? '✅ Lavar' : '❌ No') + '</div></div>';
    }).join('');
    
    document.getElementById('pronostico').classList.remove('hidden');
}

async function searchWeather() {
    const provincia = document.getElementById('provincia').value.trim();
    const localidad = document.getElementById('localidad').value.trim();
    if (!provincia || !localidad) {
        showError('Completa provincia y ciudad');
        return;
    }
    const query = localidad + ', ' + provincia;
    await getWeather(query);
}
async function getWeatherByLocation() {
    if (!navigator.geolocation) {
        showError('Tu navegador no soporta geolocalizacion');
        return;
    }
    navigator.geolocation.getCurrentPosition(async (position) => {
        await getWeatherByCoords(position.coords.latitude, position.coords.longitude);
    }, (error) => {
        showError('No se pudo obtener tu ubicacion');
    });
}
async function getWeather(query) {
    try {
        hideError();
        showLoading();
        console.log('Buscando:', query);
        // Usar Nominatim (OpenStreetMap) para geocoding
        const geoUrl = 'https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(query + ', Argentina') + '&limit=1&accept-language=es';
        console.log('URL:', geoUrl);
        const geoResponse = await fetch(geoUrl, {
            headers: { 'User-Agent': 'PuedoLavar App/1.0' }
        });
        const geoData = await geoResponse.json();
        console.log('Respuesta geocoding:', geoData);
        if (!geoData || geoData.length === 0) {
            showError('Ubicacion no encontrada');
            return;
        }
        const result = geoData[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        const cityName = result.display_name.split(',')[0];
        await getWeatherByCoords(lat, lon, cityName, 'AR');
    } catch (error) {
        showError('Error al buscar ubicacion');
    }
}
async function getWeatherByCoords(lat, lon, name, country) {
    try {
        const weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,rain,showers,surface_pressure,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,wind_speed_10m_max&hourly=temperature_2m,precipitation_probability,weather_code&timezone=auto&forecast_days=5&lang=es';
        const response = await fetch(weatherUrl);
        const data = await response.json();
        const cityName = name;
        displayWeather(data, cityName, country, lat, lon);
        saveSearch(name);
    } catch (error) {
        showError('Error al obtener datos del clima');
    }
}
function displayWeather(data, cityName, cityCountry, lat, lon) {
    const current = data.current;
    const temp = Math.round(current.temperature_2m);
    const feelsLike = Math.round(current.apparent_temperature);
    const humidity = current.relative_humidity_2m;
    const pressure = Math.round(current.surface_pressure);
    const windSpeed = Math.round(current.wind_speed_10m);
    const weatherCode = current.weather_code;
    const pop = current.precipitation_probability || 0;
    const precipitation = current.precipitation || 0;
    const isRaining = current.rain || current.showers || precipitation > 0 || weatherCode > 50;
    const description = getWeatherDescription(weatherCode);
    const icon = getWeatherIcon(weatherCode);
    
    // Mostrar datos en el HTML
    document.getElementById('ciudad-nombre').textContent = cityName;
    document.getElementById('pais-mostrar').textContent = cityCountry || 'Argentina';
    document.getElementById('temperatura').textContent = temp;
    document.getElementById('humedad').textContent = humidity + '%';
    document.getElementById('descripcion').textContent = description;
    document.getElementById('prob-lluvia').textContent = pop + '%';
    document.getElementById('weather-icon').src = icon;
    
    // Agregar datos extras si no existen
    if (!document.getElementById('extra-details')) {
        const extraDiv = document.createElement('div');
        extraDiv.id = 'extra-details';
        extraDiv.style.cssText = 'display:flex;justify-content:space-around;padding:15px 0;border-top:1px solid #ddd;margin-top:15px;';
        extraDiv.innerHTML = '<div style="text-align:center;"><span style="font-size:0.8rem;color:#666;">Sensación</span><br><span id="feels-like" style="font-weight:600;">' + feelsLike + '°</span></div><div style="text-align:center;"><span style="font-size:0.8rem;color:#666;">Viento</span><br><span id="wind-speed" style="font-weight:600;">' + windSpeed + ' km/h</span></div><div style="text-align:center;"><span style="font-size:0.8rem;color:#666;">Presión</span><br><span id="pressure" style="font-weight:600;">' + pressure + ' hPa</span></div>';
        document.querySelector('.weather-details').appendChild(extraDiv);
    } else {
        document.getElementById('feels-like').textContent = feelsLike + '°';
        document.getElementById('wind-speed').textContent = windSpeed + ' km/h';
        document.getElementById('pressure').textContent = pressure + ' hPa';
    }
    
    // Mejor lógica de recomendación
    const canWash = pop < rainThreshold && !isRaining && windSpeed < 40;
    const recIcon = document.getElementById('rec-icon');
    const recTitulo = document.getElementById('rec-titulo');
    if (canWash) {
        recIcon.textContent = '🚗✨';
        recTitulo.textContent = 'SÍ puedes lavar';
        recTitulo.classList.remove('no-wash');
        recTitulo.classList.add('yes-wash');
    } else {
        recIcon.textContent = '🌧️❌';
        recTitulo.textContent = 'NO conviene';
        recTitulo.classList.remove('yes-wash');
        recTitulo.classList.add('no-wash');
    }
    document.getElementById('rec-auto-valor').textContent = canWash ? '✅ Sí' : '❌ No';
    document.getElementById('rec-ropa-valor').textContent = canWash ? '✅ Sí' : '❌ No';
    document.getElementById('resultado').classList.remove('hidden');
    
    // Mostrar lugares cercanos
    mostrarLugaresCercanos(lat, lon);
    
    // Mostrar pronóstico
    if (data.daily) {
        displayForecast(data.daily);
    }
    
    // Habilitar botón de búsqueda
    hideLoading();
    
    // Guardar datos para compartir
    window.currentWeather = { cityName, temp, humidity, pop, description, canWash, lat, lon, feelsLike, windSpeed, pressure };
    
    // Agregar botones de compartir si no existen
    if (!document.getElementById('share-buttons')) {
        const shareDiv = document.createElement('div');
        shareDiv.id = 'share-buttons';
        shareDiv.className = 'share-section';
        shareDiv.innerHTML = '<p class="share-title">¿Querés compartir esta info con alguien? 📤</p><div style="display:flex;gap:10px;justify-content:center;"><button onclick="shareWhatsApp()" style="padding:12px 24px;background:#25D366;color:white;border:none;border-radius:10px;cursor:pointer;font-weight:600;font-size:1rem;">📱 WhatsApp</button><button onclick="shareEmail()" style="padding:12px 24px;background:#EA4335;color:white;border:none;border-radius:10px;cursor:pointer;font-weight:600;font-size:1rem;">📧 Email</button></div>';
        document.getElementById('recomendacion').appendChild(shareDiv);
        
        // Agregar sección de suscripción
        const subDiv = document.createElement('div');
        subDiv.className = 'subscribe-section';
        subDiv.innerHTML = '<p class="subscribe-title">🔔 ¿Querés que te avisemos cuando puedas lavar?</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:15px;"><input type="email" id="sub-email" placeholder="Tu email" style="padding:12px;border:2px solid #ddd;border-radius:10px;flex:1;min-width:120px;font-size:1rem;"><input type="tel" id="sub-whatsapp" placeholder="Tu WhatsApp" style="padding:12px;border:2px solid #ddd;border-radius:10px;flex:1;min-width:120px;font-size:1rem;"><button onclick="suscribirse()" style="padding:12px 20px;background:#0096c7;color:white;border:none;border-radius:10px;cursor:pointer;font-weight:600;font-size:1rem;">Suscribirse</button></div><p id="sub-mensaje" style="text-align:center;margin-top:12px;font-size:0.9rem;"></p>';
        document.getElementById('recomendacion').appendChild(subDiv);
    }
}

function suscribirse() {
    const email = document.getElementById('sub-email').value.trim();
    const whatsapp = document.getElementById('sub-whatsapp').value.trim();
    const w = window.currentWeather;
    
    if (!email && !whatsapp) {
        document.getElementById('sub-mensaje').textContent = 'Ingresa email o WhatsApp';
        document.getElementById('sub-mensaje').style.color = 'red';
        return;
    }
    
    // Guardar suscripción en localStorage
    const suscripcion = {
        email: email,
        whatsapp: whatsapp,
        ciudad: w.cityName,
        lat: w.lat,
        lon: w.lon,
        fecha: new Date().toISOString()
    };
    
    let suscripciones = JSON.parse(localStorage.getItem('suscripciones') || '[]');
    suscripciones.push(suscripcion);
    localStorage.setItem('suscripciones', JSON.stringify(suscripciones));
    
    document.getElementById('sub-mensaje').textContent = '¡Suscrito! Te avisaremos cuando puedas lavar.';
    document.getElementById('sub-mensaje').style.color = 'green';
    
    // Simular envío de notificación
    if (w.canWash) {
        const mensaje = `¡${w.cityName}! Actualmente podés lavar el auto y la ropa. Temperatura: ${w.temp}°C, Lluvia: ${w.pop}%`;
        if (email) {
            window.open('mailto:' + email + '?subject=Puedes lavar en ' + w.cityName + '&body=' + encodeURIComponent(mensaje), '_blank');
        }
    }
}

function shareWhatsApp() {
    const w = window.currentWeather;
    if (!w) return;
    const text = `*Puedo lavar?* - ${w.cityName}
Temperatura: ${w.temp}°C
Clima: ${w.description}
Lluvia: ${w.pop}%
Humedad: ${w.humidity}%
${w.canWash ? '✅ SI puedes lavar' : '❌ NO conviene'}
Auto: ${w.canWash ? 'Si' : 'No'}
Ropa: ${w.canWash ? 'Si' : 'No'}`;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
}

function shareEmail() {
    const w = window.currentWeather;
    if (!w) return;
    const subject = 'Clima en ' + w.cityName + ' - Puedo lavar?';
    const body = `Clima actual en ${w.cityName}:
- Temperatura: ${w.temp}°C
- Condición: ${w.description}
- Probabilidad de lluvia: ${w.pop}%
- Humedad: ${w.humedad}%

${w.canWash ? '✅ SI puedes lavar el auto y la ropa' : '❌ NO conviene lavar'}

Generado por Puedo lavar?`;
    window.open('mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body), '_blank');
}
function getWeatherDescription(code) {
    const d = {0:'Cielo despejado',1:'Mayormente despejado',2:'Parcialmente nublado',3:'Nublado',45:'Niebla',48:'Niebla',51:'Llovizna',53:'Llovizna',55:'Llovizna',61:'Lluvia',63:'Lluvia',65:'Lluvia',71:'Nieve',73:'Nieve',75:'Nieve',80:'Chubascos',81:'Chubascos',82:'Chubascos',95:'Tormenta',96:'Tormenta',99:'Tormenta'};
    return d[code] || 'Desconocido';
}
function getWeatherIcon(code) {
    const i = {0:'01d',1:'01d',2:'02d',3:'03d',45:'50d',48:'50d',51:'09d',53:'09d',55:'09d',61:'10d',63:'10d',65:'10d',71:'13d',73:'13d',75:'13d',80:'09d',81:'09d',82:'09d',95:'11d',96:'11d',99:'11d'};
    return 'https://openweathermap.org/img/wn/' + (i[code] || '01d') + '@2x.png';
}
function showError(m) { document.getElementById('error-mensaje').textContent = m; document.getElementById('error').classList.remove('hidden'); document.getElementById('resultado').classList.add('hidden'); }
function hideError() { document.getElementById('error').classList.add('hidden'); }
function showLoading() { document.getElementById('buscar-btn').textContent = 'Cargando...'; document.getElementById('buscar-btn').disabled = true; }
function hideLoading() { document.getElementById('buscar-btn').textContent = 'Consultar clima'; document.getElementById('buscar-btn').disabled = false; }
function saveSearch(c) { localStorage.setItem('lastCity', c); }
function loadLastSearch() { const c = localStorage.getItem('lastCity'); if (c) document.getElementById('localidad').value = c; }
document.getElementById('buscar-btn').addEventListener('click', searchWeather);
document.getElementById('mi-ubicacion-btn').addEventListener('click', getWeatherByLocation);
document.getElementById('localidad').addEventListener('keypress', (e) => { if (e.key === 'Enter') searchWeather(); });
loadLastSearch();