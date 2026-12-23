'use client';

import { FaCalendar, FaArrowLeft, FaShareAlt, FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getBlogById } from '@/app/firebase/getBlogById';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

type Blog = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
};

type BlogDetailClientProps = {
  blog?: Blog;
  error?: string;
};

export default function BlogDetailClient({ blog, error }: BlogDetailClientProps) {
  const params = useParams();
  const [mounted, setMounted] = useState(false);
  const [blogData, setBlogData] = useState<Blog | null>(blog || null);
  const [loading, setLoading] = useState(!blog); // Load if no initial blog data
  const [fetchError, setFetchError] = useState<string | null>(error || null);

  // Get ID from params and log it
  const blogId = params?.id as string;
  console.log("🎯 Blog ID from params:", blogId);

  useEffect(() => {
    setMounted(true);
    setBlogData(blog || null);
    // If blog data wasn't provided via props (server-side), fetch it client-side
    // const fetchBlogData = async () => {
    //   if (!blog && blogId && !blogData) {
    //     try {
    //       console.log("🔍 Fetching blog data client-side for ID:", blogId);
    //       setLoading(true);
    //       const fetchedBlog = await getBlogById(blogId);
          
    //       if (fetchedBlog) {
    //         console.log("✅ Blog data fetched successfully:", fetchedBlog);
    //         setBlogData(fetchedBlog);
    //       } else {
    //         console.log("❌ No blog found with ID:", blogId);
    //         setFetchError('Blog not found');
    //       }
    //     } catch (err) {
    //       console.error("🔥 Error fetching blog:", err);
    //       setFetchError('Failed to load blog');
    //     } finally {
    //       setLoading(false);
    //     }
    //   }
    // };

    // fetchBlogData();
  }, [blog, blogId, blogData]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.log("⚠️ Invalid date string:", dateString);
        return "Date not available";
      }
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      console.error("Date formatting error:", err, "Date string:", dateString);
      return "Date not available";
    }
  };

  const shareBlog = () => {
    const currentBlog = blogData || blog;
    if (currentBlog && mounted) {
      if (navigator.share) {
        navigator.share({
          title: currentBlog.title,
          text: currentBlog.description.substring(0, 200) + '...',
          url: window.location.href,
        }).catch(err => console.log('Share cancelled:', err));
      }
    }
  };

  // Use blogData if available, otherwise use props.blog
  const displayBlog = blogData || blog;
  const displayError = fetchError || error;

  // Debug display
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="mb-10">
              <Link 
                href="/#blog"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 font-medium transition-colors"
              >
                <FaArrowLeft className="text-sm" />
                Back to Blogs
              </Link>
            </div>
            
            <div className="animate-pulse space-y-6">
              {/* Skeleton for title */}
              <div className="h-12 bg-gray-200 rounded w-3/4 mb-4"></div>
              
              {/* Skeleton for date */}
              <div className="h-4 bg-gray-200 rounded w-48"></div>
              
              {/* Skeleton for image */}
              <div className="h-64 bg-gray-200 rounded-2xl"></div>
              
              {/* Skeleton for content */}
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (displayError || !displayBlog) {
    console.log("❌ Client Component - Showing error state:", displayError);
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Blog Not Found</h1>
          <p className="text-gray-600 mb-8">{displayError || 'The blog you are looking for does not exist.'}</p>
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">
              Debug Info: 
              <br />ID from params: {blogId}
              <br />Has initial blog data: {blog ? 'Yes' : 'No'}
              <br />Has blogData: {blogData ? 'Yes' : 'No'}
              <br />Error: {displayError}
            </p>
          </div>
          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-800 font-medium"
          >
            <FaArrowLeft className="text-sm" />
            Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  // Success state - Show ALL data
  console.log("✅ Client Component - Rendering blog with data:", {
    title: displayBlog.title,
    description: displayBlog.description?.length || 0,
    date: displayBlog.date,
    imageUrl: displayBlog.imageUrl,
    docId: displayBlog.docId,
    source: blogData ? 'Client-fetched' : 'Server-props'
  });

  return (
    <div className="min-h-screen bg-gray-50 mt-20">
        <Header />
      <div className="container mx-auto px-4">
        {/* Debug Info (remove in production) */}
     

        {/* Back Button */}
        <div className="mb-8">
          <Link 
            href="/#blog"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 font-medium transition-colors"
          >
            <FaArrowLeft className="text-sm" />
            Back to Blogs
          </Link>
        </div>

        {/* Blog Content */}
        <article className="max-w-4xl mx-auto">
          {/* Blog Header */}
          <header className="mb-8">
            <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
              BLOG POST
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {displayBlog.title || 'No Title'}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-gray-600">
              <div className="flex items-center gap-2">
                <FaCalendar className="text-orange-500" />
                <time dateTime={displayBlog.date}>
                  {formatDate(displayBlog.date)}
                </time>
              </div>
              <button 
                onClick={shareBlog}
                className="flex items-center gap-2 text-gray-500 hover:text-orange-600 transition-colors"
              >
                <FaShareAlt />
                Share
              </button>
            </div>
          </header>

          {/* Featured Image */}
          <div className="mb-10 rounded-2xl overflow-hidden shadow-xl">
            {displayBlog.imageUrl ? (
              <div>
                <img 
                  src={displayBlog.imageUrl} 
                  alt={displayBlog.title}
                  className="w-full h-auto max-h-[500px] object-cover"
                  onError={(e) => {
                    console.log("🖼️ Image failed to load:", displayBlog.imageUrl);
                    (e.target as HTMLImageElement).style.display = 'none';
                    const parent = (e.target as HTMLImageElement).parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="w-full h-64 flex items-center justify-center bg-gradient-to-r from-orange-50 to-amber-100">
                          <div class="text-6xl font-bold text-orange-300">${displayBlog.title?.charAt(0) || 'B'}</div>
                        </div>
                      `;
                    }
                  }}
                  onLoad={() => console.log("🖼️ Image loaded successfully:", displayBlog.imageUrl)}
                />
               
              </div>
            ) : (
              <div className="w-full h-64 flex flex-col items-center justify-center bg-gradient-to-r from-orange-50 to-amber-100">
                <div className="text-6xl font-bold text-orange-300">{displayBlog.title?.charAt(0) || 'B'}</div>
                <div className="text-gray-500 mt-4">No image available</div>
              </div>
            )}
          </div>

          {/* Blog Content */}
          <div className="prose prose-lg max-w-none mb-12">
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-bold text-gray-800 mb-2">Content:</h3>
              <p className="text-sm text-gray-600">
                Length: {displayBlog.description?.length || 0} characters | 
               
                Source: {blogData ? 'Client' : 'Server'}
              </p>
            </div>
            
            <div className="text-gray-700 leading-relaxed whitespace-pre-line text-lg">
              {displayBlog.description || 'No description available for this blog post.'}
            </div>
          </div>

          {/* Share Section */}
          <div className="border-t border-gray-200 pt-8 mb-12">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Share this post</h3>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <FaFacebook />
                Facebook
              </button>
              <button 
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(displayBlog.title)}`, '_blank')}
                className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <FaTwitter />
                Twitter
              </button>
              <button 
                onClick={() => window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(window.location.href)}&title=${encodeURIComponent(displayBlog.title)}`, '_blank')}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <FaLinkedin />
                LinkedIn
              </button>
              <button 
                onClick={shareBlog}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <FaShareAlt />
                Share Now
              </button>
            </div>
          </div>

          {/* Raw Data Display (for debugging) */}
         

          {/* Back to Blogs CTA */}
          <div className="text-center mt-8 mb-20">
            <Link 
              href="/#blog"
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
            >
              <FaArrowLeft />
              Back to All Blogs
            </Link>
          </div>
        </article>
      </div>
      <Footer />
    </div>
    
  );
}