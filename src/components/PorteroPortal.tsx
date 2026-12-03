import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, Clock, DoorOpen, ExternalLink, FileText, Info, Quote } from 'lucide-react';
import './PorteroPortal.css';

/**
 * Réplica del portal de Portero, hecha en HTML y CSS (no son capturas): se lee
 * en un celular de 320 px, la lee un lector de pantalla y pesa casi nada.
 *
 * Copia tres pantallas del portal real, con el sistema de diseño "Bitácora" del
 * repo de Portero (papel, tinta, serifa para lo que dice el prospecto):
 *
 * - Inicio (la dirección): `apps/web/components/tablero/tablero.tsx`.
 * - Expediente: `components/sistema/dominio/conversacion.tsx` y `evidencia.tsx`.
 * - Mis leads (el asesor, en el celular): `components/sistema/dominio/lead.tsx`.
 *
 * Si el portal cambia, esta réplica se queda atrás: compárala con esos archivos
 * o con `docs/diseno/capturas/pantalla-*.jpg` del repo de Portero.
 *
 * Todo es ficticio: personas, inmobiliaria, desarrollo y cifras. La historia es
 * la misma de PorteroConversacion (Andrea, Residencial Arboleda, Carlos). No lo
 * cambies por nombres o datos de un cliente real sin su autorización.
 *
 * Los controles de adentro (menú, botones de la pantalla) son dibujo: no son
 * botones ni ligas, para no prometer algo que en esta página no hace nada.
 */

// ---------------------------------------------------------------------------
// Piezas del sistema
// ---------------------------------------------------------------------------

type Luz = 'verde' | 'ambar' | 'rojo';
type Nivel = 'caliente' | 'tibio' | 'frio';

const NIVEL: Record<Nivel, { texto: string; llenas: number }> = {
    caliente: { texto: 'Caliente', llenas: 3 },
    tibio: { texto: 'Tibio', llenas: 2 },
    frio: { texto: 'Frío', llenas: 1 },
};

/** La señal del semáforo: círculo con palomita, triángulo o tache. Nunca sola: va con su texto. */
const Senal = ({ luz }: { luz: Luz }) => {
    const trazo = {
        fill: 'none',
        stroke: 'var(--portero-superficie)',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
    } as const;
    return (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="pp-senal">
            {luz === 'verde' && (
                <>
                    <circle cx="8" cy="8" r="7" fill="var(--portero-ok)" />
                    <path d="M4.8 8.3l2.2 2.2 4.2-4.6" {...trazo} />
                </>
            )}
            {luz === 'ambar' && (
                <>
                    {/* En --portero-aviso-tinta y no en --portero-aviso, como el portal:
                        el ámbar claro no llega a 3:1 sobre el papel. */}
                    <path d="M8 1.4l7 12.6H1z" fill="var(--portero-aviso-tinta)" />
                    <path d="M8 6v3.6M8 11.7v.1" {...trazo} />
                </>
            )}
            {luz === 'rojo' && (
                <>
                    <path d="M5.1 1h5.8L15 5.1v5.8L10.9 15H5.1L1 10.9V5.1z" fill="var(--portero-mal)" />
                    <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" {...trazo} />
                </>
            )}
        </svg>
    );
};

const Semaforo = ({ luz, children }: { luz: Luz; children: string }) => (
    <span className={`pp-sello pp-sello--${luz}`}>
        <Senal luz={luz} />
        {children}
    </span>
);

/** El medidor de intención: tres barras que se llenan. El nombre siempre va escrito al lado. */
const Medidor = ({ nivel }: { nivel: Nivel }) => {
    const { llenas } = NIVEL[nivel];
    return (
        <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" className="pp-medidor">
            {[0, 1, 2].map((i) => {
                const alto = 5 + i * 4;
                return (
                    <rect
                        key={i}
                        x={i * 5}
                        y={14 - alto}
                        width="4"
                        height={alto}
                        rx="1"
                        fill={i < llenas ? `var(--portero-${nivel})` : 'var(--portero-sin-nivel)'}
                        opacity={i < llenas ? 1 : 0.5}
                    />
                );
            })}
        </svg>
    );
};

const Intencion = ({ nivel, razones }: { nivel: Nivel; razones: string }) => (
    <span className="pp-intencion">
        <span className="pp-intencion-nivel">
            <Medidor nivel={nivel} />
            {NIVEL[nivel].texto}
        </span>
        <span className="pp-intencion-razones">{razones}</span>
    </span>
);

