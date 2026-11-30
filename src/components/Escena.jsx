// ESCENA ANIMADA EN SVG
// Todo el dibujo depende de las props: si cambia la hora, cambian el cielo,
// el sol y las sombras; si cambia la ventilación, giran las ventanas.
// React se encarga de actualizar solo lo que cambia.

import Planta from './Planta.jsx'

// Mezcla lineal entre dos colores hex
function mezclar(c1, c2, t) {
  const a = c1.match(/\w\w/g).map((x) => parseInt(x, 16))
  const b = c2.match(/\w\w/g).map((x) => parseInt(x, 16))
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

// Color del cielo según la hora
function colorCielo(hora) {
  const noche = '#0b1d3a'
  const alba = '#f08a5d'
  const dia = '#7ec8f0'
  if (hora < 5 || hora > 20) return noche
  if (hora < 7) return mezclar(noche, alba, (hora - 5) / 2)
  if (hora < 9) return mezclar(alba, dia, (hora - 7) / 2)
  if (hora < 17) return dia
  if (hora < 19) return mezclar(dia, alba, (hora - 17) / 2)
  return mezclar(alba, noche, (hora - 19) / 1)
}

// Estrellas en posiciones fijas (se generan una vez al cargar el archivo)
const ESTRELLAS = Array.from({ length: 40 }, (_, i) => ({
  x: (i * 97) % 800,
  y: (i * 53) % 170,
  r: (i % 3) * 0.5 + 0.6,
}))

// Tres naves del invernadero (multitúnel)
const NAVES = [0, 1, 2]
const ANCHO_NAVE = 180
const X0 = 130 // borde izquierdo del invernadero
const Y_SUELO = 340
const Y_CANALON = 250
const Y_CUMBRERA = 200

export default function Escena({ hora, ventilacion, blanqueo, tInt, estado }) {
  const esDeDia = hora > 6 && hora < 18
  const opacidadNoche = esDeDia ? 0 : hora < 6 ? Math.min(1, (6 - hora) / 1.5) : Math.min(1, (hora - 18) / 1.5)

  // Posición del sol en un arco de 6 a 18 h
  const fraccion = (hora - 6) / 12
  const solX = 60 + 680 * fraccion
  const solY = 230 - 190 * Math.sin(Math.PI * fraccion)

  // Luna en un arco de 18 a 6 h
  const horaNoche = hora >= 18 ? hora - 18 : hora + 6
  const fLuna = horaNoche / 12
  const lunaX = 60 + 680 * fLuna
  const lunaY = 230 - 170 * Math.sin(Math.PI * fLuna)

  // Calor interior: tinte rojizo por encima de 25 °C
  const calor = Math.max(0, Math.min(1, (tInt - 25) / 15))

  // Ángulo de apertura de las ventanas cenitales
  const angulo = ventilacion * 40

  // Duración de la animación del aire: más ventilación = más rápido
  const duracionAire = 3.5 - 2.5 * ventilacion

  return (
    <div className="escena">
      <svg viewBox="0 0 800 400" role="img" aria-label="Invernadero animado">
        <defs>
          <radialGradient id="halo">
            <stop offset="0%" stopColor="#fff6c2" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fff6c2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b98b5a" />
            <stop offset="100%" stopColor="#8a6440" />
          </linearGradient>
        </defs>

        {/* Cielo: el color se recalcula con cada cambio de hora */}
        <rect width="800" height="400" fill={colorCielo(hora)} style={{ transition: 'fill 0.3s' }} />

        {/* Estrellas: solo visibles de noche */}
        <g opacity={opacidadNoche}>
          {ESTRELLAS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white" className="estrella" style={{ animationDelay: `${i * 0.13}s` }} />
          ))}
        </g>

        {/* Sol o luna (renderizado condicional con &&) */}
        {esDeDia && (
          <g>
            <circle cx={solX} cy={solY} r="60" fill="url(#halo)" />
            <circle cx={solX} cy={solY} r="22" fill="#ffd34d" />
          </g>
        )}
        {!esDeDia && (
          <g opacity={opacidadNoche}>
            <circle cx={lunaX} cy={lunaY} r="16" fill="#f1f1e6" />
            <circle cx={lunaX + 7} cy={lunaY - 4} r="14" fill={colorCielo(hora)} />
          </g>
        )}

        {/* Montañas al fondo */}
        <path d="M0 290 L120 220 L230 270 L360 205 L500 265 L640 215 L800 275 L800 400 L0 400 Z" fill="#5d7a5a" opacity="0.55" />

        {/* Suelo */}
        <rect y={Y_SUELO} width="800" height="60" fill="url(#suelo)" />

        {/* ---------- INVERNADERO ---------- */}
        {/* Interior: fondo + tinte de calor */}
        <rect x={X0} y={Y_CANALON} width={ANCHO_NAVE * 3} height={Y_SUELO - Y_CANALON} fill="#dff0e0" opacity="0.35" />
        <rect x={X0} y={Y_CANALON} width={ANCHO_NAVE * 3} height={Y_SUELO - Y_CANALON} fill="#ff5a36" opacity={calor * 0.35} />

        {/* Plantas: una lista generada con map */}
        {Array.from({ length: 9 }, (_, i) => (
          <Planta key={i} x={X0 + 30 + i * 60} y={Y_SUELO} estado={estado} hora={hora} indice={i} />
        ))}

        {/* Naves: cubierta, ventana y flujo de aire */}
        {NAVES.map((n) => {
          const xi = X0 + n * ANCHO_NAVE
          const xc = xi + ANCHO_NAVE / 2 // cumbrera
          const xf = xi + ANCHO_NAVE
          return (
            <g key={n}>
              {/* Cubierta de plástico (más blanca si está blanqueada) */}
              <polygon
                points={`${xi},${Y_CANALON} ${xc},${Y_CUMBRERA} ${xf},${Y_CANALON}`}
                fill={blanqueo ? '#ffffff' : '#e8f6ff'}
                opacity={blanqueo ? 0.85 : 0.35}
                stroke="#4a5a66"
                strokeWidth="2"
                style={{ transition: 'opacity 0.6s, fill 0.6s' }}
              />
              {/* Ventana cenital: gira alrededor de la cumbrera */}
              <g transform={`rotate(${-angulo} ${xc} ${Y_CUMBRERA})`} style={{ transition: 'transform 0.4s' }}>
                <line x1={xc} y1={Y_CUMBRERA} x2={xc + 55} y2={Y_CUMBRERA + 31} stroke="#2e3b45" strokeWidth="5" strokeLinecap="round" />
              </g>
              {/* Flujo de aire: solo si hay ventilación */}
              {ventilacion > 0.02 &&
                [0, 1, 2].map((k) => (
                  <path
                    key={k}
                    d={`M${xc + 20 + k * 10} ${Y_CUMBRERA + 5} q 10 -25 0 -50 q -10 -25 0 -50`}
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="aire"
                    style={{
                      animationDuration: `${duracionAire}s`,
                      animationDelay: `${k * (duracionAire / 3)}s`,
                      opacity: 0.4 + 0.6 * ventilacion,
                    }}
                  />
                ))}
            </g>
          )
        })}

        {/* Pilares y paredes */}
        {[0, 1, 2, 3].map((n) => (
          <line key={n} x1={X0 + n * ANCHO_NAVE} y1={Y_CANALON} x2={X0 + n * ANCHO_NAVE} y2={Y_SUELO} stroke="#4a5a66" strokeWidth="3" />
        ))}
        <rect x={X0} y={Y_CANALON} width={ANCHO_NAVE * 3} height={Y_SUELO - Y_CANALON} fill="none" stroke="#4a5a66" strokeWidth="2" />

        {/* Termómetro sobre la escena */}
        <g transform="translate(20 20)">
          <rect width="128" height="44" rx="10" fill="rgba(0,0,0,0.45)" />
          <text x="14" y="29" fill="white" fontSize="20" fontWeight="700">
            🌡 {tInt.toFixed(1)} °C
          </text>
        </g>

        {/* Etiqueta de estado del cultivo */}
        <g transform="translate(652 20)">
          <rect width="128" height="44" rx="10" fill={estado.color} opacity="0.9" />
          <text x="64" y="28" fill="white" fontSize="14" fontWeight="700" textAnchor="middle">
            {estado.texto}
          </text>
        </g>
      </svg>
    </div>
  )
}
