// MODELO DIDÁCTICO DEL INVERNADERO
// JavaScript puro: aquí no hay nada de React. Separar los cálculos de la
// interfaz es una buena costumbre (igual que separarías core.py de la app).
// Es un modelo muy simplificado, pensado para que la animación "tenga sentido",
// no para predecir nada.

// Presión de vapor de saturación (Tetens), kPa
export function presionSaturacion(t) {
  return 0.6108 * Math.exp((17.27 * t) / (t + 237.3))
}

// Radiación global exterior (W/m²): campana entre las 7 y las 19 h
export function radiacionExterior(hora) {
  if (hora < 7 || hora > 19) return 0
  return 900 * Math.sin((Math.PI * (hora - 7)) / 12)
}

// Temperatura exterior (°C): mínima ~8 °C a las 3 h, máxima ~24 °C a las 15 h
export function temperaturaExterior(hora) {
  return 16 + 8 * Math.sin((Math.PI * (hora - 9)) / 12)
}

// Clima interior según la hora y las decisiones de manejo
//   ventilacion: 0 (cerrado) … 1 (totalmente abierto)
//   blanqueo: true/false (encalado de la cubierta)
export function simular(hora, ventilacion, blanqueo) {
  const tExt = temperaturaExterior(hora)
  const rExt = radiacionExterior(hora)

  const transmision = blanqueo ? 0.45 : 0.75
  const rInt = rExt * transmision

  // Ganancia solar que la ventilación "disipa"
  const tInt = tExt + (rInt * 0.022 + 1) / (1 + 2.5 * ventilacion)

  // Humedad: el aire exterior se seca al calentarse; la transpiración añade vapor
  const hrExt = Math.min(95, 85 - 2.2 * (tExt - 8))
  const eaExt = (hrExt / 100) * presionSaturacion(tExt)
  const eaInt = eaExt + (0.0025 * rInt + 0.15) / (1 + 1.5 * ventilacion)

  const esInt = presionSaturacion(tInt)
  const hrInt = Math.min(100, (100 * eaInt) / esInt)
  const dpv = Math.max(0, esInt - eaInt)

  return { tExt, tInt, rExt, rInt, hrInt, dpv }
}

// Clasificación del estado del cultivo según el DPV (kPa)
export function estadoCultivo(dpv) {
  if (dpv < 0.3) return { clave: 'humedo', texto: 'Riesgo de hongos', color: '#4f8fd6' }
  if (dpv <= 1.5) return { clave: 'ok', texto: 'Confort', color: '#4caf50' }
  return { clave: 'estres', texto: 'Estrés hídrico', color: '#e0782f' }
}
