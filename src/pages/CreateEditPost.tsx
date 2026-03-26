import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, addDoc, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Tag, X, Save, ArrowLeft, Loader2, Link as LinkIcon } from 'lucide-react';
import { motion } from 'motion/react';

const CreateEditPost = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      const fetchPost = async () => {
        try {
          const docRef = doc(db, 'posts', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.authorId !== user?.uid) {
              alert('Bu yazıyı düzenleme yetkiniz yok!');
              navigate('/');
              return;
            }
            setTitle(data.title);
            setContent(data.content);
            setTags(data.tags);
            setCoverImageUrl(data.coverImageUrl || '');
          }
        } catch (error) {
          console.error('Yazı yüklenirken hata:', error);
        } finally {
          setInitialLoading(false);
        }
      };
      fetchPost();
    }
  }, [id, isEdit, user, navigate]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || loading) return;

    setLoading(true);
    try {
      const postData = {
        title,
        content,
        tags,
        coverImageUrl,
        updatedAt: Timestamp.now(),
      };

      if (isEdit) {
        await updateDoc(doc(db, 'posts', id), postData);
      } else {
        await addDoc(collection(db, 'posts'), {
          ...postData,
          authorId: user.uid,
          authorName: user.displayName || 'Anonim',
          createdAt: Timestamp.now(),
          likeCount: 0,
        });
      }

      navigate('/');
    } catch (error: any) {
      console.error('Yazı kaydedilirken hata:', error);
      alert('Hata: ' + (error.message || 'Bir hata oluştu.'));
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Geri Dön
      </button>

      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl sm:p-10">
        <h1 className="mb-8 text-3xl font-bold text-zinc-900">
          {isEdit ? 'Yazıyı Düzenle' : 'Yeni Yazı Oluştur'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Cover Image URL Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700">Kapak Görseli URL</label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-xl border border-zinc-200 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            {coverImageUrl && (
              <div className="mt-2 aspect-video w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                <img 
                  src={coverImageUrl} 
                  alt="Preview" 
                  className="h-full w-full object-cover" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/error/800/450';
                  }}
                  referrerPolicy="no-referrer" 
                />
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700">Başlık</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Yazınızın başlığı..."
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-lg font-bold focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700">Etiketler</label>
            <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-200 p-2 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
              {tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-indigo-900">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Etiket ekle ve Enter'a bas..."
                className="flex-1 min-w-[150px] border-none bg-transparent p-1 text-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700">İçerik</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Yazınızın içeriği..."
              rows={12}
              className="w-full rounded-xl border border-zinc-200 p-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              {isEdit ? 'Güncelle' : 'Yayınla'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditPost;
