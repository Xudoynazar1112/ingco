import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { HudCrosshairs } from '../HudCrosshairs';

gsap.registerPlugin(ScrollTrigger);

const STORY_CARDS = [
  {
    num: '01',
    slug: 'elektr-asboblar',
    titleUz: 'BURG‘ULASH',
    titleRu: 'СВЕРЛЕНИЕ',
    titleEn: 'DRILLING',
    subUz: '800W SDS-Plus perforatorlar va 20V brushless drellar',
    subRu: 'Перфораторы SDS-Plus 800Вт и бесщеточные дрели 20В',
    subEn: '800W SDS-Plus rotary hammers & 20V brushless drills',
    spec: '2.5J / 55 NM',
    image: '/assets/figma/1639d52650c4de0b.png',
  },
  {
    num: '02',
    slug: 'elektr-asboblar',
    titleUz: 'SILLIQLASH',
    titleRu: 'ШЛИФОВКА',
    titleEn: 'GRINDING',
    subUz: 'Yuqori aylanishli akkumulyatorli burchakli bolgarkalar',
    subRu: 'Аккумуляторные угловые шлифовальные машины 20В',
    subEn: 'High-RPM cordless angle grinders for steel & stone',
    spec: '8500 RPM / 115 MM',
    image: '/assets/figma/4d5ae74252376d5f.png',
  },
  {
    num: '03',
    slug: 'sarf-materiallari',
    titleUz: 'KESISH',
    titleRu: 'РЕЗКА',
    titleEn: 'CUTTING',
    subUz: 'Metall, beton va yog‘och uchun sanoat disklari',
    subRu: 'Промышленные диски по металлу, бетону и дереву',
    subEn: 'Industrial ultra-thin discs for metal, concrete & wood',
    spec: '1.2 MM ULTRA-THIN',
    image: '/assets/figma/6e05ef3c0f2b55b4.png',
  },
  {
    num: '04',
    slug: 'olchov-asboblari',
    titleUz: 'O‘LCHASH',
    titleRu: 'ИЗМЕРЕНИЯ',
    titleEn: 'LASER LEVEL',
    subUz: '360° yashil nurli 3D lazerli nivelirlar (±1.5 mm aniqlik)',
    subRu: '3D лазерные уровни с зелёным лучом 360°',
    subEn: '360° green-beam 3D laser levels (±1.5mm precision)',
    spec: '30M RANGE / ±1.5MM',
    image: '/assets/figma/d20d73a4fbc6d894.png',
  },
];

export const HorizontalScrollySection: React.FC = () => {
  const { language } = useAppStore();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const wrapper = wrapperRef.current;
      if (!track || !wrapper || window.innerWidth < 1024) return;

      const scrollDist = track.scrollWidth - wrapper.clientWidth;
      if (scrollDist <= 0) return;

      gsap.to(track, {
        x: -scrollDist,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          scrub: 0.8,
          end: () => `+=${scrollDist}`,
          invalidateOnRefresh: true,
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={wrapperRef}
      className="relative z-20 overflow-hidden py-12 lg:py-20 border-y border-[var(--border-hud)] bg-[var(--bg-primary)]/95"
    >
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 mb-6 flex items-end justify-between">
        <div>
          <p className="font-mono-tech text-[11px] text-[#FDB913] uppercase">
            // INDUSTRIAL DISCIPLINES
          </p>
          <h2 className="font-display font-bold text-[26px] lg:text-[40px] uppercase text-[var(--text-primary)]">
            {language === 'ru'
              ? 'Сила в каждой задаче'
              : language === 'en'
                ? 'Built for every task'
                : 'Har bir vazifa uchun kuch'}
          </h2>
        </div>
        <span className="hidden lg:inline-block font-mono-tech text-[11px] text-[var(--text-muted)]">
          SCROLL TO EXPLORE →
        </span>
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 lg:gap-6 px-4 lg:px-6 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory"
      >
        {STORY_CARDS.map((card) => (
          <Link
            key={card.num}
            to={`/products?category=${card.slug}`}
            className="snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-[440px] hud-surface hover:border-[#FDB913]/60 rounded-[18px] p-5 lg:p-7 relative overflow-hidden flex flex-col justify-between min-h-[300px] lg:min-h-[360px] group transition-colors"
          >
            <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
            <div className="absolute -right-8 -bottom-8 w-[180px] h-[180px] rounded-full bg-[#FDB913]/10 blur-[60px] group-hover:bg-[#FDB913]/25 transition-colors pointer-events-none" />

            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[12px] font-bold text-[#FDB913]">
                {card.num} / INGCO
              </span>
              <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded hud-muted text-[var(--text-muted)]">
                {card.spec}
              </span>
            </div>

            <div className="my-4 h-[130px] lg:h-[160px] flex items-center justify-center">
              <img
                src={card.image}
                alt={card.titleUz}
                className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-[24px] lg:text-[30px] text-[var(--text-primary)] uppercase">
                  {language === 'ru' ? card.titleRu : language === 'en' ? card.titleEn : card.titleUz}
                </h3>
                <p className="text-[12px] lg:text-[13px] text-[var(--text-muted)] mt-1">
                  {language === 'ru' ? card.subRu : language === 'en' ? card.subEn : card.subUz}
                </p>
              </div>
              <div className="size-10 rounded-[10px] bg-[#FDB913] text-[#0F1115] flex items-center justify-center shrink-0">
                <ArrowUpRight className="size-5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
