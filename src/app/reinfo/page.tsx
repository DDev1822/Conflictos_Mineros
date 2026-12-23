import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowSquareOut,
  ClockCounterClockwise,
  MapPin,
  TrendDown,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { CriticalSignals } from "@/components/critical-signals";
import { ReinfoRegionalExplorer } from "@/components/reinfo-regional-explorer";
import { loadObservatoryData } from "@/lib/content";

export const metadata: Metadata = {
  title: "REINFO y Ley MAPE 32757 | Cierre de 2026 y adecuación de 2027",
  description: "Quién accede a la adecuación de 2027 según la Ley 32757, qué debe acreditar y cómo cambian las inscripciones vigentes por departamento.",
};

const numberFormatter = new Intl.NumberFormat("es-PE");
const percentFormatter = new Intl.NumberFormat("es-PE", {
  style: "percent",
  maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}

export default function ReinfoPage() {
  const data = loadObservatoryData();
  const cuts = [...data.reinfoTerritorialSnapshots].sort((a, b) => b.cutoffDate.localeCompare(a.cutoffDate));
  const [latest, previous] = cuts;
  const regions = [...latest.regions].filter((region) => region.count > 0).sort((a, b) => b.count - a.count);
  const topFive = regions.slice(0, 5);
  const topFiveTotal = topFive.reduce((sum, region) => sum + region.count, 0);
  const madreDeDios = regions.find((region) => region.id === "madre-de-dios");
  const reinfoSignals = data.criticalSignals
    .filter((signal) => signal.topic === "reinfo")
    .sort((a, b) => b.date.localeCompare(a.date));
  const sourceById = new Map(data.sources.map((source) => [source.id, source]));
  const registrySource = sourceById.get(latest.sourceId);
  const { national } = latest;
  const law = sourceById.get("peruano-ley-32757");
  const lawPdf = sourceById.get("congreso-ley-32757-pdf");

  return (
    <div className="reinfo-page reinfo-data-page">
      <section className="reinfo-data-hero">
        <div>
          <p className="eyebrow">Pequeña minería y minería artesanal · 22 de diciembre de 2026</p>
          <h1>REINFO y Ley MAPE. ¿Quién puede continuar en 2027?</h1>
          <p>
            El proceso de formalización minera integral concluye el <strong>31 de diciembre de 2026</strong>.
            Solo las personas naturales o jurídicas con inscripción vigente ese día en el Registro Integral de
            Formalización Minera (REINFO) acceden al plazo de adecuación.
          </p>
          <div className="reinfo-data-actions">
            <a className="button primary" href="#adecuacion">Revisar cada situación <ArrowRight size={17} /></a>
            <a className="button secondary" href="#regiones">Comparar departamentos <ArrowRight size={17} /></a>
          </div>
        </div>
        <aside>
          <ClockCounterClockwise size={40} weight="thin" aria-hidden />
          <strong>Del 1 de enero al 31 de diciembre de 2027</strong>
          <span>
            La Ley 32757, publicada el 18 de diciembre, establece una adecuación excepcional, cerrada e improrrogable.
            El régimen permanente exige autorización de inicio o reinicio.
          </span>
          {law && <a href={law.url} target="_blank" rel="noreferrer">Ley 32757 en El Peruano <ArrowSquareOut size={15} /></a>}
        </aside>
      </section>

      <section className="reinfo-data-stats" aria-label="Indicadores principales del REINFO">
        {registrySource && national && (
          <a href={registrySource.url} target="_blank" rel="noreferrer">
            <strong>{numberFormatter.format(national.total)}</strong>
            <span>inscripciones en el listado nacional</span>
            <small>MINEM · {formatDate(latest.cutoffDate)} · {national.timePeru} h de Perú</small>
          </a>
        )}
        <a href="#regiones">
          <strong>{numberFormatter.format(latest.totalRegistered)}</strong>
          <span>inscripciones vigentes</span>
          <small>Ver distribución territorial al {formatDate(latest.cutoffDate)}</small>
        </a>
        {national && (
          <a href="#adecuacion">
            <strong>{numberFormatter.format(national.suspended)}</strong>
            <span>inscripciones suspendidas</span>
            <small>El estado puede cambiar antes del cierre</small>
          </a>
        )}
        <a href="#regiones">
          <strong>{percentFormatter.format(topFiveTotal / latest.totalRegistered)}</strong>
          <span>de las vigentes en cinco departamentos</span>
          <small>{topFive.map((region) => region.name).join(", ")}</small>
        </a>
      </section>

      <section className="reinfo-explainer" id="adecuacion">
        <div className="section-heading">
          <p className="eyebrow">Ley 32757 · Artículo 5 y disposiciones transitorias 1.ª a 5.ª</p>
          <h2>Qué cambia según el estado al 31 de diciembre</h2>
        </div>
        <div className="reinfo-explainer-grid">
          <article>
            <span>01</span>
            <h3>Inscripción vigente</h3>
            <p>Permite continuar temporalmente en las coordenadas declaradas, sujetas a validación del MINEM y a las condiciones de permanencia. No subsana incumplimientos previos.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Inscripción suspendida</h3>
            <p>Si la suspensión persiste al cierre, falta el requisito de vigencia. Los 90 días de subsanación solo corresponden a suspensiones durante la adecuación.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Exclusión del REINFO</h3>
            <p>La ley impide el ingreso a la adecuación de quienes fueron excluidos. Las autoridades deben cumplir las resoluciones administrativas o judiciales firmes.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Autorización vigente</h3>
            <p>Quien ya cuenta con autorización de inicio o reinicio mantiene su condición formal y opera dentro de sus títulos habilitantes, sin volver a acogerse al régimen.</p>
          </article>
        </div>
        <div className="mape-notes">
          <h3>Qué revisar en el expediente</h3>
          <details>
            <summary>Solicitud de autorización y trámites pendientes</summary>
            <p>Según el caso, contrasta ubicación, derecho minero o contrato, uso de la superficie, instrumento ambiental aprobado, permisos sectoriales y requisitos técnicos y de seguridad. Presentar la solicitud o agotar un plazo administrativo no autoriza a operar (art. 12).</p>
            <p>Se conservan los actos y documentos previos. Los procedimientos continúan y las reglas de los decretos legislativos 1293 y 1336 siguen aplicándose a quienes ingresan en cuanto sean compatibles. El MINEM debe revisar de oficio los expedientes pendientes de ese grupo en los primeros 30 días hábiles de la adecuación (transitorias 1.ª, 3.ª y 4.ª).</p>
          </details>
          <details>
            <summary>Suspensión durante 2027 y causales de exclusión</summary>
            <p>La notificación de una suspensión durante la adecuación abre hasta 90 días calendario para corregir la causa. Sin subsanación corresponde la exclusión. El levantamiento exige pronunciamiento expreso del MINEM. El silencio no basta.</p>
            <p>La quinta transitoria contempla, entre otras causas, declarar información falsa, operar fuera de áreas validadas y amparar mineral de otras operaciones. Se exige debido procedimiento. La demora atribuible exclusivamente a una entidad pública no es causal de exclusión.</p>
          </details>
          <details>
            <summary>Control del mineral, responsabilidades y competencias</summary>
            <p>La ley prevé cruzar información de producción, transporte y comercialización mediante el SIPMMA. Las inconsistencias en plantas orientan la fiscalización y requieren otras pruebas para establecer una infracción o delito (arts. 8 y 19.3).</p>
            <p>La adecuación no exime de responsabilidad penal, civil o administrativa. La norma deroga las exenciones de la disposición final única del Decreto Legislativo 1351 y del artículo 4 de la Ley 31007. También modifica los artículos 307-A y 307-F del Código Penal (segunda final, modificatorias y derogatoria única).</p>
            <p>Las autoridades regionales mantienen las funciones por transferir hasta el traspaso efectivo al MINEM. En plantas de beneficio hay reglas específicas según materia y capacidad autorizada, con umbral de 25 toneladas métricas por día (transitorias 6.ª y 7.ª).</p>
          </details>
          <details>
            <summary>Reglamento y seguimiento de la Ley MAPE</summary>
            <p>La tercera disposición final da al Ejecutivo 60 días calendario desde el día siguiente de la publicación para aprobar el reglamento general por decreto supremo. El 16 de febrero de 2027 es el día 60. Al 22 de diciembre de 2026 no se identificó ese decreto en las fuentes consultadas.</p>
            <p>La primera disposición final exige informes semestrales del MINEM sobre avances y exclusiones. La quinta dispone eliminar el mercurio y sus compuestos en la extracción, beneficio y procesamiento de oro de la MAPE a más tardar el 31 de diciembre de 2030 y prohíbe su uso desde el 1 de enero de 2031.</p>
          </details>
          <p>Lectura documental de uso académico. La revisión jurídica especializada sigue pendiente.</p>
          {lawPdf && <a href={lawPdf.url} target="_blank" rel="noreferrer">Ver las disposiciones transitorias en el PDF oficial <ArrowSquareOut size={15} /></a>}
        </div>
      </section>

      <div id="regiones">
        <ReinfoRegionalExplorer cuts={cuts} />
        {previous && (
          <p className="reinfo-difference">
            Entre el {formatDate(previous.cutoffDate)} y el {formatDate(latest.cutoffDate)}, el total de vigentes pasó de{" "}
            <strong>{numberFormatter.format(previous.totalRegistered)}</strong> a <strong>{numberFormatter.format(latest.totalRegistered)}</strong>
            {" "}({numberFormatter.format(latest.totalRegistered - previous.totalRegistered)} inscripciones).
            La variación neta no identifica formalizaciones, suspensiones ni exclusiones individuales.
          </p>
        )}
      </div>

      <section className="reinfo-concentration">
        <div>
          <MapPin size={31} aria-hidden />
          <p className="eyebrow">Concentración territorial · {formatDate(latest.cutoffDate)}</p>
          <h2>Cinco departamentos reúnen {numberFormatter.format(topFiveTotal)} inscripciones vigentes.</h2>
        </div>
        <ol>
          {topFive.map((region, index) => (
            <li key={region.id}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{region.name}</strong>
              <em>{numberFormatter.format(region.count)}</em>
              <small>{percentFormatter.format(region.count / latest.totalRegistered)} del total</small>
            </li>
          ))}
        </ol>
        {madreDeDios && (
          <p>
            Madre de Dios ocupa el puesto {regions.findIndex((region) => region.id === madreDeDios.id) + 1} con {numberFormatter.format(madreDeDios.count)} inscripciones. Esa escala
            conecta formalización, expansión aurífera, mercurio y presión sobre áreas naturales.
            <Link href="/madre-de-dios"> Abrir análisis regional <ArrowRight size={14} /></Link>
          </p>
        )}
      </section>

      <section className="reinfo-history">
        <div className="section-heading">
          <p className="eyebrow">Cronología documental · 2025 y 2026</p>
          <h2>Cómo cambió el plazo de adecuación</h2>
        </div>
        <CriticalSignals signals={reinfoSignals} sources={data.sources} />
      </section>

      <section className="reinfo-critical-points">
        <div className="section-heading">
          <p className="eyebrow">Criterios de análisis</p>
          <h2>Cuatro preguntas para evaluar la transición</h2>
        </div>
        <div>
          <article>
            <TrendDown size={27} aria-hidden />
            <h3>¿Qué mide el 2,4 %?</h3>
            <p>La PCM usó más de 84 000 inscripciones acumuladas en 2025. Aplicar ese porcentaje al saldo de vigentes de diciembre de 2026 mezclaría poblaciones distintas.</p>
          </article>
          <article>
            <ClockCounterClockwise size={27} aria-hidden />
            <h3>¿Qué fecha importa?</h3>
            <p>El padrón cambia. Comprueba el estado al 31 de diciembre con la constancia y los actos administrativos aplicables. El corte previo no determina el ingreso a 2027.</p>
          </article>
          <article>
            <MapPin size={27} aria-hidden />
            <h3>¿Qué ubica el mapa?</h3>
            <p>Cada punto agrupa inscripciones de un ámbito territorial. Para evaluar una operación se necesitan sus coordenadas declaradas y la validación del MINEM.</p>
          </article>
          <article>
            <UsersThree size={27} aria-hidden />
            <h3>¿Quién fiscaliza?</h3>
            <p>Identifica la actividad, la autoridad que ejerce la función y el acto de transferencia. Verifica en qué fecha asumió efectivamente la competencia.</p>
          </article>
        </div>
      </section>

      <section className="reinfo-next">
        {registrySource && <a href={registrySource.url} target="_blank" rel="noreferrer">Consultar REINFO <ArrowSquareOut size={15} /></a>}
        <Link href="/mapa?heat=0&cases=0&reinfo=1">Ver distribución en el mapa <ArrowRight size={15} /></Link>
        <Link href="/pataz">REINFO y violencia en Pataz <ArrowRight size={15} /></Link>
        <Link href="/normativa#formalizacion-mape">Reglas del proceso MAPE <ArrowRight size={15} /></Link>
      </section>
    </div>
  );
}
