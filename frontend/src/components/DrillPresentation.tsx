import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { drillIllustration, featuredDrill } from '../lib/workshop';
import { useAppStore } from '../store/useAppStore';
import type { Language, Product } from '../types';

const content = {
  uz: { title: '20V drel-shurupovyort', overview: 'Umumiy ko‘rinish', chuck: 'Patron', battery: 'Batareya', torque: 'Maks. aylanish momenti', capacity: 'Patron sig‘imi', voltage: 'Kuchlanish', illustration: 'Mahsulot illyustratsiyasi', source: 'INGCO ma’lumoti', intro: 'Burg‘ulash va vint burash uchun akkumulyatorli asbob.' },
  ru: { title: 'Дрель-шуруповёрт 20 В', overview: 'Общий вид', chuck: 'Патрон', battery: 'Аккумулятор', torque: 'Макс. крутящий момент', capacity: 'Диапазон зажима', voltage: 'Напряжение', illustration: 'Иллюстрация товара', source: 'Данные INGCO', intro: 'Аккумуляторный инструмент для сверления и работы с крепежом.' },
  en: { title: '20V drill driver', overview: 'Overview', chuck: 'Chuck', battery: 'Battery', torque: 'Max torque', capacity: 'Chuck capacity', voltage: 'Voltage', illustration: 'Product illustration', source: 'INGCO specifications', intro: 'A cordless tool for drilling and driving screws.' },
};

const drillPhoto = '/assets/products/cdli20051.jpg';

export function DrillPresentation({ language }: { language: Language }) {
  const text = content[language];
  const [view, setView] = useState(0);
  const addToCart = useAppStore((state) => state.addToCart);
  const inCart = useAppStore((state) => state.cart.some(({ product }) => product.slug === featuredDrill));
  const product = useQuery({
    queryKey: ['product', featuredDrill],
    queryFn: () => apiFetch<Product>('/catalog/products/' + featuredDrill + '/'),
  });
  const torque = product.data?.specs?.find((spec) => spec.label_uz === 'Maks. aylanish momenti');
  const item = product.data;
  const views = [
    { name: text.overview, label: text.torque, value: torque?.value ?? '45 Nm' },
    { name: text.chuck, label: text.capacity, value: '0.8–10 mm' },
    { name: text.battery, label: text.voltage, value: product.data?.voltage || '20V' },
  ];

  return (
    <section className="drill-presentation" data-view={view} aria-labelledby="featured-drill">
      <div className="drill-copy">
        <p className="drill-code"><span aria-hidden="true" />INGCO / CDLI20051</p>
        <h1 id="featured-drill">{text.title}</h1>
        <p className="drill-intro">{text.intro}</p>
        {item && (
          <div className="drill-price">
            <strong>{formatPrice(item.price, language)}</strong>
            {item.old_price != null && Number(item.old_price) > Number(item.price) && <del>{formatPrice(item.old_price, language)}</del>}
          </div>
        )}
        <div className="drill-actions">
          {item ? inCart ? (
            <Link className="store-btn" to="/cart"><Check size={17} />{t(language, 'addedToCart')}</Link>
          ) : (
            <button type="button" className="store-btn drill-buy" disabled={!item.in_stock} onClick={() => addToCart(item)}>
              <ShoppingBag size={17} />{t(language, item.in_stock ? 'addToCart' : 'outOfStock')}
            </button>
          ) : <Link className="store-btn" to="/catalog">{t(language, 'openCatalog')} <ArrowRight size={17} /></Link>}
          <Link className="drill-product-link" to={'/product/' + featuredDrill}>{t(language, 'details')} <ArrowRight size={16} /></Link>
        </div>
      </div>
      <figure className="drill-gallery">
        <div className="drill-art">
          {view === 0 ? (
            <div className="drill-photo"><img src={drillPhoto} width="500" height="517" alt={text.title} fetchPriority="high" /></div>
          ) : (
            <><img src={drillIllustration} width="480" height="420" alt={text.illustration} /><span className="drill-illustration-label">{text.illustration}</span></>
          )}
        </div>
        <figcaption className="drill-spec">
          <span>{views[view].label}</span>
          <strong>{views[view].value}</strong>
          <a href="https://sg-www.ingco.com/mu/product/cordless-drill/CDLI20051" target="_blank" rel="noreferrer">{text.source}</a>
        </figcaption>
      </figure>
      <div className="drill-views" role="group" aria-label={t(language, 'specs')}>
        {views.map((detail, index) => (
          <button type="button" key={detail.name} aria-pressed={view === index} onClick={() => setView(index)}>{detail.name}</button>
        ))}
      </div>
    </section>
  );
}
