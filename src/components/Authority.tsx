import { Award, Zap, ShieldCheck, Users } from 'lucide-react';
import './Authority.css';

const Authority = () => {
    return (
        <section className="authority">
            <div className="fondo fondo--halos" aria-hidden="true" />
            <div className="container">
                <div className="text-center">
                    <h2 className="section-title">¿Por qué elegir <span className="texto-degradado">Vireon?</span></h2>
                    <p className="section-subtitle">
                        Somos una consultoría ágil diseñada para la velocidad del mercado actual.
                    </p>
                </div>

                <div className="authority-grid">
                    <div className="authority-card tarjeta-brillo tarjeta-brillo--relleno">
                        <div className="authority-icon"><Users size={32} /></div>
                        <h3>Experiencia en implementación</h3>
                        <p>Equipo senior con experiencia en implementación de soluciones empresariales.</p>
                    </div>
                    <div className="authority-card tarjeta-brillo tarjeta-brillo--relleno">
                        <div className="authority-icon"><Zap size={32} /></div>
                        <h3>Metodología ágil</h3>
                        <p>Sin la burocracia de las grandes consultoras. Resultados en semanas, no meses.</p>
                    </div>
                    <div className="authority-card tarjeta-brillo tarjeta-brillo--relleno">
                        <div className="authority-icon"><Award size={32} /></div>
                        <h3>Tecnología de punta</h3>
                        <p>Dominamos las últimas herramientas de IA y automatización (OpenAI, Cursor, n8n).</p>
                    </div>
                    <div className="authority-card tarjeta-brillo tarjeta-brillo--relleno">
                        <div className="authority-icon"><ShieldCheck size={32} /></div>
                        <h3>Colaboración en conjunto</h3>
                        <p>Trabajamos de la mano del cliente en todo momento, con entregas incrementales que puedes evaluar en cada etapa.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Authority;
