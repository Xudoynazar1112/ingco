import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Box, RotateCw } from 'lucide-react';
import type { Language } from '../../types';
import type { HeroScene } from './storeHeroScene';

const labels = {
  uz: { open: '3D ko‘rish', rotate: 'Aylantirish', loading: '3D yuklanmoqda', cancel: 'Yuklashni bekor qilish', failed: '3D ochilmadi', retry: 'Qayta urinish' },
  ru: { open: 'Смотреть в 3D', rotate: 'Повернуть', loading: 'Загрузка 3D', cancel: 'Отменить загрузку', failed: '3D недоступно', retry: 'Повторить' },
  en: { open: 'View in 3D', rotate: 'Rotate', loading: 'Loading 3D', cancel: 'Cancel loading', failed: '3D unavailable', retry: 'Retry' },
};

export function StoreHeroModel({ industrial, language, children, autoOpen = false }: { industrial: boolean; language: Language; children: ReactNode; autoOpen?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef({ yaw: 0, pitch: 0 });
  const drag = useRef<{ id: number; x: number; y: number; yaw: number; active: boolean } | null>(null);
  const requestDraw = useRef<() => void>(() => {});
  const [started, setStarted] = useState(autoOpen);
  const [status, setStatus] = useState<'poster' | 'loading' | 'ready' | 'error'>('poster');
  const text = labels[language];

  useEffect(() => {
    const element = stage.current;
    if (autoOpen || !element || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia(industrial
      ? '(prefers-reduced-motion: no-preference)'
      : '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!motion.matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setStarted(true);
      observer.disconnect();
    }, { threshold: 0.18 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [autoOpen, industrial]);

  useEffect(() => {
    const element = stage.current;
    const surface = canvas.current;
    if (!started || !element || !surface) return;

    const abort = new AbortController();
    const experience = element.closest<HTMLElement>('[data-shop-experience]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene: HeroScene | undefined;
    let frame = 0;
    let visible = true;
    const baseRotation = industrial ? -1.15 : 0.95;
    let yaw = industrial ? -2.05 : 1.7;
    let pitch = 0;
    let progress = 0;
    let experienceProgress = Number(experience?.style.getPropertyValue('--experience-progress')) || 0;

    function onExperienceView(event: Event) {
      if (!(event instanceof CustomEvent) || typeof event.detail !== 'number') return;
      experienceProgress = event.detail;
      schedule();
    }

    const draw = () => {
      frame = 0;
      if (!scene || !visible || document.hidden) return;
      const rect = element.getBoundingClientRect();
      const reduced = reducedMotion.matches;
      const distance = (window.innerHeight * 0.6 - rect.top) / Math.max(1, rect.height);
      const travelled = autoOpen ? 0 : experience ? experienceProgress : reduced ? 0 : Math.max(0, Math.min(1, distance));
      const nextYaw = baseRotation + controls.current.yaw + travelled * (industrial ? Math.PI * 1.85 : -1.8);
      const nextPitch = reduced ? 0 : controls.current.pitch;
      const damping = reduced ? 1 : 0.2;
      yaw += (nextYaw - yaw) * damping;
      pitch += (nextPitch - pitch) * damping;
      progress += (travelled - progress) * damping;
      scene.render(yaw, pitch, progress);
      if (Math.abs(nextYaw - yaw) + Math.abs(nextPitch - pitch) + Math.abs(travelled - progress) > 0.003) schedule();
    };

    function schedule() {
      if (!frame && scene && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    const resize = () => {
      const { clientWidth, clientHeight } = element;
      if (!scene || !clientWidth || !clientHeight) return;
      scene.resize(clientWidth, clientHeight);
      schedule();
    };
    const visibility = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }) : null;
    const sizes = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    function onContextLost() {
      abort.abort();
      setStatus('error');
      setStarted(false);
    }

    setStatus('loading');
    const timeout = window.setTimeout(onContextLost, 14000);
    requestDraw.current = schedule;
    surface.addEventListener('webglcontextlost', onContextLost);
    import('./storeHeroScene')
      .then((module) => {
        if (abort.signal.aborted) return;
        return module.createHeroScene(surface, industrial, abort.signal);
      })
      .then((loaded) => {
        window.clearTimeout(timeout);
        if (!loaded) return;
        if (abort.signal.aborted) {
          loaded.dispose();
          return;
        }
        scene = loaded;
        const { clientWidth, clientHeight } = element;
        if (clientWidth && clientHeight) scene.resize(clientWidth, clientHeight);
        if (reducedMotion.matches) yaw = baseRotation;
        scene.render(yaw, 0, 0);
        setStatus('ready');
        visibility?.observe(element);
        sizes?.observe(element);
        schedule();
      })
      .catch(() => {
        window.clearTimeout(timeout);
        if (abort.signal.aborted) return;
        setStatus('error');
        setStarted(false);
      });

    experience?.addEventListener('experience-view', onExperienceView);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', schedule);
    return () => {
      abort.abort();
      window.clearTimeout(timeout);
      cancelAnimationFrame(frame);
      scene?.dispose();
      visibility?.disconnect();
      sizes?.disconnect();
      experience?.removeEventListener('experience-view', onExperienceView);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', schedule);
      reducedMotion.removeEventListener('change', schedule);
      surface.removeEventListener('webglcontextlost', onContextLost);
      requestDraw.current = () => {};
    };
  }, [autoOpen, industrial, started]);

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (current?.id === event.pointerId) {
      const distance = event.clientX - current.x;
      if (!current.active) {
        if (Math.abs(distance) < 8 || Math.abs(distance) < Math.abs(event.clientY - current.y)) return;
        current.active = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      controls.current.yaw = current.yaw + distance * 0.012;
    } else if (event.pointerType === 'mouse') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      controls.current.pitch = (0.5 - (event.clientY - bounds.top) / bounds.height) * 0.35;
    }
    requestDraw.current();
  }

  function endDrag() {
    drag.current = null;
    controls.current.pitch = 0;
    requestDraw.current();
  }

  return (
    <div className="hero-object" ref={stage} data-scene={status}>
      <div className="hero-poster">{children}</div>
      {started && (
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: controls.current.yaw, active: false };
          }}
          onPointerMove={move}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => { if (!drag.current?.active) endDrag(); }}
          onLostPointerCapture={endDrag}
        />
      )}
      <button
        type="button"
        className="scene-control"
        aria-label={status === 'loading' ? text.cancel : undefined}
        onClick={() => {
          if (status === 'loading') {
            setStarted(false);
            setStatus('poster');
          } else if (status === 'ready' || status === 'error') {
            controls.current.yaw += Math.PI / 3;
            requestDraw.current();
            if (status === 'error') stage.current?.style.setProperty('--poster-angle', `${Math.sin(controls.current.yaw) * 24}deg`);
          } else {
            setStarted(true);
          }
        }}
      >
        {status === 'ready' || status === 'error' ? <RotateCw size={16} /> : <Box size={16} />}
        {status === 'ready' || status === 'error' ? text.rotate : status === 'loading' ? text.loading : text.open}
      </button>
      {status === 'error' && <span className="scene-message"><span role="status">{text.failed}</span><button type="button" onClick={() => setStarted(true)}>{text.retry}</button></span>}
    </div>
  );
}
