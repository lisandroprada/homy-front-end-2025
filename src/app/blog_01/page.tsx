import Link from 'next/link';
import {BrandPage} from '@/components/catalog/BrandChrome';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import {categoryLabel} from '@/lib/blogMetadata';
import {fetchPublic, htmlToText} from '@/lib/markdown';
import {defaultSocialImage} from '@/lib/social-image';

export const metadata = {
  title: 'Noticias del mercado inmobiliario',
  description: 'Noticias, consejos y tendencias del mercado inmobiliario argentino. Alquileres, ventas, inversiones y más en el blog de iPropietas.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/blog_01',
  },
  openGraph: {
    title: 'Noticias del mercado inmobiliario - iPropietas',
    description: 'Noticias, consejos y tendencias del mercado inmobiliario argentino.',
    images: [defaultSocialImage],
  },
};

const PAGE_SIZE = 9;

interface ArticleSummary {
  id: string;
  title: string;
  description?: string;
  publishedAt?: string;
  category?: string;
}

interface ArticlePage {
  items: ArticleSummary[];
  meta?: {totalPages: number};
  totalPages?: number;
}

function dateLabel(value?: string) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.valueOf()) ? new Intl.DateTimeFormat('es-AR', {dateStyle: 'medium', timeZone: 'UTC'}).format(date) : '';
}

export default async function NewsPage({searchParams}: {searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search.trim().slice(0, 120) : '';
  const category = typeof params.category === 'string' ? params.category.slice(0, 80) : '';
  const current = typeof params.page === 'string' && /^\d{1,4}$/.test(params.page) ? Number(params.page) : 0;
  const query = new URLSearchParams({page: String(current), pageSize: String(PAGE_SIZE), sort: '-date'});
  if (search) query.set('search', search);
  if (category) query.set('category', category);

  const [data, categories] = await Promise.all([
    fetchPublic<ArticlePage>(`/blog/public?${query}`),
    fetchPublic<{category: string; count: number}[]>('/blog/public/stats/categories'),
  ]);
  const results = Array.isArray(data?.items) ? data.items : [];
  const totalPages = data?.meta?.totalPages ?? data?.totalPages ?? (results.length ? 1 : 0);
  const categoryOptions = [...new Set([...(Array.isArray(categories) ? categories.map(item => item.category).filter(Boolean) : []), ...(category ? [category] : [])])];

  function pageLink(page: number) {
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    if (category) next.set('category', category);
    if (page > 0) next.set('page', String(page));
    return next.size ? `/blog_01?${next}` : '/blog_01';
  }

  return (
    <BrandPage title='Guías y noticias' description='Información sobre alquileres, compra, venta y mercado inmobiliario.'>
      <form action='/blog_01' method='get' className={styles.guideFilters} aria-label='Buscar guías'>
        <label>Título o tema<input type='search' name='search' defaultValue={search} maxLength={120} /></label>
        <label>Categoría<select name='category' defaultValue={category}><option value=''>Todas</option>{categoryOptions.map(id => <option key={id} value={id}>{categoryLabel(id)}</option>)}</select></label>
        <button type='submit' className={styles.publicButton}>Buscar</button>
        {(search || category) && <Link href='/blog_01' prefetch={false}>Limpiar</Link>}
      </form>
      {!data ? <p className={styles.empty}>No pudimos cargar las guías. <a href={pageLink(current)}>Volver a intentar</a>.</p> : !results.length ? <p className={styles.empty}>No hay artículos para esta búsqueda.</p> : (
        <ul className={styles.guideList}>
          {results.map(post => {
            const summary = htmlToText(post.description);
            const date = dateLabel(post.publishedAt);
            return <li key={post.id}><article>
              <p className={styles.guideMeta}>{[categoryLabel(post.category), date].filter(Boolean).join(' · ')}</p>
              <h2><Link href={`/blog_details/${post.id}`} prefetch={false}>{post.title}</Link></h2>
              {summary && <p>{summary.length > 180 ? `${summary.slice(0, 177).trimEnd()}…` : summary}</p>}
            </article></li>;
          })}
        </ul>
      )}
      {(current > 0 || current + 1 < totalPages) && (
        <nav className={styles.guidePagination} aria-label='Páginas de guías'>
          {current > 0 && <Link href={pageLink(current - 1)} prefetch={false}>← Anterior</Link>}
          {current + 1 < totalPages && <Link href={pageLink(current + 1)} prefetch={false}>Siguiente →</Link>}
        </nav>
      )}
    </BrandPage>
  );
}
