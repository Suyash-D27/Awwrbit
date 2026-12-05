import { useEffect, useRef, useState } from 'react';
import './Team.css';

const teamMembers = [
  { id: 1, name: 'Ravi Katiyar', role: 'Sr. Designer', bio: 'Building beautiful and intuitive digital experiences. Passionate about design systems and web animation.', hair: 'curly', shirt: '#e4e4e7', beard: true },
  { id: 2, name: 'Ananya Verma', role: 'Design Systems Lead', bio: 'Architecting scalable component libraries and accessible visual languages for modern product teams.', hair: 'long', shirt: '#27272a' },
  { id: 3, name: 'Devansh Kulkarni', role: 'Frontend Architect', bio: 'Crafting 60fps interactive interfaces, spatial motion choreography, and resilient web applications.', hair: 'short', shirt: '#18181b', glasses: true },
  { id: 4, name: 'Meera Nair', role: 'Product Strategist', bio: 'Turning complex user workflows into clear, human-centered digital products that drive measurable impact.', hair: 'bun', shirt: '#3f3f46' },
  { id: 5, name: 'Kabir Malhotra', role: 'Creative Technologist', bio: 'Bridging generative motion, interactive shaders, and tactile micro-interactions across web platforms.', hair: 'short', shirt: '#27272a', beard: true },
];

