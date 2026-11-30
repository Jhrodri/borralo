// PANEL DE CONTROLES
// Recibe el estado y las funciones "set" desde App.jsx. Así el estado vive
// en un único sitio (App) y todos los componentes ven siempre lo mismo.

export default function Controles({
  hora,
  setHora,
  reproduciendo,
  setReproduciendo,
  velocidad,
  setVelocidad,
  ventilacion,
  setVentilacion,
  blanqueo,
  setBlanqueo,
}) {
  return (
    <section className="controles">
      {/* Reproducción */}
      <div className="control control-tiempo">
        <button className="boton" onClick={() => setReproduciendo(!reproduciendo)}>
          {reproduciendo ? '⏸ Pausa' : '▶ Reproducir'}
        </button>
        <div className="velocidades">
          {[1, 3, 8].map((v) => (
            <button
              key={v}
              className={`chip ${velocidad === v ? 'activo' : ''}`}
              onClick={() => setVelocidad(v)}
            >
              ×{v}
            </button>
          ))}
        </div>
      </div>

      {/* Hora del día */}
      <label className="control">
        <span>
          Hora del día <strong>{Math.floor(hora)} h</strong>
        </span>
        <input
          type="range"
          min="0"
          max="23.99"
          step="0.05"
          value={hora}
          onChange={(e) => {
            setReproduciendo(false) // al mover a mano, pausamos
            setHora(Number(e.target.value))
          }}
        />
      </label>

      {/* Ventilación */}
      <label className="control">
        <span>
          Apertura de ventanas <strong>{Math.round(ventilacion * 100)} %</strong>
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={ventilacion}
          onChange={(e) => setVentilacion(Number(e.target.value))}
        />
      </label>

      {/* Blanqueo: interruptor */}
      <div className="control">
        <span>Blanqueo de cubierta</span>
        <button
          className={`interruptor ${blanqueo ? 'on' : ''}`}
          onClick={() => setBlanqueo(!blanqueo)}
          aria-pressed={blanqueo}
        >
          <span className="interruptor-bola" />
          <span className="interruptor-texto">{blanqueo ? 'Encalado' : 'Sin blanquear'}</span>
        </button>
      </div>
    </section>
  )
}
