import { useEffect, useState } from 'react'
import { api } from './api'
import UsersAdmin from './UsersAdmin'
import RealReports from './RealReports'
import LiveLearning from './LiveLearning'
import Community from './Community'

const statuses = ['pendiente', 'validado', 'rechazado']
const labelKeys = ['pago_anticipado', 'acceso_invasivo', 'amenaza_presion', 'condiciones_opacas']

export function PanelIcon({ name }) {
  const paths = {
    home: 'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9', reports: 'M5 20V12m7 8V4m7 16V8',
    learning: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5', patterns: 'M12 8V3M5 19l7-11 7 11M9 3h6M2 19h6m8 0h6',
    dataset: 'M4 6c0-4 16-4 16 0s-16 4-16 0Zm0 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
    users: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 10v-3a6 6 0 0 1 12 0v3m2-16a4 4 0 0 1 0 8m2 2a5 5 0 0 1 4 5',
    community: 'M4 5h16v12H8l-4 4V5Zm4 4h8m-8 4h5',
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.home} /></svg>
}

function Dashboard() {
  const [reports, setReports] = useState([])
  const [patterns, setPatterns] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([api.reviewReports(), api.patterns()])
      .then(([items, groups]) => { setReports(items); setPatterns(groups) })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])
  return <section className="module-body">
    <div className="module-card"><h2>Actividad registrada</h2>
      {loading && <p>Cargando información de la base de datos.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && <><div className="module-stats">
        {statuses.map((status, index) => <article className={'stat-tone-' + index} key={status}><div><span>{status[0].toUpperCase() + status.slice(1)}</span><strong>{reports.filter(report => report.status === status).length}</strong></div></article>)}
        <article className="stat-tone-2"><div><span>Patrones candidatos</span><strong>{patterns.length}</strong></div></article>
      </div><p>Los valores se consultan de los reportes guardados y requieren revisión humana.</p>
      {reports.length === 0 ? <p className="module-empty">Todavía no hay reportes ciudadanos registrados.</p> : <div className="module-table"><table><thead><tr><th>Reporte</th><th>Estado</th><th>Fecha de recepción</th></tr></thead><tbody>{reports.slice(0, 8).map(report => <tr key={report.id}><td>{report.id.slice(0, 8)}</td><td>{report.status}</td><td>{new Date(report.received_at).toLocaleString('es-PE')}</td></tr>)}</tbody></table></div>}</>}
    </div>
  </section>
}

function DatasetAdmin() {
  const [manifest, setManifest] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function create() {
    setBusy(true); setError(''); setManifest(null)
    try { setManifest(await api.createDataset()) } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <section className="module-body"><article className="module-card"><h2>Exportar conjunto revisado</h2>
    <p>La API genera una versión con reportes validados, sin duplicados y con partición reproducible de entrenamiento y evaluación. Crear una versión no reentrena ni publica un modelo.</p>
    <button className="primary" onClick={create} disabled={busy}>{busy ? 'Generando archivo…' : 'Crear versión desde reportes validados'}</button>
    {error && <p className="error" role="alert">{error}</p>}
    {manifest && <div role="status"><h3>Versión creada: {manifest.version}</h3><p>Reportes elegibles: {manifest.eligible_reports}; entrenamiento: {manifest.training_reports}; evaluación: {manifest.evaluation_reports}.</p><p>Manifiesto: <code>{manifest.manifest}</code></p></div>}
  </article></section>
}

export function Learning({ rows, patterns = [], onReview }) {
  const [selected, setSelected] = useState('')
  const [tab, setTab] = useState('pendiente')
  const [note, setNote] = useState('')
  const [checked, setChecked] = useState([false, false, false, false])
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  const categories = ['Pago por adelantado', 'Acceso invasivo', 'Amenaza o presión', 'Condiciones ocultas']
  const shown = rows.filter(row => (tab === 'revisados' ? row.state !== 'Pendiente' : row.state === 'Pendiente'))
  const current = shown.find(row => row.id === selected) || shown[0]
  useEffect(() => {
    if (!current) return
    setSelected(current.id)
    setNote('')
    setChecked(labelKeys.map(key => Boolean(current.labels?.[key])))
  }, [current?.id])
  async function decide(state) {
    if (!current || !onReview || busy) return
    setBusy(true); setFeedback('')
    try { await onReview(current, state, checked, note); setFeedback('Revisión guardada.') }
    catch (err) { setFeedback(err.message) }
    finally { setBusy(false) }
  }
  return <><div className="module-stats">{[['Reportes', rows.length], ['Pendientes', rows.filter(row => row.state === 'Pendiente').length], ['Patrones candidatos', patterns.length]].map(([title, value], index) => <article className={'stat-tone-' + index} key={title}><div><span>{title}</span><strong>{value}</strong></div></article>)}</div><div className="learning-columns">
    <section className="module-card queue-card"><h2>Cola de revisión</h2><p>Reportes anonimizados recibidos y guardados con consentimiento.</p><div className="queue-tabs">{['pendiente', 'revisados'].map(value => <button key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{value === 'pendiente' ? 'Pendientes' : 'Revisados'}</button>)}</div>{shown.map(row => <button className={'queue-message ' + (current?.id === row.id ? 'active' : '')} key={row.id} onClick={() => { setSelected(row.id); setNote(''); setChecked(labelKeys.map(key => Boolean(row.labels?.[key]))) }}><div><b>Reporte #{row.id.slice(0, 8)}</b><p>{row.text.slice(0, 90)}</p></div><span className="status-pill">{row.state}</span></button>)}{!shown.length && <p className="module-empty">No hay reportes en esta bandeja.</p>}</section>
    <section className="module-card message-review"><h2>Revisión humana</h2>{current ? <><div className="message-quote"><b>Contenido anonimizado</b><blockquote>{current.text}</blockquote></div><h3>Señales revisadas</h3><div className="category-grid">{categories.map((label, index) => <label key={label}><input type="checkbox" checked={checked[index]} onChange={event => setChecked(checked.map((value, i) => i === index ? event.target.checked : value))} />{label}</label>)}</div><label className="review-note">Observación<textarea maxLength={300} value={note} onChange={event => setNote(event.target.value)} /></label><div className="review-controls"><button className="primary" disabled={busy} onClick={() => decide('Validado')}>Validar etiquetas</button><button className="secondary" disabled={busy} onClick={() => decide('Rechazado')}>Rechazar</button></div></> : <p>Selecciona un reporte de la cola.</p>}{feedback && <p role="status" className="module-feedback">{feedback}</p>}</section>
    <section className="module-card pattern-column"><h2>Patrones candidatos</h2><p>Son agrupaciones de aportes reportados; requieren validación humana.</p>{patterns.length ? patterns.map(pattern => <article className="candidate-card" key={pattern.id}><h3>{pattern.id}</h3><p>Aportes: {pattern.count}</p><p>Similitud calculada: {Math.round(pattern.similarity * 100)} %</p><p>Términos: {pattern.common_terms.join(', ')}</p></article>) : <p className="module-empty">Todavía no hay agrupaciones de reportes.</p>}</section>
  </div></>
}

export default function PanelModules({ section }) {
  if (section === 'home') return <Dashboard />
  if (section === 'community') return <Community moderation />
  if (section === 'learning') return <LiveLearning />
  if (section === 'reports') return <RealReports />
  if (section === 'patterns') return <RealReports patterns />
  if (section === 'dataset') return <DatasetAdmin />
  if (section === 'users') return <div className="module-body"><UsersAdmin /></div>
  return <section className="module-body"><p className="module-empty">Sección no disponible.</p></section>
}