/** Ocho semanas en columnas; la última, en tinta. Adorno: el valor va escrito en la cifra. */
const Columnas = ({ valores }: { valores: number[] }) => {
    const max = Math.max(...valores, 1);
    return (
        <svg viewBox="0 0 92 40" className="pp-grafica" aria-hidden="true" preserveAspectRatio="none">
            {valores.map((v, i) => {
                const alto = Math.max((v / max) * 36, 1.5);
                return (
                    <rect
                        key={i}
                        x={i * 11.5}
                        y={40 - alto}
                        width="7"
                        height={alto}
                        className={i === valores.length - 1 ? 'pp-columna pp-columna--ultima' : 'pp-columna'}
                    />
                );
            })}
        </svg>
    );
};

/** Ocho semanas en línea, con la meta punteada. Adorno, igual que Columnas. */
const Serie = ({ valores, min, max, meta }: { valores: number[]; min: number; max: number; meta?: number }) => {
    const y = (v: number) => 36 - ((v - min) / (max - min)) * 32;
    const x = (i: number) => 3 + i * (86 / (valores.length - 1));
    const puntos = valores.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const ultimo = valores.length - 1;
    return (
        <svg viewBox="0 0 92 40" className="pp-grafica" aria-hidden="true">
            {meta !== undefined && <line x1="0" x2="92" y1={y(meta)} y2={y(meta)} className="pp-serie-meta" />}
            <polyline points={puntos} className="pp-serie" />
            <circle cx={x(ultimo)} cy={y(valores[ultimo])} r="2.6" className="pp-serie-punto" />
        </svg>
    );
};

// ---------------------------------------------------------------------------
// 1 · Inicio: lo que ve la dirección
// ---------------------------------------------------------------------------

const MENU = [
    {
        grupo: 'Día a día',
        enlaces: [
            'Inicio',
            'Leads',
            'Asesores',
            'Reparto',
            'Campañas',
        ],
    },
    {
        grupo: 'Tu agente',
        enlaces: [
            'Desarrollos',
            'Conocimiento',
            'Ajustes',
            'Versiones',
            'Probar al agente',
        ],
    },
];

const CIFRAS = [
    {
        titulo: 'Leads sin respuesta',
        valor: '0',
        luz: 'verde' as Luz,
        sello: 'Meta cumplida: 0',
        detalle: 'Los 34 leads de la semana recibieron respuesta; la más tardada, en 40 segundos.',
        grafica: <Columnas valores={[2, 1, 0, 1, 0, 0, 0, 0]} />,
    },
    {
        titulo: 'Leads sin asesor',
        valor: '1',
        luz: 'ambar' as Luz,
        sello: 'Meta: 0',
        detalle: 'Óscar Beltrán espera asesor desde hace 42 min: nadie en turno aceptó la oferta.',
        grafica: <Columnas valores={[3, 2, 2, 1, 2, 0, 1, 1]} />,
        accion: 'Abrir el expediente',
    },
    {
        titulo: 'Equidad del reparto',
        valor: '0.91',
        luz: 'verde' as Luz,
        sello: 'Parejo: 0.85 o más',
        detalle: '1 es perfectamente parejo. 25 leads entre 3 asesores; quien más recibió se llevó el 40%.',
        grafica: <Serie valores={[0.78, 0.82, 0.8, 0.86, 0.84, 0.88, 0.87, 0.91]} min={0.7} max={1} meta={0.85} />,
    },
];

/** Leads que recibió cada asesor contra los que le tocaban por sus horas en turno. Suman 25, como "Asignados" en el embudo: Óscar sigue sin asesor. */
const REPARTO = [
    { nombre: 'Laura Méndez', recibio: 10, tocaba: 9.3 },
    { nombre: 'Carlos Medina', recibio: 9, tocaba: 8.8 },
    { nombre: 'Diego Sáenz', recibio: 6, tocaba: 6.9 },
];
const MAX_REPARTO = 12;

const CALIENTES = [
    {
        nombre: 'Andrea Torres',
        hace: 'hace 20 min',
        razones: 'quiere visitar · Infonavit',
        donde: 'Residencial Arboleda · con Carlos Medina',
    },
];

