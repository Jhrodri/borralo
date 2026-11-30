// TARJETA DE INDICADOR con barra de nivel
// Un mismo componente sirve para 5 variables distintas: solo cambian las props.

export default function Indicador({ titulo, valor, unidad, min, max, decimales, color, nota }) {
  // Porcentaje de llenado de la barra, limitado entre 0 y 100
  const porcentaje = Math.max(0, Math.min(100, ((valor - min) / (max - min)) * 100))

  return (
    <article className="indicador">
      <span className="indicador-titulo">{titulo}</span>
      <span className="indicador-valor">
        {valor.toFixed(decimales)} <small>{unidad}</small>
      </span>
      <div className="barra">
        <div className="barra-relleno" style={{ width: `${porcentaje}%`, background: color }} />
      </div>
      {/* Solo se muestra si nos pasan la prop "nota" */}
      {nota && (
        <span className="indicador-nota" style={{ color }}>
          {nota}
        </span>
      )}
    </article>
  )
}
