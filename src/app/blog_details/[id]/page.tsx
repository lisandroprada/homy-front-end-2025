import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {BrandPage} from '@/components/catalog/BrandChrome';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import BlogBody from '@/components/blogs/blog-details-two/BlogBody';
import {getBlogPostById, buildBlogMetadata, buildBlogJsonLd, categoryLabel} from '@/lib/blogMetadata';
import {serializeJsonLd} from '@/lib/propertyMetadata';

export async function generateMetadata({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const post = await getBlogPostById(id);
  return post ? buildBlogMetadata(post, id) : {};
}

export default async function BlogDetailsPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const post = await getBlogPostById(id);
  if (!post) return notFound();
  const timestamp = post.publishedAt || post.createdAt;
  const date = timestamp ? new Date(timestamp) : null;
  const published = date && !Number.isNaN(date.valueOf()) ? new Intl.DateTimeFormat('es-AR', {dateStyle: 'long', timeZone: 'UTC'}).format(date) : null;
  const author = post.author || 'Propietas Inmobiliaria';
  return (
    <BrandPage title={post.title || 'Guía inmobiliaria'}>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: serializeJsonLd(buildBlogJsonLd(post, id))}} />
      <article className={styles.bodyCopy}>
        <p className={styles.guideMeta}>{[author, published, categoryLabel(post.category)].filter(Boolean).join(' · ')}</p>
        {post.imageUrl && <Image className={styles.articleImage} src={post.imageUrl} alt={post.title || ''} width={1120} height={630} unoptimized />}
        {post.description && <p className={styles.articleLead}>{post.description}</p>}
        <BlogBody markdown={post.content || ''} />
        {post.quote && <blockquote>{post.quote}</blockquote>}
        {post.secondImageUrl && <Image className={styles.articleImage} src={post.secondImageUrl} alt='' width={1120} height={630} unoptimized />}
        <Link href={post.category ? `/blog_01?category=${encodeURIComponent(post.category)}` : '/blog_01'} prefetch={false}>← Volver a las guías</Link>
      </article>
    </BrandPage>
  );
}