const EMBUDO = [
    { etapa: 'Nuevos', caliente: 9, tibio: 14, frio: 11 },
    { etapa: 'Con perfil', caliente: 9, tibio: 11, frio: 6 },
    { etapa: 'Asignados', caliente: 9, tibio: 11, frio: 5 },
    { etapa: 'Visita agendada', caliente: 6, tibio: 3, frio: 0 },
    { etapa: 'Vendidos', caliente: 1, tibio: 0, frio: 0 },
];
const TOTAL_EMBUDO = EMBUDO[0].caliente + EMBUDO[0].tibio + EMBUDO[0].frio;

const Lampara = ({ esperando }: { esperando: number }) => (
    <span className={esperando > 0 ? 'pp-lampara pp-lampara--encendida' : 'pp-lampara'}>
        <span className="pp-lampara-luz" aria-hidden="true" />
        {esperando > 0 ? `${esperando} lead esperando` : 'Nadie esperando'}
    </span>
);

const Marca = () => (
    <span className="pp-marca">
        <DoorOpen size={18} aria-hidden="true" />
        Portero
    </span>
);

const PantallaInicio = () => (
    <div className="pp-marco">
        {/* El menú lateral es dibujo: en esta página no lleva a ningún lado. */}
        <div className="pp-lomo" aria-hidden="true">
            <div>
                <Marca />
                <p className="pp-lomo-by">de Vireon</p>
                <p className="pp-lomo-cliente">Tu inmobiliaria</p>
            </div>
            {MENU.map(({ grupo, enlaces }) => (
                <div key={grupo} className="pp-lomo-grupo">
                    <p className="pp-rotulo">{grupo}</p>
                    {/* Sin iconos, a diferencia del portal: diez iconos pesaban más
                        de lo que el presupuesto de JavaScript dejaba. */}
                    {enlaces.map((texto) => (
                        <span key={texto} className={texto === 'Inicio' ? 'pp-lomo-enlace is-activo' : 'pp-lomo-enlace'}>
                            {texto}
                        </span>
                    ))}
                </div>
            ))}
            <div className="pp-lomo-pie">
                <Lampara esperando={1} />
                <p className="pp-lomo-estado">
                    <span className="pp-punto-ok" />
                    Tu agente está atendiendo
                </p>
            </div>
        </div>

        <div className="pp-hoja">
            <div className="pp-barra-angosta" aria-hidden="true">
                <Marca />
                <Lampara esperando={1} />
            </div>

            <div className="pp-rotulos">
                <p className="pp-rotulo">Inicio · semana del 2 nov</p>
                <p className="pp-rotulo">Se calcula cada lunes</p>
            </div>
            <h3 className="pp-titular">
                Nadie se quedó sin respuesta. <span className="pp-pendiente">Un lead espera asesor.</span>
            </h3>

            <ul role="list" className="pp-cifras">
                {CIFRAS.map(({ titulo, valor, luz, sello, detalle, grafica, accion }) => (
                    <li key={titulo} className="pp-cifra">
                        <h4 className="pp-cifra-titulo">{titulo}</h4>
                        <div className="pp-cifra-fila">
                            <span className="pp-cifra-valor">{valor}</span>
                            {grafica}
                        </div>
                        <Semaforo luz={luz}>{sello}</Semaforo>
                        <p className="pp-cifra-detalle">{detalle}</p>
                        {accion && (
                            <span className="pp-boton pp-boton--primario" aria-hidden="true">
                                {accion}
                                <ArrowRight size={14} />
                            </span>
                        )}
                    </li>
                ))}
            </ul>

            <div className="pp-columnas">
                <div className="pp-bloque">
                    <div className="pp-bloque-cabeza">
                        <h4>Reparto de la semana</h4>
                        <p className="pp-nota">Barra: lo que recibió. Marca: lo que le tocaba.</p>
                    </div>
                    <ul role="list" className="pp-reparto">
                        {REPARTO.map(({ nombre, recibio, tocaba }) => (
                            <li key={nombre}>
                                <span className="pp-reparto-nombre">{nombre}</span>
                                <span className="pp-reparto-pista" aria-hidden="true">
                                    <span style={{ width: `${(recibio / MAX_REPARTO) * 100}%` }} />
                                    <span className="pp-reparto-marca" style={{ left: `${(tocaba / MAX_REPARTO) * 100}%` }} />
                                </span>
                                <span className="pp-reparto-cifra">
                                    {recibio} <span className="pp-nota">de {tocaba}</span>
                                </span>
                            </li>
                        ))}
                    </ul>

                    {/* El portal tiene además la tabla "Cómo trabajó el agente";
                        aquí se quitó para no pasarse del presupuesto de JavaScript. */}
                    <div className="pp-bloque-cabeza pp-bloque-cabeza--siguiente">
                        <h4>Calientes hoy</h4>
                        <p className="pp-nota">1 lead</p>
                    </div>
                    <ul role="list" className="pp-renglones">
                        {CALIENTES.map(({ nombre, hace, razones, donde }) => (
                            <li key={nombre} className="pp-caliente">
                                <span className="pp-caliente-cabeza">
                                    <span className="pp-persona">{nombre}</span>
                                    <span className="pp-hora">{hace}</span>
                                </span>
                                <Intencion nivel="caliente" razones={razones} />
                                <span className="pp-nota">{donde}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="pp-bloque">
                    <div className="pp-bloque-cabeza">
                        <h4>Del primer mensaje a la venta</h4>
                        <p className="pp-nota">Leads de la semana</p>
                    </div>
                    <ul role="list" className="pp-embudo">
                        {EMBUDO.map(({ etapa, caliente, tibio, frio }) => (
                            <li key={etapa}>
                                <span className="pp-embudo-texto">
                                    <span>{etapa}</span>
                                    <span className="pp-embudo-total">{caliente + tibio + frio}</span>
                                </span>
                                <span className="pp-sr">
                                    {caliente} calientes, {tibio} tibios, {frio} fríos
                                </span>
                                <span className="pp-embudo-pista" aria-hidden="true">
                                    <span className="pp-tramo pp-tramo--caliente" style={{ width: `${(caliente / TOTAL_EMBUDO) * 100}%` }} />
                                    <span className="pp-tramo pp-tramo--tibio" style={{ width: `${(tibio / TOTAL_EMBUDO) * 100}%` }} />
                                    <span className="pp-tramo pp-tramo--frio" style={{ width: `${(frio / TOTAL_EMBUDO) * 100}%` }} />
                                </span>
                            </li>
                        ))}
                    </ul>
                    <p className="pp-leyenda" aria-hidden="true">
                        {(['caliente', 'tibio', 'frio'] as const).map((nivel) => (
                            <span key={nivel}>
                                <Medidor nivel={nivel} />
                                {NIVEL[nivel].texto}
                            </span>
                        ))}
                    </p>
                </div>
            </div>
        </div>
    </div>
);

// ---------------------------------------------------------------------------
// 2 · Expediente: la conversación y el perfil que salió de ella
// ---------------------------------------------------------------------------

type MensajeDelExpediente = {
    hora: string;
    deLead: boolean;
    texto: string;
    /** Frases del mensaje de las que salió un dato del perfil. Tienen que estar tal cual en `texto`. */
    citas?: string[];
    campos?: string;
    documento?: boolean;
};

const CONVERSACION: MensajeDelExpediente[] = [
    { hora: '21:42', deLead: true, texto: 'Hola, vi el anuncio. ¿Cuánto cuestan los departamentos?' },
    {
        hora: '21:42',
        deLead: false,
        texto: '¡Hola, Andrea! Gracias por escribir a Residencial Arboleda. Tenemos departamentos de 2 y 3 recámaras, desde $2,350,000. ¿Lo buscas para vivir o para invertir?',
    },
    {
        hora: '21:44',
        deLead: true,
        texto: 'Para vivir, somos 4. ¿Aceptan Infonavit? Compraríamos antes de fin de año.',
        citas: ['Para vivir', 'somos 4', 'Aceptan Infonavit', 'Compraríamos antes de fin de año'],
        campos: 'Propósito, Personas, Forma de pago, Horizonte de compra',
    },
    {
        hora: '21:44',
        deLead: false,
        texto: '¡Claro! Aceptamos Infonavit, cofinanciamiento y crédito bancario. Para una familia de 4 te recomiendo el modelo de 3 recámaras.',
    },
    { hora: '21:45', deLead: false, texto: 'Brochure Residencial Arboleda.pdf', documento: true },
    // Tal cual el último mensaje de PorteroConversacion: es la misma plática.
    {
        hora: '21:45',
        deLead: false,
        texto: 'Te presento a Carlos, tu asesor. Él te escribirá para agendar tu visita al desarrollo. ¡Gracias por tu interés, Andrea!',
    },
    {
        hora: '21:46',
        deLead: true,
        texto: 'Nos gusta el de 3 recámaras. ¿Podemos verlo el sábado?',
        citas: ['Nos gusta el de 3 recámaras'],
        campos: 'Recámaras',
    },
    { hora: '21:46', deLead: false, texto: '¡Claro! Carlos te escribe para confirmar la hora de tu visita del sábado.' },
];

const PERFIL: { campo: string; valor: string | null; cita?: string; hora?: string }[] = [
    { campo: 'Propósito', valor: 'Para habitar', cita: 'Para vivir', hora: '21:44' },
    { campo: 'Personas', valor: '4', cita: 'somos 4', hora: '21:44' },
    { campo: 'Forma de pago', valor: 'Infonavit', cita: '¿Aceptan Infonavit?', hora: '21:44' },
    { campo: 'Horizonte de compra', valor: 'Antes de fin de año', cita: 'Compraríamos antes de fin de año', hora: '21:44' },
    { campo: 'Recámaras', valor: '3', cita: 'Nos gusta el de 3 recámaras', hora: '21:46' },
    { campo: 'Presupuesto', valor: null },
    { campo: 'Enganche', valor: null },
];

const RESUMEN = [
    { rotulo: 'Llegó por', valor: 'Preventa Arboleda', nota: 'Clic en un anuncio' },
    { rotulo: 'Primera respuesta', valor: '8 segundos', nota: 'Domingo, 21:42' },
    { rotulo: 'Lo atiende', valor: 'Carlos Medina', nota: 'Aceptó en 3 min' },
    { rotulo: 'Perfil', valor: '5 de 7 datos', nota: 'Cada uno con su cita' },
];

/** Parte el texto en tramos y marca los que son cita, como `partirPorCitas` del portal. */
const conCitas = (texto: string, citas: string[] = []) => {
    const rangos = citas
        .map((cita) => ({ inicio: texto.indexOf(cita), largo: cita.length }))
        .filter((r) => r.inicio >= 0)
        .sort((a, b) => a.inicio - b.inicio);
    const tramos: { texto: string; cita: boolean }[] = [];
    let cursor = 0;
    for (const { inicio, largo } of rangos) {
        if (inicio < cursor) continue;
        if (inicio > cursor) tramos.push({ texto: texto.slice(cursor, inicio), cita: false });
        tramos.push({ texto: texto.slice(inicio, inicio + largo), cita: true });
        cursor = inicio + largo;
    }
    if (cursor < texto.length) tramos.push({ texto: texto.slice(cursor), cita: false });
    return tramos.map((t, i) => (t.cita ? <mark key={i}>{t.texto}</mark> : t.texto));
};

const PantallaExpediente = () => (
    <div className="pp-hoja pp-hoja--sola">
        <p className="pp-rotulo">Leads / Expediente</p>
        <div className="pp-expediente-cabeza">
            <div>
                <h3 className="pp-titulo-pagina">Andrea Torres</h3>
                <p className="pp-expediente-datos">
                    <Intencion nivel="caliente" razones="quiere visitar · Infonavit" />
                    <span className="pp-sello-caja">Aceptado</span>
                    <span className="pp-cifra-chica">Residencial Arboleda</span>
                </p>
            </div>
            <span className="pp-boton" aria-hidden="true">
                Pausar al agente
            </span>
        </div>

        <dl className="pp-resumen">
            {RESUMEN.map(({ rotulo, valor, nota }) => (
                <div key={rotulo}>
                    <dt className="pp-rotulo">{rotulo}</dt>
                    <dd>
                        <span className="pp-resumen-valor">{valor}</span>
                        <span className="pp-nota">{nota}</span>
                    </dd>
                </div>
            ))}
        </dl>

        <div className="pp-columnas pp-columnas--expediente">
            <div className="pp-bloque">
                <div className="pp-bloque-cabeza">
                    <h4>Conversación</h4>
                    <p className="pp-nota">El asesor la sigue desde WhatsApp</p>
                </div>
                <ol className="pp-conversacion">
                    {CONVERSACION.map(({ hora, deLead, texto, citas, campos, documento }, i) => (
                        <li key={i}>
                            <span className="pp-hora">{hora}</span>
                            <div>
                                <p className={deLead ? 'pp-quien' : 'pp-quien pp-quien--agente'}>
                                    {deLead ? 'Andrea Torres' : 'Portero, el agente'}
                                </p>
                                {documento ? (
                                    <p className="pp-documento">
                                        <FileText size={15} aria-hidden="true" />
                                        {texto}
                                    </p>
                                ) : (
                                    <p className={deLead ? 'pp-dijo pp-dijo--lead' : 'pp-dijo'}>
                                        {deLead ? conCitas(texto, citas) : texto}
                                    </p>
                                )}
                                {campos && (
                                    <p className="pp-salio">
                                        <Quote size={12} aria-hidden="true" />
                                        De aquí salió: {campos}
                                    </p>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="pp-bloque">
                <div className="pp-bloque-cabeza">
                    <h4>Perfil</h4>
                    <p className="pp-nota">Con sus propias palabras</p>
                </div>
                <dl className="pp-perfil">
                    {PERFIL.map(({ campo, valor, cita, hora }) => (
                        <div key={campo}>
                            <dt>{campo}</dt>
                            <dd>
                                {valor === null ? (
                                    <span className="pp-sin-dato">— Sin preguntar todavía</span>
                                ) : (
                                    <>
                                        <span className="pp-perfil-valor">{valor}</span>
                                        <span className="pp-cita">
                                            «{cita}» <span className="pp-hora">{hora}</span>
                                        </span>
                                    </>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    </div>
);

// ---------------------------------------------------------------------------
// 3 · Mis leads: lo que ve el asesor en su celular
// ---------------------------------------------------------------------------

const MIS_LEADS = [
    {
        grupo: 'Vencidos · 1',
        luz: 'rojo' as Luz,
        nombre: 'Rodrigo Peña',
        nivel: 'tibio' as Nivel,
        razones: 'dio presupuesto',
        ultimo: '¿El modelo de 3 recámaras tiene cuarto de servicio?',
        paso: 'Mandar el plano del modelo de 3 recámaras',
        vence: 'Venció ayer',
        vencido: true,
    },
    {
        grupo: 'Para hoy · 1',
        luz: undefined,
        nombre: 'Andrea Torres',
        nivel: 'caliente' as Nivel,
        razones: 'quiere visitar',
        ultimo: '¿Podemos verlo el sábado?',
        paso: 'Confirmar la visita del sábado',
        vence: 'Vence en 30 min',
        vencido: false,
    },
];

const PantallaAsesor = () => (
    <div className="pp-mesa">
        <div className="pp-telefono">
            <div className="pp-telefono-pantalla">
                <div className="pp-barra-angosta pp-barra-angosta--siempre" aria-hidden="true">
                    <Marca />
                    <span className="pp-nota">Cuenta</span>
                </div>
                <div className="pp-telefono-hoja">
                    <h3 className="pp-titulo-pagina">Mis leads</h3>
                    <p className="pp-mis-leads-resumen">1 vencido y 1 para hoy. Primero lo que más urge.</p>
                    <p className="pp-en-turno">
                        <Senal luz="verde" />
                        En turno · 3 de 8 leads hoy
                    </p>
                    <div className="pp-segmentos" aria-hidden="true">
                        <span className="is-activo">Activos</span>
                        <span>Vendidos</span>
                        <span>Perdidos</span>
                    </div>
                    {MIS_LEADS.map(({ grupo, luz, nombre, nivel, razones, ultimo, paso, vence, vencido }) => (
                        <div key={nombre} className="pp-mi-lead">
                            <p className="pp-rotulo pp-rotulo--grupo">
                                {luz && <Senal luz={luz} />}
                                {grupo}
                            </p>
                            <h4 className="pp-persona pp-persona--grande">{nombre}</h4>
                            <p className="pp-nota">Residencial Arboleda</p>
                            <Intencion nivel={nivel} razones={razones} />
                            <p className="pp-ultimo">«{ultimo}»</p>
                            <p className="pp-paso">
                                <Clock size={15} aria-hidden="true" />
                                <span>
                                    {paso}
                                    <span className={vencido ? 'pp-vence pp-vence--vencido' : 'pp-vence'}>{vence}</span>
                                </span>
                            </p>
                            <p className="pp-acciones" aria-hidden="true">
                                <span className="pp-boton pp-boton--primario">
                                    Abrir WhatsApp
                                    <ExternalLink size={13} />
                                </span>
                                <span className="pp-boton">Registrar avance</span>
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

// ---------------------------------------------------------------------------
// La réplica con sus tres vistas
// ---------------------------------------------------------------------------

const VISTAS = [
    {
        id: 'inicio',
        pestana: 'La dirección',
        direccion: 'Inicio',
        descripcion:
            'Al entrar, la dirección ve si se cumplió la promesa de la semana: nadie sin respuesta, nadie sin asesor y un reparto parejo.',
        Pantalla: PantallaInicio,
    },
    {
        id: 'expediente',
        pestana: 'El expediente',
        direccion: 'Leads / Andrea Torres',
        descripcion:
            'Cada prospecto tiene su expediente: la conversación completa y su perfil, con la frase exacta de la que salió cada dato.',
        Pantalla: PantallaExpediente,
    },
    {
        id: 'asesor',
        pestana: 'El asesor',
        direccion: 'Mis leads',
        descripcion:
            'El asesor abre en su celular lo que le toca hoy, primero lo más urgente, y con un toque sigue la plática en WhatsApp.',
        Pantalla: PantallaAsesor,
    },
] as const;

const PorteroPortal = () => {
    const [activa, setActiva] = useState(0);
    const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
    const vista = VISTAS[activa];

    // Patrón de pestañas de WAI-ARIA: las flechas mueven y activan, Inicio y
    // Fin saltan a los extremos. Solo la pestaña activa entra en el Tab.
    const alTeclear = (evento: KeyboardEvent<HTMLButtonElement>) => {
        const ultima = VISTAS.length - 1;
        const destino = {
            ArrowRight: activa === ultima ? 0 : activa + 1,
            ArrowLeft: activa === 0 ? ultima : activa - 1,
            Home: 0,
            End: ultima,
        }[evento.key];
        if (destino === undefined) return;
        evento.preventDefault();
        setActiva(destino);
        pestanas.current[destino]?.focus();
    };

    return (
        <figure className="pportal">
            <div className="pportal-pestanas" role="tablist" aria-label="Pantallas del portal de Portero (réplica con datos ilustrativos)">
                {VISTAS.map(({ id, pestana }, i) => (
                    <button
                        key={id}
                        ref={(nodo) => {
                            pestanas.current[i] = nodo;
                        }}
                        type="button"
                        role="tab"
                        id={`pportal-pestana-${id}`}
                        aria-selected={i === activa}
                        aria-controls={`pportal-panel-${id}`}
                        tabIndex={i === activa ? 0 : -1}
                        className="pportal-pestana"
                        onClick={() => setActiva(i)}
                        onKeyDown={alTeclear}
                    >
                        {pestana}
                    </button>
                ))}
            </div>
            <p id="pportal-descripcion" className="pportal-descripcion">
                {vista.descripcion}
            </p>

            <div className="pportal-ventana">
                {/* Barra de ventana del navegador: adorno, salvo el sello. */}
                <div className="pportal-barra">
                    <span className="pportal-puntos" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </span>
                    <p aria-hidden="true">Portero · {vista.direccion}</p>
                    <span className="pportal-ilustrativo">
                        <Info size={13} aria-hidden="true" />
                        Datos ilustrativos
                    </span>
                </div>
                {/* Los tres paneles existen siempre (aria-controls apunta a
                    ellos); los inactivos van con `hidden`. */}
                {VISTAS.map(({ id, Pantalla }, i) => (
                    <div
                        key={id}
                        role="tabpanel"
                        id={`pportal-panel-${id}`}
                        aria-labelledby={`pportal-pestana-${id}`}
                        aria-describedby="pportal-descripcion"
                        tabIndex={0}
                        hidden={i !== activa}
                        className="pportal-panel"
                    >
                        <Pantalla />
                    </div>
                ))}
            </div>

            <figcaption className="pportal-pie">
                Réplica del portal de Portero con datos ilustrativos y nombres ficticios. No corresponde a ningún
                cliente.
            </figcaption>
        </figure>
    );
};

export default PorteroPortal;
