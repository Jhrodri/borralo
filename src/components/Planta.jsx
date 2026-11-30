// UNA PLANTA EN SVG
// Su aspecto depende del estado del cultivo (prop "estado"):
//   - confort: verde y erguida
//   - estrés: hojas caídas y amarillentas
//   - húmedo: verde azulado con manchas (riesgo de hongos)
// El balanceo suave es una animación CSS (clase "balanceo" en App.css).

export default function Planta({ x, y, estado, indice }) {
  const estres = estado.clave === 'estres'
  const humedo = estado.clave === 'humedo'

  const colorHoja = estres ? '#b5a642' : humedo ? '#3f8f7a' : '#3fa34d'
  const caida = estres ? 35 : 0 // grados que "caen" las hojas
  const altura = 62 + (indice % 3) * 6

  // Pares de hojas a distintas alturas del tallo
  const niveles = [0.35, 0.6, 0.85]

  return (
    <g className="balanceo" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${indice * 0.3}s` }}>
      {/* Tallo */}
      <line x1={x} y1={y} x2={x} y2={y - altura} stroke="#2f6b35" strokeWidth="3" />

      {niveles.map((n, i) => {
        const hy = y - altura * n
        return (
          <g key={i}>
            <ellipse
              cx={x - 11}
              cy={hy}
              rx="11"
              ry="5"
              fill={colorHoja}
              transform={`rotate(${-25 + caida} ${x} ${hy})`}
              style={{ transition: 'all 0.8s' }}
            />
            <ellipse
              cx={x + 11}
              cy={hy}
              rx="11"
              ry="5"
              fill={colorHoja}
              transform={`rotate(${25 - caida} ${x} ${hy})`}
              style={{ transition: 'all 0.8s' }}
            />
          </g>
        )
      })}

      {/* Frutos (tomates) */}
      <circle cx={x - 6} cy={y - altura * 0.48} r="4.5" fill={estres ? '#c9772f' : '#e0402f'} />
      <circle cx={x + 5} cy={y - altura * 0.72} r="4" fill={estres ? '#c9772f' : '#e0402f'} />

      {/* Manchas de hongo si hay exceso de humedad */}
      {humedo && (
        <g fill="#e8e8e8" opacity="0.8">
          <circle cx={x - 13} cy={y - altura * 0.6} r="1.8" />
          <circle cx={x + 12} cy={y - altura * 0.35} r="1.6" />
        </g>
      )}
    </g>
  )
}
