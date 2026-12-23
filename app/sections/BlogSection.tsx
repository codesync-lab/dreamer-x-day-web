'use client';
import { motion } from 'framer-motion';
import { FaCalendar, FaExternalLinkAlt, FaArrowRight } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { getAllBlogs } from '../firebase/getAllBlogs';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; // Add this import

type Blog = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: Date;
};

const BlogSection = () => {
  const router = useRouter(); // Add router
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleBlogs, setVisibleBlogs] = useState(4); // Show 4 blogs initially

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogsData = await getAllBlogs();
        console.log('Raw data from Firestore:', blogsData);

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

        console.log('Formatted blog data:', formattedData);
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

  // Update handleLoadMore to navigate to all blogs page
  const handleViewAllBlogs = () => {
   router.push('/allblogs');// Navigate to all blogs page
  };

  if (loading) {
    return (
      <section id="blog" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4 animate-pulse">
            LOADING
          </div>
          <p className="text-gray-600">Loading blogs...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="blog" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-500">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="blog" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
            LATEST UPDATES
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-800">Our Blog & Updates</h2>
          <div className="w-24 h-1.5 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg">
            Stay updated with the latest news, insights, and stories from DreamerX Day.
            Explore articles about innovation, creativity, and our community journey.
          </p>
        </motion.div>

        {/* Blogs Grid */}
        {blogs.length > 0 ? (
          <>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-10 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {blogs.slice(0, visibleBlogs).map(blog => (
                <motion.div
                  key={blog.docId}
                  className="group bg-white rounded-2xl shadow-xl overflow-hidden border border-orange-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-3"
                  variants={itemVariants}
                >
                  {/* Blog Image - Increased height */}
                  <div className="relative h-72 w-full overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50">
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
                              <div class="w-full h-full flex items-center justify-center bg-gradient-to-r from-orange-50 to-amber-100">
                                <div class="text-5xl font-bold text-orange-300">${blog.title.charAt(0)}</div>
                              </div>
                            `;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-orange-50 to-amber-100">
                        <div className="text-5xl font-bold text-orange-300">{blog.title.charAt(0)}</div>
                      </div>
                    )}
                    {/* Date Badge - Orange theme */}
                    <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md border border-orange-100">
                      <div className="flex items-center gap-2 text-sm font-semibold text-orange-700">
                        <FaCalendar className="text-orange-500" />
                        {formatDate(blog.date)}
                      </div>
                    </div>
                  </div>

                  {/* Blog Content - Increased padding and font sizes */}
                  <div className="p-8">
                    <Link href={`/blog/${blog.docId}`}>
                      <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 min-h-[68px]">
                        {blog.title}
                      </h3>
                    </Link>

                    <p className="text-gray-600 mb-6 text-base line-clamp-4 min-h-[96px]">
                      {truncateDescription(blog.description, 180)}
                    </p>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-orange-100">
                      {/* <Link
                        href={`/blog/${blog.docId}`}
                        className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all group"
                      >
                        Read More
                        <FaArrowRight className="text-sm group-hover:translate-x-1 transition-transform" />
                      </Link> */}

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
                        className="text-gray-400 hover:text-orange-500 transition-colors p-2 hover:bg-orange-50 rounded-full"
                        title="Share this blog"
                      >
                        <FaExternalLinkAlt className="text-lg" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* View All Blogs Button - Navigates to all blogs page */}
            {blogs.length > 4 && (
              <motion.div
                className="text-center mt-16"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <button
                  onClick={handleViewAllBlogs}
                  className="inline-flex items-center gap-3 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-10 rounded-xl shadow-lg hover:shadow-xl transition-all group text-lg"
                >
                  View All Blogs
                  <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
                </button>
              </motion.div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="inline-block p-8 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 text-orange-400 mb-6 border border-orange-100">
              <FaCalendar className="text-5xl" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">No Blogs Yet</h3>
            <p className="text-gray-500 max-w-md mx-auto text-lg">
              Check back soon for exciting updates, stories, and insights from DreamerX Day.
            </p>
          </div>
        )}

        {/* Optional: You can add a different CTA here if needed */}
        {blogs.length > 0 && (
          <motion.div
            className="mt-20 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-8">
              Want to contribute to our blog? Share your story with us!
            </p>
            <a
              href="#contact"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-4 px-10 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg"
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

export default BlogSection;