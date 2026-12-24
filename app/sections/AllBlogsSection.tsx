'use client';
import { motion } from 'framer-motion';
import { FaCalendar, FaExternalLinkAlt, FaArrowRight } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { getAllBlogs } from '../firebase/getAllBlogs';
import Link from 'next/link';

type Blog = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: Date;
};

const AllBlogSection = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogsData = await getAllBlogs();

        // Sort by date (newest first)
        const sortedBlogs = [...blogsData].sort((a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        const formattedData = sortedBlogs.map((item: any) => ({
          docId: item.docId || item.id || '',
          title: item.title || 'Untitled',
          description: item.description || '',
          imageUrl: item.imageUrl || '',
          date: item.date ? new Date(item.date) : new Date(),
        }));

        setBlogs(formattedData);
      } catch (err) {
        console.error('Error fetching blogs:', err);
        setError('Failed to load blogs. Please try again later.');
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Truncate description for preview
  const truncateDescription = (text: string, maxLength: number = 180) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <section id="blog" className="section bg-canvas py-20">
        <div className="container mx-auto px-4 text-center">
          {/* The page's one h1 exists while loading too. */}
          <h1 className="sr-only">Our Blog & Updates</h1>
          <div className="inline-block bg-primary-soft text-primary-ink px-4 py-1 rounded-full text-sm font-medium mb-4 animate-pulse">
            LOADING
          </div>
          <p className="text-muted">Loading blogs...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="blog" className="section bg-canvas py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="sr-only">Our Blog & Updates</h1>
          <p className="text-danger">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="blog" className="section bg-canvas py-20">
      <div className="container mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-primary-soft text-primary-ink px-4 py-2 rounded-full text-sm font-medium mb-4">
            LATEST UPDATES
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-fg">Our Blog & Updates</h1>
          <div className="w-24 h-1.5 bg-primary mx-auto mb-6"></div>
          <p className="text-muted max-w-3xl mx-auto text-lg">
            Stay updated with the latest news, insights, and stories from DreamerxDay.
            Explore articles about innovation, creativity, and our community journey.
          </p>
        </motion.div>

        {/* Blogs Grid - Show all blogs */}
        {blogs.length > 0 ? (
          <>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-10 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {blogs.map(blog => (
                <motion.div
                  key={blog.docId}
                  className="group bg-surface rounded-2xl shadow-xl overflow-hidden border border-primary-line hover:shadow-2xl transition-all duration-300 hover:-translate-y-3"
                  variants={itemVariants}
                >
                  {/* Blog Image - Increased height */}
                  <div className="relative h-72 w-full overflow-hidden bg-gradient-to-br from-primary-softer to-warm">
                    {blog.imageUrl ? (
                      <img
                        src={blog.imageUrl}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => {
                          // Fallback if image fails to load
                          (e.target as HTMLImageElement).style.display = 'none';
                          const parent = (e.target as HTMLImageElement).parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="w-full h-full flex items-center justify-center bg-gradient-to-r from-primary-softer to-warm">
                                <div class="text-5xl font-bold text-primary/50">${blog.title.charAt(0)}</div>
                              </div>
                            `;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-primary-softer to-warm">
                        <div className="text-5xl font-bold text-primary/50">{blog.title.charAt(0)}</div>
                      </div>
                    )}
                    {/* Date Badge - Orange theme */}
                    <div className="absolute top-6 left-6 bg-surface/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md border border-primary-line">
                      <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink-strong">
                        <FaCalendar className="text-primary" />
                        {formatDate(blog.date)}
                      </div>
                    </div>
                  </div>

                  {/* Blog Content - Increased padding and font sizes */}
                  <div className="p-8">
                    <Link href={`/blog/${blog.docId}`}>
                      <h2 className="font-bold text-2xl mb-4 text-fg group-hover:text-primary-ink transition-colors line-clamp-2 min-h-[68px]">
                        {blog.title}
                      </h2>
                    </Link>

                    <p className="text-muted mb-6 text-base line-clamp-4 min-h-[96px]">
                      {truncateDescription(blog.description, 180)}
                    </p>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-primary-line">
                      <button
                        onClick={() => {
                          // Optional: Share functionality
                          if (navigator.share) {
                            navigator.share({
                              title: blog.title,
                              text: blog.description,
                              url: window.location.origin + `/blog/${blog.docId}`,
                            });
                          }
                        }}
                        className="text-subtle hover:text-primary transition-colors p-2 hover:bg-primary-softer rounded-full"
                        title="Share this blog"
                        aria-label={`Share ${blog.title}`}
                      >
                        <FaExternalLinkAlt className="text-lg" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </>
        ) : (
          <div className="text-center py-16">
            <div className="inline-block p-8 rounded-2xl bg-gradient-to-r from-primary-softer to-warm text-primary mb-6 border border-primary-line">
              <FaCalendar className="text-5xl" />
            </div>
            <h2 className="text-2xl font-bold mb-4 text-fg">No Blogs Yet</h2>
            <p className="text-subtle max-w-md mx-auto text-lg">
              Check back soon for exciting updates, stories, and insights from DreamerxDay.
            </p>
          </div>
        )}

        {/* Contribute CTA - Only show if there are blogs */}
        {blogs.length > 0 && (
          <motion.div
            className="mt-20 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-muted text-lg max-w-2xl mx-auto mb-8">
              Want to contribute to our blog? Share your story with us!
            </p>
            <a
              href="/#contact"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-primary to-amber-500 hover:from-primary-hover hover:to-amber-600 text-cta-ink font-bold py-4 px-10 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg"
            >
              Contact Us to Contribute
              <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default AllBlogSection;