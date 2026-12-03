import { Instagram, Mail, MessageCircle } from 'lucide-react';
import vireonLogo from '../assets/vireon-logo.png';
import { whatsappUrl } from '../config';
import './Footer.css';

// El número de la liga vive en src/config.ts; este es sólo el texto visible.
const WHATSAPP_VISIBLE = '442 613 7768';

const CORREOS = [
    'juanmanuel.glez@vireonai.com.mx',
    'luisfelipe.ayala@vireonai.com.mx',
    'marco.fosado@vireonai.com.mx',
];

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="brand-logo">
                            <img src={vireonLogo} alt="" className="logo-img" width={30} height={30} style={{ height: '30px', width: 'auto' }} />
                            <h3>Vireon</h3>
                        </div>
                        <p>
                            Conectamos las aplicaciones que ya usas y ponemos agentes de IA a hacer el trabajo repetitivo.
                        </p>
                        <ul className="footer-contacto">
                            <li>
                                <a
                                    href={whatsappUrl('Hola Vireon, quiero más información.')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`WhatsApp: ${WHATSAPP_VISIBLE} (se abre en otra pestaña)`}
                                >
                                    <MessageCircle size={18} aria-hidden="true" />
                                    WhatsApp: {WHATSAPP_VISIBLE}
                                </a>
                            </li>
                            {CORREOS.map((correo) => (
                                <li key={correo}>
                                    <a href={`mailto:${correo}`}>
                                        <Mail size={18} aria-hidden="true" />
                                        {correo}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Mismas ligas que el menú, agrupadas por tipo. Las anclas son los id reales
                        de cada sección. */}
                    <div className="footer-col">
                        <h4>Qué hacemos y cómo</h4>
                        <ul className="footer-links">
                            <li><a href="/soluciones/portero/">Portero</a></li>
                            <li><a href="#services">Servicios</a></li>
                            <li><a href="#methodology">Metodología</a></li>
                        </ul>
                    </div>

                    <div className="footer-col">
                        <h4>Recursos</h4>
                        <ul className="footer-links">
                            <li><a href="#roi">Calculadora ROI</a></li>
                            <li><a href="#quiz">Test de madurez en IA</a></li>
                            <li><a href="#faq">Preguntas frecuentes</a></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Vireon. Todos los derechos reservados.</p>
                    <nav className="footer-legal" aria-label="Documentos legales">
                        <a href="/aviso-de-privacidad/" className="footer-legal-link">
                            Aviso de Privacidad
                        </a>
                        <a href="/terminos-del-servicio/" className="footer-legal-link">
                            Términos del Servicio
                        </a>
                    </nav>
                    <div className="social-links">
                        <a
                            href="https://www.instagram.com/vireon_consulting/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Instagram de Vireon (se abre en otra pestaña)"
                        >
                            <Instagram size={20} aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
