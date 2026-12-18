import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { PhotoCard } from '../components/PhotoCard';
import { siteContent } from '../data';

export function BlogListPage() {
  return (
    <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)]">
      <section className="bg-[#60cdff] text-[#000000] py-14 lg:py-20 border-b border-[#000000]">
        <div className="container-page space-y-2">
          <h1 className="type-heading-xl text-[#000000]">Yukti IAS Editorial</h1>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Practical study architecture, Mains answer frameworks, and preparation guides (demo articles).
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-page grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr">
          {siteContent.blogPosts.map((post, idx) => (
            <article
              key={post.id}
              className="h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col"
            >
              <Link to={`/blog/${post.slug}`} className="block">
                <PhotoCard
                  src={post.coverImage}
                  alt={post.title}
                  surface={(['sky', 'royal', 'black'] as const)[idx % 3]}
                  variant="illustration"
                  aspect="4/3"
                  rounded="top"
                />
              </Link>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 type-caption text-[#545d68]">
                    <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] text-[#000000] font-bold">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.readTime}
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug}`} className="block group">
                    <h2 className="type-card-title text-[#000000] group-hover:underline line-clamp-2">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="type-body-md text-[#545d68]">{post.excerpt}</p>
                </div>
                <p className="type-caption text-[#545d68] pt-2">
                  {post.date} • {post.author}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = siteContent.blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Article not found</h1>
        <Link to="/blog" className="button-primary inline-flex items-center">
          Back to blog
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-[#ffffff] py-14 lg:py-20">
      <div className="container-page max-w-[780px] space-y-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all articles</span>
        </Link>

        <div className="space-y-3">
          <div className="flex items-center gap-3 type-caption text-[#545d68]">
            <span className="px-3 py-1 rounded-[6px] bg-[#f0f2f9] text-[#000000] font-bold">
              {post.category}
            </span>
            <span>{post.date}</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="type-heading-xl text-[#000000]">{post.title}</h1>
          <p className="type-ui-md text-[#545d68]">{post.author}</p>
        </div>

        <PhotoCard
          src={post.coverImage}
          alt={post.title}
          surface="sky"
          variant="illustration"
          aspect="16/9"
          rounded="all"
          className="border border-[#000000]"
        />

        <div className="space-y-5">
          {post.content.map((para, i) => (
            <p key={i} className="type-body-md text-[#000000] leading-7">
              {para}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}
