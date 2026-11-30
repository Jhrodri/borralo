// GRÁFICA DE 24 H HECHA A MANO EN SVG (sin librerías)
// Convierte datos (hora, temperatura) en coordenadas de píxel y dibuja
// líneas con <polyline>. Un marcador vertical sigue a la hora actual.

const ANCHO = 800
const ALTO = 230
const M = { izq: 44, der: 16, arr: 16, aba: 30 } // márgenes
const T_MIN = 0
const T_MAX = 45

// Escalas: de unidades del mundo real a píxeles
const escalaX = (h) => M.izq + (h / 24) * (ANCHO - M.izq - M.der)
const escalaY = (t) => ALTO - M.aba - ((t - T_MIN) / (T_MAX - T_MIN)) * (ALTO - M.arr - M.aba)

// Convierte una lista de datos en el texto "x1,y1 x2,y2 ..." que pide <polyline>
const aPuntos = (curva, campo) => curva.map((p) => `${escalaX(p.hora)},${escalaY(p[campo])}`).join(' ')

export default function Grafica({ curva, hora }) {
  // Valor interior en la hora actual (el punto más cercano de la curva)
  const actual = curva[Math.round(hora * 4)]

  // Área sombreada bajo la temperatura interior
  const area = `${escalaX(0)},${escalaY(T_MIN)} ${aPuntos(curva, 'tInt')} ${escalaX(24)},${escalaY(T_MIN)}`

  return (
    <section className="grafica">
      <div className="grafica-cabecera">
        <h2>Evolución diaria de la temperatura</h2>
        <div className="leyenda">
          <span><i style={{ background: '#e05252' }} /> Interior</span>
          <span><i style={{ background: '#9aa5b1' }} /> Exterior</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`}>
        {/* Rejilla horizontal y etiquetas del eje Y */}
        {[0, 10, 20, 30, 40].map((t) => (
          <g key={t}>
            <line x1={M.izq} x2={ANCHO - M.der} y1={escalaY(t)} y2={escalaY(t)} className="rejilla" />
            <text x={M.izq - 8} y={escalaY(t) + 4} textAnchor="end" className="eje">
              {t}°
            </text>
          </g>
        ))}

        {/* Etiquetas del eje X cada 3 h */}
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
          <text key={h} x={escalaX(h)} y={ALTO - 8} textAnchor="middle" className="eje">
            {h}h
          </text>
        ))}

        {/* Curvas */}
        <polygon points={area} fill="#e05252" opacity="0.12" />
        <polyline points={aPuntos(curva, 'tExt')} fill="none" stroke="#9aa5b1" strokeWidth="2" strokeDasharray="6 5" />
        <polyline points={aPuntos(curva, 'tInt')} fill="none" stroke="#e05252" strokeWidth="3" strokeLinejoin="round" />

        {/* Marcador de la hora actual */}
        <line x1={escalaX(hora)} x2={escalaX(hora)} y1={M.arr} y2={ALTO - M.aba} stroke="#2e3b45" strokeWidth="1.5" strokeDasharray="3 3" />
        {actual && <circle cx={escalaX(hora)} cy={escalaY(actual.tInt)} r="6" fill="#e05252" stroke="white" strokeWidth="2" />}
      </svg>
    </section>
  )
}