function Portrait({ member }) {
  const hairBack = member.hair === 'long' ? <path d="M25 42 C23 68 27 86 35 90 L65 90 C73 86 77 68 75 42Z" fill="#18181b" /> : null;
  const hairFront = member.hair === 'curly'
    ? <g fill="#18181b"><circle cx="33" cy="31" r="8.5"/><circle cx="42" cy="24" r="9.5"/><circle cx="52" cy="22" r="10"/><circle cx="62" cy="25" r="9"/><circle cx="68" cy="33" r="8"/><circle cx="30" cy="40" r="6.5"/><circle cx="70" cy="41" r="6"/></g>
    : member.hair === 'bun'
      ? <><circle cx="50" cy="20" r="10" fill="#18181b"/><path d="M31 41 C31 24 69 24 69 41 C65 32 35 32 31 41Z" fill="#18181b"/></>
      : member.hair === 'short'
        ? <path d="M31 40 C31 23 69 23 69 40 C67 31 58 29 50 30 C42 29 33 31 31 40Z" fill="#18181b"/>
        : <path d="M30 42 C30 22 70 22 70 42 C66 32 54 31 45 34 C37 36 32 39 30 42Z" fill="#18181b"/>;

  return (
    <svg viewBox="0 0 100 100" className="team-portrait" aria-hidden="true">
      <defs><radialGradient id={`team-bg-${member.id}`} cx="50%" cy="38%" r="65%"><stop offset="0%" stopColor="#9ca3af"/><stop offset="100%" stopColor="#4b5563"/></radialGradient></defs>
      <rect width="100" height="100" fill={`url(#team-bg-${member.id})`}/>
      {hairBack}
      <path d="M16 98 C19 76 34 70 50 70 C66 70 81 76 84 98Z" fill={member.shirt}/>
      <path d="M41 70 L50 83 L59 70 L55 68 L50 76 L45 68Z" fill="#e5e7eb" opacity=".85"/>
      <rect x="44" y="57" width="12" height="15" rx="5" fill="#d4d4d8"/>
      <ellipse cx="50" cy="45" rx="16.5" ry="19.5" fill="#d4d4d8"/>
      {member.beard && <path d="M34 49 C34 61 42 66 50 66 C58 66 66 61 66 49 C64 55 58 58 50 58 C42 58 36 55 34 49Z" fill="#18181b" opacity=".72"/>}
      <circle cx="43" cy="45" r="1.8" fill="#111827"/><circle cx="57" cy="45" r="1.8" fill="#111827"/>
      <path d="M45 53 Q50 56.5 55 53" fill="none" stroke="#27272a" strokeWidth="1.6" strokeLinecap="round"/>
      {member.glasses && <g stroke="#18181b" strokeWidth="1.8" fill="rgba(255,255,255,.12)"><rect x="37" y="42" width="10" height="7" rx="2"/><rect x="53" y="42" width="10" height="7" rx="2"/><line x1="47" y1="45" x2="53" y2="45"/></g>}
      {hairFront}
    </svg>
  );
}

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}
function normalizeAngle(angle) {
  let a = (angle + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

export default function Team() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const targetIndexRef = useRef(0);
  const [modalMember, setModalMember] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let frame = 0;
    let orbitParams = { rx: 380, ry: 168, tiltDeg: -17 };
    let smoothProgress = 0;

    const resize = () => {
      const rect = stageRef.current.getBoundingClientRect();
      orbitParams = { rx: clamp(rect.width * .46, 160, 390), ry: clamp(rect.height * .26, 76, 174), tiltDeg: rect.width < 520 ? -12 : -17 };
    };

    const animate = () => {
      const targetProgress = targetIndexRef.current / (teamMembers.length - 1);
      smoothProgress += (targetProgress - smoothProgress) * .075;
      if (Math.abs(targetProgress - smoothProgress) < .0001) smoothProgress = targetProgress;

      const total = teamMembers.length;
      const stepAngle = Math.PI * 2 / total;
      const focusCenterTheta = Math.PI / 2;
      const focusHalfAngle = .56;
      const baseRotation = smoothProgress * stepAngle * (total - 1);
      const tilt = orbitParams.tiltDeg * Math.PI / 180;
      const cosTilt = Math.cos(tilt); const sinTilt = Math.sin(tilt);
      const isMobile = window.innerWidth < 640;
      const fullWidth = isMobile ? 292 : 340;
      const compactWidth = isMobile ? 146 : 168;
      let closest = 0; let closestDistance = Infinity;

      const states = teamMembers.map((_, index) => {
        const theta = focusCenterTheta + index * stepAngle - baseRotation;
        const deltaTheta = normalizeAngle(theta - focusCenterTheta);
        const distance = Math.abs(deltaTheta);
        if (distance < closestDistance) { closestDistance = distance; closest = index; }
        const ex = orbitParams.rx * Math.cos(theta); const ey = orbitParams.ry * Math.sin(theta);
        const x = ex * cosTilt - ey * sinTilt; const y = ex * sinTilt + ey * cosTilt;
        const depth = Math.sin(theta);
        return { theta, distance, x, y, depth, morph: Math.pow(clamp(1 - distance / focusHalfAngle, 0, 1), 2.2) };
      });

      states.forEach((state, index) => {
        const isWinner = index === closest;
        const rawMorph = isWinner ? state.morph : 0;
        const morph = 1 - Math.pow(1 - clamp(rawMorph, 0, 1), 3);
        const width = lerp(compactWidth, fullWidth, morph);
        const paddingY = lerp(12, isMobile ? 22 : 30, morph);
        const paddingX = lerp(14, 28, morph);
        const avatarSize = lerp(46, isMobile ? 80 : 92, morph);
        const normDepth = (state.depth + 1) / 2;
        const compactScale = lerp(.68, .90, normDepth);
        const scale = lerp(compactScale, 1, morph);
        const baseOpacity = lerp(.34, .88, smoothstep(-.85, .75, state.depth));
        const opacity = lerp(baseOpacity, 1, morph);
        const blur = (1 - morph) * (1 - smoothstep(-.85, .45, state.depth)) * 1.9;
        const card = cardRefs.current[index];
        if (!card) return;
        card.style.width = `${width.toFixed(1)}px`;
        card.style.padding = `${paddingY.toFixed(1)}px ${paddingX.toFixed(1)}px`;
        card.style.borderRadius = `${lerp(22, 28, morph).toFixed(1)}px`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > .08 ? `blur(${blur.toFixed(2)}px)` : 'none';
        card.style.zIndex = morph > .02 ? Math.round(50 + morph * 20) : Math.round(10 + normDepth * 30);
        card.style.transform = `translate3d(calc(-50% + ${state.x.toFixed(2)}px), calc(-50% + ${state.y.toFixed(2)}px), 0) scale(${scale.toFixed(3)}) rotate(${(Math.cos(state.theta) * (1 - morph) * 3).toFixed(2)}deg)`;
        card.querySelector('.team-avatar-ring').style.width = `${avatarSize}px`;
        card.querySelector('.team-avatar-ring').style.height = `${avatarSize}px`;
        card.querySelector('.team-card-name').style.fontSize = `${lerp(13, isMobile ? 22 : 25, morph).toFixed(1)}px`;
        card.querySelector('.team-card-role').style.fontSize = `${lerp(11, 14, morph).toFixed(1)}px`;
        const details = card.querySelector('.team-card-details');
        details.style.maxHeight = `${lerp(0, 280, morph).toFixed(1)}px`;
        details.style.opacity = morph > .05 ? '1' : '0';
        details.style.marginTop = `${lerp(0, 14, morph).toFixed(1)}px`;
        details.style.pointerEvents = morph > .72 ? 'auto' : 'none';
        card.classList.toggle('is-centered', morph > .72);
      });
      frame = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);

  const scrollToMember = (index) => {
    const nextIndex = clamp(index, 0, teamMembers.length - 1);
    activeIndexRef.current = nextIndex;
    targetIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
  };

  useEffect(() => {
    let wheelLocked = false;
    let unlockTimer = 0;
    let touchStartY = null;

    const goRelative = (direction) => {
      const current = activeIndexRef.current;
      const next = clamp(current + direction, 0, teamMembers.length - 1);
      if (next === current) return false;
      scrollToMember(next);
      return true;
    };

    const handleWheel = (event) => {
      if (!trackRef.current) return;
      if (Math.abs(event.deltaY) < 18 || wheelLocked) return;
      const direction = event.deltaY > 0 ? 1 : -1;
      if (goRelative(direction)) {
        event.preventDefault();
        wheelLocked = true;
        clearTimeout(unlockTimer);
        unlockTimer = window.setTimeout(() => { wheelLocked = false; }, 700);
      }
    };

    const handleTouchStart = (event) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (event) => {
      if (touchStartY == null) return;
      const endY = event.changedTouches[0]?.clientY;
      if (endY == null) return;
      const delta = touchStartY - endY;
      touchStartY = null;
      if (Math.abs(delta) > 44) goRelative(delta > 0 ? 1 : -1);
    };

    const track = trackRef.current;
    track.addEventListener('wheel', handleWheel, { passive: false });
    track.addEventListener('touchstart', handleTouchStart, { passive: true });
    track.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      clearTimeout(unlockTimer);
      track.removeEventListener('wheel', handleWheel);
      track.removeEventListener('touchstart', handleTouchStart);
      track.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const openModal = (member) => { setSent(false); setModalMember(member); };
  const closeModal = () => setModalMember(null);

  return (
    <section ref={trackRef} id="team-scroll-track" className="team-section" aria-labelledby="team-title">
      <div className="team-sticky">
        <div ref={stageRef} className="team-layout">
          <div className="team-copy">
            <p className="team-brand reveal-text">Awwrbit</p>
            <h2 id="team-title" className="reveal-text">Meet Our Team</h2>
            <p className="reveal-text reveal-text--muted">A multidisciplinary collective of designers and engineers crafting thoughtful digital products, design systems, and fluid web experiences.</p>
            <div className="team-progress" aria-label={`Team member ${activeIndex + 1} of ${teamMembers.length}`}>
              {teamMembers.map((member, index) => <button key={member.id} type="button" className={index === activeIndex ? 'active' : ''} onClick={() => scrollToMember(index)} aria-label={`View ${member.name}`} />)}
            </div>
            <div className="team-navigation" aria-label="Team navigation">
              <button type="button" onClick={() => scrollToMember(activeIndexRef.current - 1)} disabled={activeIndex === 0} aria-label="Previous team member">←</button>
              <span>{String(activeIndex + 1).padStart(2, '0')} / {String(teamMembers.length).padStart(2, '0')}</span>
              <button type="button" onClick={() => scrollToMember(activeIndexRef.current + 1)} disabled={activeIndex === teamMembers.length - 1} aria-label="Next team member">→</button>
            </div>
          </div>
          <div className="team-orbit-stage">
            <svg className="team-orbit-ring" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <g transform="translate(400 300) rotate(-17)">
                <ellipse cx="0" cy="0" rx="355" ry="155" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.5"/>
                <ellipse cx="0" cy="0" rx="372" ry="164" fill="none" stroke="rgba(255,255,255,.055)" strokeWidth="1" strokeDasharray="3 8"/>
                <ellipse cx="0" cy="0" rx="338" ry="146" fill="none" stroke="rgba(255,255,255,.045)" strokeWidth="1"/>
              </g>
            </svg>
            <div className="team-cards-layer">
              {teamMembers.map((member, index) => (
                <article key={member.id} ref={(node) => { cardRefs.current[index] = node; }} className="team-orbit-card" role="button" tabIndex="0"
                  aria-label={`${member.name} - ${member.role}`}
                  onClick={() => index === activeIndex ? openModal(member) : scrollToMember(index)}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); index === activeIndex ? openModal(member) : scrollToMember(index); } }}>
                  <div className="team-avatar-ring"><div className="team-avatar-inner"><Portrait member={member}/></div></div>
                  <div className="team-card-header"><h3 className="team-card-name reveal-text">{member.name}</h3><p className="team-card-role reveal-text reveal-text--muted">{member.role}</p></div>
                  <div className="team-card-details">
                    <p className="reveal-text reveal-text--muted">{member.bio}</p>
                    <div className="team-card-divider"/>
                    <div className="team-socials">
                      <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" onClick={(event) => event.stopPropagation()}>GH</a>
                      <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" onClick={(event) => event.stopPropagation()}>in</a>
                      <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" onClick={(event) => event.stopPropagation()}>X</a>
                    </div>
                    <button type="button" className="team-contact" onClick={(event) => { event.stopPropagation(); openModal(member); }}>Contact Me <span>↗</span></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {modalMember && (
        <div className="team-modal" role="dialog" aria-modal="true" aria-labelledby="team-modal-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div className="team-modal-card">
            <button type="button" className="team-modal-close" onClick={closeModal} aria-label="Close">×</button>
            <div className="team-modal-person"><div className="team-modal-avatar"><Portrait member={modalMember}/></div><div><h3 id="team-modal-title">{modalMember.name}</h3><p>{modalMember.role}</p></div></div>
            {sent ? <div className="team-modal-success"><span>✓</span><h3>Message Sent</h3><p>Your note has been sent directly to {modalMember.name}.</p><button type="button" className="team-contact" onClick={closeModal}>Done</button></div> :
              <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
                <label>Your Name<input required name="name" placeholder="Alex Morgan"/></label>
                <label>Email Address<input required type="email" name="email" placeholder="alex@company.com"/></label>
                <label>Message<textarea required name="message" rows="3" placeholder="Let's collaborate on a project..."/></label>
                <button type="submit" className="team-contact">Send Message <span>↗</span></button>
              </form>}
          </div>
        </div>
      )}
    </section>
  );
}
