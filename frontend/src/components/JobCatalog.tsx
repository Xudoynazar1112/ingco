import { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import { ArrowRight, BrickWall, Drill, Scale, Search, SlidersHorizontal, X, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { jobIds, jobMatch, jobName, matchValue, type Job, type MatchReason } from '../lib/workshop';
import { HeroCarousel } from './HeroCarousel';
import { FilterModal, type FilterValues } from './FilterModal';
import { ProductCard } from './ProductCard';
import { StorefrontCategories, StorefrontServices, useHomeCatalog } from './StorefrontSections';
import type { Language, Product } from '../types';

const copy = {
  uz: {
    title: 'Qanday ish qilmoqchisiz?', intro: 'Vazifani tanlang va unga mos asboblarni ko‘ring.',
    all: 'Barcha asboblar', pick: 'Solishtirishga qo‘shish', unpick: 'Solishtirishdan olish',
    compare: 'Solishtirish', hint: 'Solishtirish uchun ikkita modelni tanlang.',
    loadFail: 'Mahsulot ma’lumotlari yuklanmadi.', retry: 'Qayta urinish', close: 'Yopish', more: 'Yana ko‘rsatish',
    reason: {
      concrete: 'SDS-Plus zarbali burg‘ulash. Betonda {value} gacha.',
      driver: 'Drel-shurupovyort. Vint burash uchun aylanish momenti {value} gacha.',
      grinder: '{value} diskli bolgarka. Metall kesishga mos disk bilan ishlatiladi.',
      metal: 'Metall kesish uchun {value} disklar to‘plami.',
    },
  },
  ru: {
    title: 'Что вы хотите сделать?', intro: 'Выберите задачу и посмотрите подходящие инструменты.',
    all: 'Все инструменты', pick: 'Добавить к сравнению', unpick: 'Убрать из сравнения',
    compare: 'Сравнить', hint: 'Выберите две модели для сравнения.',
    loadFail: 'Не удалось загрузить данные о товарах.', retry: 'Повторить', close: 'Закрыть', more: 'Показать ещё',
    reason: {
      concrete: 'Ударное сверление SDS-Plus. До {value} в бетоне.',
      driver: 'Дрель-шуруповёрт с крутящим моментом до {value}.',
      grinder: 'УШМ под диск {value}. Для металла используйте подходящий отрезной диск.',
      metal: 'Набор отрезных дисков по металлу диаметром {value}.',
    },
  },
  en: {
    title: 'What are you working on?', intro: 'Choose a job to find suitable tools.',
    all: 'All tools', pick: 'Add to comparison', unpick: 'Remove from comparison',
    compare: 'Compare', hint: 'Select two models to compare.',
    loadFail: 'Product information could not load.', retry: 'Try again', close: 'Close', more: 'Show more',
    reason: {
      concrete: 'SDS-Plus hammer drilling. Up to {value} in concrete.',
      driver: 'Drill driver with up to {value} of torque for driving screws.',
      grinder: '{value} angle grinder. Use a compatible metal cutting disc.',
      metal: 'Set of {value} discs for cutting metal.',
    },
  },
} satisfies Record<Language, { reason: Record<MatchReason, string> } & Record<string, unknown>>;

const questions = {
  uz: [
    ['Asbobni model kodi orqali qanday topaman?', 'Qidiruvga mahsulotdagi artikulni kiriting. Masalan, RGH9028.'],
    ['Ikki asbobni qanday solishtiraman?', 'Bosh sahifada ikkita mahsulot kartasidagi «Solishtirishga qo‘shish» tugmasini bosing. So‘ng «Solishtirish» orqali narx va xususiyatlarni ko‘ring.'],
    ['Buyurtmani qayerdan olib ketaman?', 'Buyurtma berishda «Do‘kondan olib ketish»ni tanlang. Manzil va vaqtni operator bilan aniqlashtiring.'],
  ],
  ru: [
    ['Как найти модель?', 'Введите артикул в строку поиска, например RGH9028.'],
    ['Как сравнить инструменты?', 'На главной странице добавьте два товара к сравнению и нажмите «Сравнить».'],
    ['Где забрать заказ?', 'При оформлении выберите самовывоз и уточните адрес и время у оператора.'],
  ],
  en: [
    ['How do I find a model?', 'Enter its product code in the search bar, for example RGH9028.'],
    ['How do I compare tools?', 'Add two products to comparison on the home page and select Compare.'],
    ['Where can I collect my order?', 'Select pickup at checkout and confirm the address and time with the operator.'],
  ],
};

const jobIcons = { concrete: BrickWall, furniture: Drill, metal: Zap };
const defaultFilters: FilterValues = { minPrice: '', maxPrice: '', powerType: '', inStock: false, ordering: '' };

interface ProductPage {
  count: number;
  next: string | null;
  results: Product[];
}

async function readProducts(query: string, page: number, job: Job | null, signal: AbortSignal): Promise<ProductPage> {
  const params = new URLSearchParams(query);
  const readPage = (number: number) => {
    params.set('page', String(number));
    return apiFetch<ProductPage>('/catalog/products/?' + params, { signal });
  };
  let response = await readPage(page);
  if (!job) return response;

  const matching = [];
  for (let next = page + 1; ; next += 1) {
    matching.push(...response.results.filter((product) => jobMatch(job, product.slug)));
    if (!response.next) break;
    response = await readPage(next);
  }
  return { count: matching.length, next: null, results: matching };
}

export function JobCatalog({ language }: { language: Language }) {
  const text = copy[language];
  const home = useHomeCatalog();
  const deal = home.data?.deal_of_day;
  const [job, setJob] = useState<Job | null>(null);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const comparisonDialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLElement>(null);

  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (filters.minPrice) params.set('min_price', filters.minPrice);
  if (filters.maxPrice) params.set('max_price', filters.maxPrice);
  if (filters.powerType) params.set('power_type', filters.powerType);
  if (filters.inStock) params.set('in_stock', 'true');
  if (filters.ordering) params.set('ordering', filters.ordering);
  const query = params.toString();
  const products = useInfiniteQuery({
    queryKey: ['job-catalog', query, job],
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) => readProducts(query, pageParam, job, signal),
    getNextPageParam: (lastPage, _pages, lastPageNumber) => lastPage.next ? lastPageNumber + 1 : undefined,
  });
  const visible = products.data?.pages.flatMap((page) => page.results) ?? [];
  const matches = useQueries({
    queries: job ? visible.map((product) => ({
      queryKey: ['product', product.slug],
      queryFn: ({ signal }: { signal: AbortSignal }) => apiFetch<Product>('/catalog/products/' + product.slug + '/', { signal }),
    })) : [],
  });
  const details = useQueries({
    queries: selected.map((product) => ({
      queryKey: ['product', product.slug],
      queryFn: ({ signal }: { signal: AbortSignal }) => apiFetch<Product>('/catalog/products/' + product.slug + '/', { signal }),
      enabled: compareOpen,
    })),
  });

  const loaded = details.map((detail) => detail.data);
  const specsByModel = loaded.map((product) => new Map(product?.specs?.map((spec) => [spec.label_uz, spec])));
  const specLabels = [...new Set(specsByModel.flatMap((specs) => [...specs.keys()]))];

  useEffect(() => {
    const element = comparisonDialog.current;
    if (!element || !compareOpen) return;
    if (!element.open) element.showModal();
    return () => element.close();
  }, [compareOpen]);

  function showJob(next: Job | null) {
    setJob(next);
    if (next) results.current?.scrollIntoView({ block: 'start' });
  }

  function toggleProduct(product: Product) {
    setSelected((models) => models.some((model) => model.id === product.id)
      ? models.filter((model) => model.id !== product.id)
      : models.length < 2 ? [...models, product] : models);
  }

  return (
    <div className="store-wrap job-home market">
      <HeroCarousel language={language} categories={home.data?.categories ?? []} />
      {deal && (
        <Link className="daily-offer" to={'/product/' + deal.slug}>
          <small>{t(language, 'dealOfDay')}</small>
          <span>{language === 'ru' ? deal.name_ru : deal.name_uz} · {deal.sku}</span>
          <strong>{formatPrice(deal.price, language)}</strong>
          <ArrowRight size={18} />
        </Link>
      )}
      <StorefrontCategories language={language} id="market-categories" />
        <section className="job-intro" aria-labelledby="job-title">
          <div>
            <h2 id="job-title">{text.title}</h2>
            <p>{text.intro}</p>
          </div>
          <div className="job-options">
            {jobIds.map((id) => {
              const Icon = jobIcons[id];
              return (
                <button type="button" key={id} aria-pressed={job === id} onClick={() => showJob(id)}>
                  <Icon size={23} /><span>{jobName(id, language)}</span><ArrowRight size={17} />
                </button>
              );
            })}
          </div>
        </section>

      <section className="job-results" ref={results} aria-labelledby="job-results">
        <div className="job-results-heading">
          <div><h2 id="job-results">{job ? jobName(job, language) : text.all}</h2>{products.data && <small aria-live="polite">{products.data.pages[0].count}</small>}</div>
          {job && <button className="job-reset" type="button" onClick={() => showJob(null)}>{text.all} <X size={16} /></button>}
        </div>
        <div className="job-toolbar">
          <form role="search" className="store-search" onSubmit={(event) => { event.preventDefault(); setSearch(draft.trim()); }}>
            <input type="search" value={draft} onChange={(event) => {
              setDraft(event.target.value);
              if (!event.target.value) setSearch('');
            }} aria-label={t(language, 'searchPlaceholder')} placeholder={t(language, 'searchPlaceholder')} />
            <button type="submit" aria-label={t(language, 'searchBtn')}><Search size={19} /></button>
          </form>
          <button type="button" className="job-filter" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal size={18} />{t(language, 'filters')}
          </button>
        </div>

        {selected.length > 0 && <div className="job-compare-bar" data-active="true">
          <div aria-live="polite">
            {selected.map((product) => (
              <button key={product.id} type="button" onClick={() => toggleProduct(product)} aria-label={text.unpick + ' · ' + product.sku}>{product.sku}<X size={15} /></button>
            ))}
          </div>
          <button type="button" className="store-btn" disabled={selected.length !== 2} onClick={() => setCompareOpen(true)}>
            <Scale size={16} />{text.compare} {selected.length}/2
          </button>
        </div>}
        {products.isPending ? <p role="status" className="shop-state">…</p> : products.isError && !products.data ? (
          <p className="shop-state" role="status">{text.loadFail} <button type="button" className="store-btn" onClick={() => products.refetch()}>{text.retry}</button></p>
        ) : visible.length ? (
          <div className="job-grid">
            {visible.map((product, index) => {
              const picked = selected.some((item) => item.id === product.id);
              const reason = job && jobMatch(job, product.slug);
              const match = matches[index];
              const value = reason && match?.data && matchValue(reason, match.data);
              const note = value && reason ? text.reason[reason].replace('{value}', value) : undefined;
              return (
                <ProductCard key={product.id} product={product} note={note} action={
                  <button className="job-select-product" type="button" onClick={() => toggleProduct(product)} aria-pressed={picked}
                    aria-label={(picked ? text.unpick : text.pick) + ' · ' + product.sku}
                    disabled={!picked && selected.length >= 2}>{picked ? text.unpick : text.pick}</button>
                } />
              );
            })}
          </div>
        ) : (
          <div className="shop-state"><p>{t(language, 'emptySearchTitle')}</p><Link to="/products">{t(language, 'productsTitle')} <ArrowRight size={17} /></Link></div>
        )}
        {products.hasNextPage && (
          <div className="market-more">
            <button type="button" className="store-btn" disabled={products.isFetchingNextPage} onClick={() => void products.fetchNextPage()}>
              {products.isFetchingNextPage ? '…' : products.isFetchNextPageError ? text.retry : text.more}
            </button>
          </div>
        )}
      </section>
      <StorefrontServices language={language} />
      <section className="store-faq">
        <h2>{{ uz: 'Ko‘p so‘raladigan savollar', ru: 'Частые вопросы', en: 'Frequently asked questions' }[language]}</h2>
        {questions[language].map(([question, answer]) => (
          <details key={question}><summary>{question}</summary><p>{answer}</p></details>
        ))}
      </section>

      {filterOpen && <FilterModal open onClose={() => setFilterOpen(false)} values={filters} onApply={setFilters} />}
      {compareOpen && (
        <dialog ref={comparisonDialog} className="job-comparison" onCancel={(event) => { event.preventDefault(); setCompareOpen(false); }} aria-labelledby="comparison-title">
          <div className="job-comparison-header">
            <h2 id="comparison-title">{text.compare}</h2>
            <button type="button" onClick={() => setCompareOpen(false)} aria-label={text.close}><X size={21} /></button>
          </div>
          {details.some((detail) => detail.isPending) ? <p role="status">…</p> : details.some((detail) => detail.isError) ? (
            <p role="status">{text.loadFail} <button className="store-btn" onClick={() => details.forEach((detail) => { if (detail.isError) void detail.refetch(); })}>{text.retry}</button></p>
          ) : (
            <table>
              <thead><tr><th scope="col">{t(language, 'specs')}</th>{selected.map((product) => (
                <th key={product.id} scope="col">
                  <Link to={'/product/' + product.slug} onClick={() => setCompareOpen(false)}>{product.sku}</Link>
                  <small>{language === 'ru' ? product.name_ru : product.name_uz}</small>
                </th>
              ))}</tr></thead>
              <tbody>
                <tr><th scope="row">{t(language, 'subtotal')}</th>{selected.map((product, index) => <td key={product.id}>{formatPrice(loaded[index]?.price ?? product.price, language)}</td>)}</tr>
                {specLabels.map((label) => {
                  const spec = specsByModel.find((specs) => specs.has(label))?.get(label);
                  return <tr key={label}><th scope="row">{language === 'ru' ? spec?.label_ru : label}</th>{specsByModel.map((specs, index) => (
                    <td key={selected[index].id}>{specs.get(label)?.value ?? '—'}</td>
                  ))}</tr>;
                })}
              </tbody>
            </table>
          )}
        </dialog>
      )}
    </div>
  );
}
