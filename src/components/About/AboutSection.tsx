import { DESTINATIONS } from '../../data/dialogue';
import { useRideStore } from '../../store/rideStore';

const REFERENCES = [
  {
    label: "Seyi Olusanya's Danfo typeface story (BellaNaija)",
    url: 'https://www.bellanaija.com/?p=1658021',
  },
  {
    label: 'Danfo Typeface — Afrotype',
    url: 'https://github.com/Afrotype/Danfo',
  },
  {
    label: 'This Is Lagos — Dennis Osadebe (PRINT Mag)',
    url: 'https://www.printmag.com/type-tuesday/this-is-lagos-turns-the-citys-hand-painted-typography-into-monumental-public-art/',
  },
  {
    label: 'Vehicle Art of West Africa (OkayAfrica)',
    url: 'https://www.okayafrica.com/vehicle-art-of-west-africa/',
  },
  {
    label: "Bruno Simon's 3D Portfolio (Awwwards)",
    url: 'https://www.awwwards.com/sites/brunos-portfolio',
  },
  {
    label: 'Scroll-Driven 3D World (Codrops)',
    url: 'https://tympanus.net/codrops/2026/04/28/more-than-a-portfolio-building-a-scroll-driven-3d-world-with-something-to-say/',
  },
  {
    label: 'Lusion Case Study (Awwwards)',
    url: 'https://www.awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html',
  },
  {
    label: 'Music: "Kumasi Groove" by Kevin MacLeod (incompetech.com) · CC BY 4.0',
    url: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100180',
  },
];

export function AboutSection() {
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const replayRide = useRideStore((s) => s.replayRide);

  const destName = selectedDestination ? DESTINATIONS[selectedDestination].name : 'Port Harcourt';

  return (
    <section className="about-scroll-section" aria-label="About The Conductor">
      <div className="about-scroll-inner">
        <div className="about-scroll-header">
          <span className="about-kicker">Websites Nobody Asked For · Episode 2</span>
          <h2 className="about-scroll-title">ABOUT THE CONDUCTOR</h2>
          <p className="about-scroll-arrived">
            You dropped at <strong>{destName}</strong>. Created by{' '}
            <strong>Lolia (The Lazy Perfectionist)</strong>.
          </p>
        </div>

        <div className="about-scroll-body">
          <div className="about-scroll-block">
            <h3>What This Project Is</h3>
            <p>
              <strong>The Conductor</strong> is an experimental, scroll-driven 3D storytelling
              experience set aboard a commercial bus in Port Harcourt, Nigeria—travelling from
              Eleme/Oil Mill through Eliozu and Rumokoro to Choba. Rather than a conventional
              portfolio or landing page, the ride uses 3D space, camera choreography, sound, and
              expressive typography to tell an everyday story.
            </p>
          </div>

          <div className="about-scroll-block">
            <h3>The Inspiration</h3>
            <p>
              Inspired by the real-life theatre of riding public transport in Port Harcourt, the
              experience treats the bus conductor as a world-class performer—confident, dramatic,
              and completely in command of his bus—while you, the passenger, navigate fares,
              change, fellow commuters, and calling your stop on time.
            </p>
          </div>

          <div className="about-scroll-block">
            <h3>References &amp; Credits</h3>
            <ul className="about-scroll-links">
              {REFERENCES.map((ref) => (
                <li key={ref.url}>
                  <a href={ref.url} target="_blank" rel="noreferrer">
                    {ref.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="about-scroll-tech">
              Built with React, TypeScript, Three.js (React Three Fiber &amp; Drei), GSAP
              ScrollTrigger, Zustand, Howler.js, Danfo, and Archivo. Bus &amp; route environments
              use procedural PBR materials; character stand-ins and audio placeholders remain
              labelled ahead of final Blender &amp; voice assets.
            </p>
          </div>
        </div>

        <div className="about-scroll-footer">
          <div className="about-social-links" aria-label="Creator social links">
            <a href="https://www.tiktok.com/@loliaemilia" target="_blank" rel="noreferrer">
              TikTok · @loliaemilia
            </a>
            <a href="https://www.instagram.com/_lolia.emilia/" target="_blank" rel="noreferrer">
              Instagram · @_lolia.emilia
            </a>
          </div>
          <p className="about-scroll-prompt">Want to take the bus again?</p>
          <button
            type="button"
            className="action-btn"
            onClick={() => {
              replayRide();
              window.dispatchEvent(new CustomEvent('conductor:jump-moment', { detail: 1 }));
            }}
          >
            Replay Simulation
          </button>
        </div>
      </div>
    </section>
  );
}
