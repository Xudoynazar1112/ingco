import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import type { Swiper as Slider } from 'swiper';
import 'swiper/css';
import { t } from '../lib/i18n';
import type { Category, Language } from '../types';

const labels = {
  uz: ['Oldingi toifa', 'Keyingi toifa'],
  ru: ['Предыдущая категория', 'Следующая категория'],
  en: ['Previous category', 'Next category'],
};

export function HeroCarousel({ language, categories }: { language: Language; categories: Category[] }) {
  const slides = categories.filter(category => category.image_url);
  const multiple = slides.length > 1;
  const [slider, setSlider] = useState<Slider>();
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [focused, setFocused] = useState(false);
  const [prev, next] = labels[language];
  const title = (category?: Category) => category
    ? language === 'ru' ? category.name_ru : category.name_uz
    : t(language, 'toolsCatalog');

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(query.matches);
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!slider || slider.destroyed || !multiple) return;
    const sync = () => {
      if (reduced || focused || document.hidden) slider.autoplay.stop();
      else if (!slider.autoplay.running) slider.autoplay.start();
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [slider, multiple, reduced, focused]);

  return (
    <section className="showcase" aria-label={t(language, 'toolsCatalog')}>
      <Swiper
        key={slides.map(category => category.id).join('-')}
        modules={[Autoplay]}
        loop={multiple}
        speed={reduced ? 0 : 300}
        autoplay={multiple && { delay: 3000, disableOnInteraction: false }}
        onSwiper={instance => { setSlider(instance); setActive(instance.realIndex); }}
        onRealIndexChange={instance => setActive(instance.realIndex)}
      >
        {(slides.length ? slides : [undefined]).map((category, index) => (
          <SwiperSlide key={category?.id ?? 'catalog'} inert={index !== active}>
            {category && <img src={category.image_url} alt="" fetchPriority={index === 0 ? 'high' : 'auto'} />}
            <div className="showcase-copy">
              <h1>{title(category)}</h1>
              <Link className="store-btn" to={category ? '/products?category=' + encodeURIComponent(category.slug) : '/catalog'}
                onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))}
                onBlur={() => setFocused(false)}>
                {t(language, 'openCatalog')} <ArrowRight size={18} />
              </Link>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      {multiple && (
        <div className="slide-controls">
          <button type="button" aria-label={prev} onClick={() => slider?.slidePrev()} />
          <div className="slide-dots">
            {slides.map((category, index) => (
              <button type="button" key={category.id} aria-label={title(category)} aria-current={index === active}
                onClick={() => slider?.slideToLoop(index)} />
            ))}
          </div>
          <button type="button" aria-label={next} onClick={() => slider?.slideNext()} />
        </div>
      )}
    </section>
  );
}
