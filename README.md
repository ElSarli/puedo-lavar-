# Puedo lavar? 

Webapp para determinar si conviene lavar el auto o la ropa segun el clima actual.

## Descripcion

Aplicacion web simple que consulta el clima de tu ubicacion (o una ubicacion especifica) y te indica si es buen momento para lavar el auto o la ropa.

## Estructura

```
/clima
  ├── index.html      # Estructura principal
  ├── styles.css      # Estilos con efectos modernos
  ├── app.js          # Logica y consumo de API
  └── README.md       # Este archivo
```

## Caracteristicas

### Pagina principal
- Titulo Puedo lavar centrado
- Detencion automatica de ubicacion del navegador
- Muestra clima actual (temperatura, condicion, icono)
- Indicador visual claro: SI puedes lavar (verde) o NO conviene (rojo)

### Seccion de busqueda
- Campos: Pais, Provincia, Localidad
- Busqueda via OpenWeatherMap Geocoding
- Persistencia en localStorage

### Datos mostrados
- Temperatura actual
- Probabilidad de lluvia
- Humedad
- Descripcion del clima
- Recomendaciones: auto, ropa

### Logica de recomendaciones

| Condicion | Resultado |
|-----------|-----------|
| Prob. lluvia < 60% Y sin lluvia actual | SI puedes lavar |
| Prob. lluvia >= 60% O lloviendo actualmente | NO conviene |

## APIs utilizadas

OpenWeatherMap: Geocoding + Weather API
Se requiere API key gratuita (1M llamadas/mes):
1. Registrate en https://openweathermap.org/api
2. Obtén tu API key
3. Configura en app.js

## Tech Stack
- HTML5, CSS3 (efectos modernos), Vanilla JS
- Sin dependencias externas

## Configuracion
1. Clona el repositorio
2. Obtén una API key de OpenWeatherMap
3. Reemplaza TU_API_KEY_AQUI en app.js
4. Abre index.html en tu navegador