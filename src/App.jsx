// COMPONENTE PRINCIPAL
// Novedades respecto a la primera web:
//   - useEffect: ejecutar código "por fuera" del dibujado (aquí, un reloj
//     que avanza la hora sola cuando pulsas ▶).
//   - useMemo: guardar un cálculo costoso y repetirlo solo cuando cambian
//     sus datos (la curva de todo el día para la gráfica).
//   - SVG dentro de React: los dibujos también son componentes.

import { useState, useEffect, useMemo } from 'react'
import { simular, estadoCultivo } from './modelo.js'
import Escena from './components/Escena.jsx'
import Controles from './components/Controles.jsx'
import Indicador from './components/Indicador.jsx'
import Grafica from './components/Grafica.jsx'

export default function App() {
  // ---------- ESTADO ----------
  const [hora, setHora] = useState(8)
  const [reproduciendo, setReproduciendo] = useState(true)
  const [velocidad, setVelocidad] = useState(1)
  const [ventilacion, setVentilacion] = useState(0.3) // 0…1
  const [blanqueo, setBlanqueo] = useState(false)

  // ---------- EFECTO: el reloj ----------
  // Cuando reproduciendo es true, cada 50 ms avanzamos la hora.
  // La función que devolvemos (clearInterval) es la "limpieza": React la
  // ejecuta al pausar o al cambiar la velocidad, para no dejar relojes sueltos.
  useEffect(() => {
    if (!reproduciendo) return
    const id = setInterval(() => {
      // Forma "funcional" de actualizar: recibe el valor anterior
      setHora((h) => (h + 0.02 * velocidad) % 24)
    }, 50)
    return () => clearInterval(id)
  }, [reproduciendo, velocidad])

  // ---------- CÁLCULOS ----------
  // Clima en el instante actual (se recalcula en cada dibujado: es barato)
  const clima = simular(hora, ventilacion, blanqueo)
  const estado = estadoCultivo(clima.dpv)

  // Curva de las 24 h: solo cambia si cambian ventilación o blanqueo,
  // no cada vez que avanza la hora. Para eso sirve useMemo.
  const curvaDia = useMemo(() => {
    const puntos = []
    for (let h = 0; h <= 24; h += 0.25) {
      puntos.push({ hora: h, ...simular(h, ventilacion, blanqueo) })
    }
    return puntos
  }, [ventilacion, blanqueo])

  const reloj = `${String(Math.floor(hora)).padStart(2, '0')}:${String(
    Math.floor((hora % 1) * 60)
  ).padStart(2, '0')}`

  return (
    <div className="app">
      <header className="cabecera">
        <div>
          <h1>Invernadero virtual</h1>
          <p>Ajusta la ventilación y el blanqueo y observa cómo responde el cultivo a lo largo del día.</p>
        </div>
        <div className="reloj">{reloj}</div>
      </header>

      <Escena
        hora={hora}
        ventilacion={ventilacion}
        blanqueo={blanqueo}
        tInt={clima.tInt}
        estado={estado}
      />

      <section className="indicadores">
        <Indicador titulo="Temperatura interior" valor={clima.tInt} unidad="°C" min={0} max={45} decimales={1} color="#e05252" />
        <Indicador titulo="Temperatura exterior" valor={clima.tExt} unidad="°C" min={0} max={45} decimales={1} color="#9aa5b1" />
        <Indicador titulo="Humedad relativa" valor={clima.hrInt} unidad="%" min={0} max={100} decimales={0} color="#4f8fd6" />
        <Indicador titulo="Radiación interior" valor={clima.rInt} unidad="W/m²" min={0} max={700} decimales={0} color="#f2b632" />
        <Indicador
          titulo="DPV"
          valor={clima.dpv}
          unidad="kPa"
          min={0}
          max={4}
          decimales={2}
          color={estado.color}
          nota={estado.texto}
        />
      </section>

      <Controles
        hora={hora}
        setHora={setHora}
        reproduciendo={reproduciendo}
        setReproduciendo={setReproduciendo}
        velocidad={velocidad}
        setVelocidad={setVelocidad}
        ventilacion={ventilacion}
        setVentilacion={setVentilacion}
        blanqueo={blanqueo}
        setBlanqueo={setBlanqueo}
      />

      <Grafica curva={curvaDia} hora={hora} />

      <footer>Modelo didáctico simplificado · Hecho con React + Vite</footer>
    </div>
  )
}
