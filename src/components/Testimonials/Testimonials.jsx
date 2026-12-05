import { Fragment, useEffect, useRef, useState } from 'react';
import testimonials from './testimonialData';
import './Testimonials.css';

const REEL_INTERVAL = 3600;

function AnimatedQuote({ text }) {
  let characterIndex = 0;
  return (
    <p className="testimonials-quote" aria-label={text}>
      {text.split(' ').map((word, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          <span className="testimonials-word">
            {Array.from(word).map((character) => {
              const index = characterIndex++;
              return (
                <span
                  className="testimonials-character"
                  key={`${index}-${character}`}
                  style={{ '--character-index': index }}
                >
                  {character}
                </span>
              );
            })}
          </span>
          {wordIndex < text.split(' ').length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </p>
  );
}

function OuterColumn({ direction, activeId, onSelect }) {
  return (
    <div className={`testimonials-reel-column testimonials-reel-column--${direction}`}>
      <div className="testimonials-reel-window">
        <div className="testimonials-reel-track">
          {[0, 1].map(copy => (
            <div className="testimonials-reel-group" key={`${direction}-${copy}`}>
              {testimonials.map(client => (
                <button
                  type="button"
                  className="testimonials-portrait"
                  key={`${direction}-${copy}-${client.id}`}
                  aria-label={`Read ${client.name}'s testimonial`}
                  aria-pressed={client.id === activeId}
                  onClick={() => onSelect(client.id)}
                >
                  <img src={client.profileImage} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const sectionRef = useRef(null);
  const portraitRef = useRef(null);
  const activeIndexRef = useRef(0);
  const pendingRebaseRef = useRef(false);
  const rebaseFrameRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [quoteClient, setQuoteClient] = useState(testimonials[0]);
  const [identityVisible, setIdentityVisible] = useState(true);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pitch, setPitch] = useState(176);
  const [trackPosition, setTrackPosition] = useState(6);
  const [rebasing, setRebasing] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const activeClient = testimonials[activeIndex];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const portrait = portraitRef.current;
    if (!portrait) return undefined;
    const updatePitch = () => {
      const gap = Number.parseFloat(getComputedStyle(portrait.parentElement).rowGap) || 0;
      setPitch(portrait.getBoundingClientRect().height + gap);
    };
    updatePitch();
    const observer = new ResizeObserver(updatePitch);
    observer.observe(portrait);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.cancelAnimationFrame(rebaseFrameRef.current), []);

  useEffect(() => {
    if (reducedMotion || paused || !visible) return undefined;
    const interval = window.setInterval(() => {
      const current = activeIndexRef.current;
      const next = (current + 1) % testimonials.length;
      activeIndexRef.current = next;
      setActiveIndex(next);
      if (next === 0) {
        pendingRebaseRef.current = true;
        setTrackPosition(position => position >= 18 ? 18 : position + 1);
      } else {
        setTrackPosition(position => position + 1);
      }
    }, REEL_INTERVAL);
    return () => window.clearInterval(interval);
  }, [paused, reducedMotion, visible]);

  useEffect(() => {
    if (quoteClient.id === activeClient.id) {
      setIdentityVisible(true);
      return undefined;
    }
    if (reducedMotion) {
      setQuoteClient(activeClient);
      setIdentityVisible(true);
      return undefined;
    }
    setIdentityVisible(false);
    const fadeTimer = window.setTimeout(() => setQuoteClient(activeClient), 180);
    const quoteLength = Array.from(activeClient.testimonial).length;
    const identityTimer = window.setTimeout(() => setIdentityVisible(true), 180 + quoteLength * 11 + 260);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(identityTimer);
    };
  }, [activeClient, quoteClient.id, reducedMotion]);

  const selectClient = (clientId) => {
    const nextIndex = testimonials.findIndex(client => client.id === clientId);
    if (nextIndex < 0 || nextIndex === activeIndexRef.current) return;
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    pendingRebaseRef.current = false;
    setTrackPosition(6 + nextIndex);
  };

  const handleMiddleTransitionEnd = event => {
    if (event.propertyName !== 'transform' || !pendingRebaseRef.current) return;
    pendingRebaseRef.current = false;
    setRebasing(true);
    setTrackPosition(6);
    rebaseFrameRef.current = window.requestAnimationFrame(() => setRebasing(false));
  };

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className={`testimonials-section${visible ? ' testimonials-section--visible' : ''}`}
      aria-labelledby="testimonials-title"
    >
      <div className="testimonials-heading">
        <p className="testimonials-label reveal-text reveal-text--muted">WHAT OUR CLIENTS SAY</p>
        <h2 id="testimonials-title" className="reveal-text">What People Are Saying</h2>
        <p className="testimonials-subtitle reveal-text reveal-text--muted">
          Real experiences, genuine connections, and stories behind every successful collaboration.
        </p>
      </div>

      <div className="testimonials-content">
        <div
          className="testimonials-reel"
          role="group"
          aria-label="Client portraits"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
          }}
        >
          <OuterColumn direction="left" activeId={activeClient.id} onSelect={selectClient} />

          <div
            className={`testimonials-reel-column testimonials-reel-column--middle${rebasing ? ' testimonials-reel-column--rebasing' : ''}`}
            style={{ '--reel-offset': `${-(trackPosition - 1) * pitch}px` }}
          >
            <div className="testimonials-reel-window">
              <div className="testimonials-reel-track" onTransitionEnd={handleMiddleTransitionEnd}>
                {[0, 1, 2, 3].map(copy => (
                  testimonials.map((client, clientIndex) => {
                    const index = copy * testimonials.length + clientIndex;
                    const featured = index === trackPosition;
                    return (
                      <button
                        type="button"
                        className={`testimonials-portrait${featured ? ' testimonials-portrait--active' : ''}`}
                        key={`middle-${copy}-${client.id}`}
                        ref={index === 0 ? portraitRef : undefined}
                        aria-label={`Read ${client.name}'s testimonial`}
                        aria-pressed={featured}
                        onClick={() => selectClient(client.id)}
                      >
                        <img src={client.profileImage} alt="" loading="lazy" />
                      </button>
                    );
                  })
                ))}
              </div>
            </div>
          </div>

          <OuterColumn direction="right" activeId={activeClient.id} onSelect={selectClient} />
        </div>

        <article className="testimonials-copy" aria-live="polite" aria-label={`Testimonial from ${quoteClient.name}`}>
          <span className="testimonials-quotation-mark" aria-hidden="true">“</span>
          <div className="testimonials-quote-wrap" key={quoteClient.id}>
            <AnimatedQuote text={quoteClient.testimonial} />
          </div>
          <div className={`testimonials-client${identityVisible ? ' testimonials-client--visible' : ''}`}>
            <h3>{quoteClient.name}</h3>
            <p>{quoteClient.designation}<span aria-hidden="true"> · </span>{quoteClient.company}</p>
            <span className="testimonials-project">{quoteClient.projectType}</span>
          </div>
        </article>
      </div>
    </section>
  );
}
