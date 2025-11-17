import React, { useState, useEffect, useRef } from 'react';
import type { BlogPost } from '../types';
import { XIcon, PhotoIcon } from './icons/Icons';

type BlogPostFormData = Omit<BlogPost, 'id' | 'date'>;

interface BlogPostFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (postData: BlogPostFormData | BlogPost) => Promise<void>;
  post?: BlogPost | null;
  mode: 'add' | 'edit';
}

const initialFormData: BlogPostFormData = {
  title: '',
  excerpt: '',
  author: '',
  imageUrl: '',
};

const BlogPostFormModal: React.FC<BlogPostFormModalProps> = ({ isOpen, onClose, onSave, post, mode }) => {
  const [formData, setFormData] = useState<BlogPostFormData>(initialFormData);
  const [isSaving, setIsSaving] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'edit' && post) {
      setFormData({
        title: post.title,
        excerpt: post.excerpt,
        author: post.author,
        imageUrl: post.imageUrl,
      });
    } else {
      setFormData(initialFormData);
    }
    setFileError('');
  }, [post, mode, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      setFileError('File size must be less than 2MB.');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setFileError('Invalid file type. Please use PNG, JPG, or WEBP.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
    };
    reader.onerror = () => {
      setFileError('Failed to read file.');
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = ''; // Reset file input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const dataToSave = mode === 'edit' && post ? { ...post, ...formData } : formData;
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Failed to save blog post:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const title = mode === 'add' ? 'Add New Blog Post' : `Edit Post: ${post?.title}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 overflow-y-auto">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h2>
              <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><XIcon /></button>
            </div>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
              </div>
              <div>
                <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Excerpt</label>
                <textarea name="excerpt" id="excerpt" value={formData.excerpt} onChange={handleChange} required rows={4} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
              </div>
              <div>
                <label htmlFor="author" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Author</label>
                <input type="text" name="author" id="author" value={formData.author} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-brand-blue focus:ring-brand-blue sm:text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Featured Image</label>
                <div className="mt-1 flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {formData.imageUrl ? (
                        <img src={formData.imageUrl} alt="Preview" className="w-24 h-24 rounded-md object-cover border dark:border-gray-600"/>
                    ) : (
                        <div className="w-24 h-24 rounded-md bg-gray-100 dark:bg-gray-700 flex items-center justify-center border dark:border-gray-600">
                            <PhotoIcon className="w-10 h-10 text-gray-400"/>
                        </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="px-3 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600">Change Image</button>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG, JPG, or WEBP. Max 2MB.</p>
                    {fileError && <p className="text-xs text-red-500 mt-1">{fileError}</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-end items-center space-x-3 rounded-b-lg mt-auto">
            <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-600 dark:text-gray-200 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500">Cancel</button>
            <button type="submit" disabled={isSaving || !formData.imageUrl} className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-brand-blue border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue disabled:bg-blue-400 disabled:cursor-not-allowed">
              {isSaving ? 'Saving...' : 'Save Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BlogPostFormModal;
