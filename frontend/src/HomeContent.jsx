const content = `<section class="sa-home-section" id="como-funciona">
  <p class="sa-kicker">Cómo funciona</p><h2 class="sa-home-title">Revisa una oferta en tres pasos</h2>
  <p class="sa-home-subtitle">Analiza el texto de una oferta de préstamo y revisa posibles señales de riesgo.</p>
  <ol class="sa-step-list">
    <li class="sa-step"><span class="sa-step__number">01</span><div><h3>Ingresa el mensaje</h3><p>Pega el texto, carga una captura o dicta la oferta. La transcripción de voz requiere tu permiso para usar el micrófono.</p></div></li>
    <li class="sa-step"><span class="sa-step__number">02</span><div><h3>Revisa las señales</h3><p>El sistema combina reglas documentadas con un modelo de clasificación y oculta identificadores personales.</p></div></li>
    <li class="sa-step"><span class="sa-step__number">03</span><div><h3>Contrasta fuentes oficiales</h3><p>Lee la orientación preventiva y consulta directamente las fuentes enlazadas. El análisis no certifica a un prestamista.</p></div></li>
  </ol>
</section>
<section class="sa-home-section" id="caso-documentado">
  <p class="sa-kicker">Caso documentado</p><h2 class="sa-home-title">Advertencia de la SBS sobre aplicativos de préstamos</h2>
  <p class="sa-home-subtitle">El 3 de marzo de 2026, la SBS informó sobre aplicaciones que solicitaban acceso a contactos, fotos y videos, y describió cobros elevados y amenazas de divulgar información personal durante la cobranza.</p>
  <article class="sa-example-panel"><div class="sa-example-device"><p class="sa-example-label">Fuente oficial · SBS · 03/03/2026</p>
    <p>Señales descritas en el comunicado:</p><ul><li>Solicitud de acceso al directorio y a fotos o videos.</li><li>Cargos e intereses elevados descritos por la SBS.</li><li>Amenazas de divulgar información personal durante la cobranza.</li></ul>
    <a href="https://www.sbs.gob.pe/noticia/detallenoticia/idnoticia/3899" target="_blank" rel="noopener">Leer el comunicado oficial de la SBS</a>
  </div><div class="sa-example-signals"><div><h3>Acceso invasivo</h3><p>Revisa los permisos antes de instalar una aplicación.</p></div><div><h3>Amenaza o presión</h3><p>Conserva mensajes y consulta los canales oficiales si te amenazan.</p></div><div><h3>Costos poco claros</h3><p>Solicita el contrato y el detalle de intereses, cargos y calendario.</p></div></div></article>
  <p class="sa-fine">La inclusión en una advertencia preventiva de la SBS no sustituye una verificación del caso concreto ni constituye por sí sola una sentencia. Revisa la publicación original y su alcance.</p>
</section>
<section class="sa-home-section sa-home-section--soft" id="privacidad"><div class="sa-section-inner"><div class="sa-protect-heading"><h2 class="sa-home-title">Controla qué información compartes</h2><p class="sa-home-subtitle">No incluyas nombres, DNI, teléfonos ni números de cuenta en las consultas.</p></div><div class="sa-protect-grid">
  <article class="sa-protect-card"><h3>Identificadores ocultos</h3><p>El análisis aplica anonimización a identificadores detectados antes de usar el texto en sus procesos.</p></article>
  <article class="sa-protect-card"><h3>Aporte voluntario</h3><p>El texto solo se guarda como reporte cuando confirmas el consentimiento para enviarlo a revisión humana.</p></article>
  <article class="sa-protect-card"><h3>Voz</h3><p>El audio se envía a Gemini para transcribirlo; la aplicación no lo almacena en su base de datos.</p></article>
</div></div></section>
<footer class="sa-footer"><div class="sa-footer__content"><div class="sa-footer-grid"><div><a class="sa-footer-logo-link" href="#top" aria-label="SipánAlert IA, ir al inicio"><img class="sa-footer-logo" src="/logo-white.png" alt="SipánAlert IA"></a><p>Plataforma de análisis preventivo de posibles señales de riesgo en ofertas de préstamos.</p></div><div><h3>Plataforma</h3><a href="#top">Inicio</a><a href="#como-funciona">Cómo funciona</a><a href="#caso-documentado">Caso documentado</a></div><div><h3>Recursos oficiales</h3><a href="https://www.sbs.gob.pe/noticia/detallenoticia/idnoticia/3899" target="_blank" rel="noopener">Comunicado de la SBS</a><a href="https://www.sbs.gob.pe/usuarios/aprende-con-la-sbs/modalidades-de-informalidad" target="_blank" rel="noopener">Orientación SBS</a><a href="https://www.gob.pe/institucion/mininter/campa%C3%B1as/25968-el-prestamo-gota-a-gota-es-un-delito" target="_blank" rel="noopener">Ministerio del Interior</a></div></div><div class="sa-footer-copy">© 2026 SipánAlert IA.</div></div></footer>`

export default function HomeContent() {
  return <div className="streamlit-home" dangerouslySetInnerHTML={{ __html: content }} />
}
