import React, { useState, useEffect } from 'react';
import * as api from '../../services/api';
import type { BlogPost } from '../../types';

const BlogCard: React.FC<{ post: BlogPost }> = ({ post }) => (
    <div className="flex flex-col rounded-lg shadow-lg overflow-hidden h-full">
        <div className="flex-shrink-0">
            <img className="h-48 w-full object-cover" src={post.imageUrl} alt={post.title} />
        </div>
        <div className="flex-1 bg-white dark:bg-gray-800 p-6 flex flex-col justify-between">
            <div className="flex-1">
                <p className="text-sm font-medium text-brand-blue">
                    <a href="#" className="hover:underline">School News</a>
                </p>
                <a href="#" className="block mt-2">
                    <p className="text-xl font-semibold text-gray-900 dark:text-white">{post.title}</p>
                    <p className="mt-3 text-base text-gray-500 dark:text-gray-400">{post.excerpt}</p>
                </a>
            </div>
            <div className="mt-6 flex items-center">
                <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{post.author}</p>
                    <div className="flex space-x-1 text-sm text-gray-500 dark:text-gray-400">
                        <time dateTime={post.date}>{new Date(post.date).toLocaleDateString()}</time>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const BlogSection: React.FC = () => {
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            setIsLoading(true);
            try {
                const posts = await api.getBlogPosts();
                setBlogPosts(posts.slice(0, 3)); // Show latest 3 posts
            } catch (error) {
                console.error("Failed to fetch blog posts", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPosts();
    }, []);

    return (
        <section id="blog" className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-brand-blue tracking-wide uppercase">Our Blog</h2>
                    <p className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
                        Latest News & Events
                    </p>
                </div>
                <div className="mt-12 max-w-lg mx-auto grid gap-5 lg:grid-cols-3 lg:max-w-none">
                    {isLoading ? (
                        <p className="text-center text-gray-500 dark:text-gray-400 lg:col-span-3">Loading posts...</p>
                    ) : blogPosts.length > 0 ? (
                        blogPosts.map(post => (
                            <BlogCard key={post.id} post={post} />
                        ))
                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 lg:col-span-3">No news posts yet. Check back soon!</p>
                    )}
                </div>
            </div>
        </section>
    );
};

export default BlogSection;
