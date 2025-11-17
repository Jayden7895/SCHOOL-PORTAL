import React, { useState, useEffect } from 'react';
import type { BlogPost } from '../types';
import * as api from '../services/api';
import BlogPostFormModal from './BlogPostFormModal';
import ConfirmationModal from './ConfirmationModal';
import LoadingSpinner from './LoadingSpinner';

interface ManageBlogProps {
  logActivity: (action: string) => Promise<void>;
}

const ManageBlog: React.FC<ManageBlogProps> = ({ logActivity }) => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchPosts = async () => {
    try {
      const fetchedPosts = await api.getBlogPosts();
      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Failed to fetch blog posts", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setSelectedPost(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (post: BlogPost) => {
    setModalMode('edit');
    setSelectedPost(post);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteModal = (post: BlogPost) => {
    setSelectedPost(post);
    setIsConfirmModalOpen(true);
  };

  const handleSavePost = async (postData: Omit<BlogPost, 'id' | 'date'> | BlogPost) => {
    if (modalMode === 'add') {
      const data = postData as Omit<BlogPost, 'id' | 'date'>;
      await api.addBlogPost(data);
      await logActivity(`Added Blog Post: ${data.title}`);
    } else {
      const data = postData as BlogPost;
      await api.updateBlogPost(data.id, data);
      await logActivity(`Updated Blog Post: ${data.title}`);
    }
    await fetchPosts();
  };

  const handleDeleteConfirm = async () => {
    if (selectedPost) {
      setIsDeleting(true);
      await api.deleteBlogPost(selectedPost.id);
      await logActivity(`Deleted Blog Post: ${selectedPost.title}`);
      await fetchPosts();
      setIsDeleting(false);
      setIsConfirmModalOpen(false);
      setSelectedPost(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Manage Blog</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Create, edit, and delete news, articles, and pictures for the school's public landing page.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
        <div className="flex justify-end mb-6">
          <button
            onClick={handleOpenAddModal}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue"
          >
            Add New Post
          </button>
        </div>

        {isLoading ? (
            <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>
        ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Image</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Title</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Author</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {posts.map(post => (
                    <tr key={post.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img src={post.imageUrl} alt={post.title} className="w-16 h-10 rounded-md object-cover"/>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{post.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{post.author}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(post.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button onClick={() => handleOpenEditModal(post)} className="text-brand-blue hover:text-blue-700 dark:hover:text-blue-400">Edit</button>
                        <button onClick={() => handleOpenDeleteModal(post)} className="text-brand-red hover:text-red-700 dark:hover:text-red-400">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        )}
      </div>
      
      <BlogPostFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSavePost}
        post={selectedPost}
        mode={modalMode}
      />

      {selectedPost && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Blog Post"
          message={`Are you sure you want to delete the post "${selectedPost.title}"? This action cannot be undone.`}
          confirmText="Delete"
          isConfirming={isDeleting}
        />
      )}
    </div>
  );
};

export default ManageBlog;
