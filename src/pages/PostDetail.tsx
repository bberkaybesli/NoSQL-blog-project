import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, deleteDoc, updateDoc, increment } from 'firebase/firestore';
import { Post } from '../types';
import { formatDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { Calendar, User, Tag, ArrowLeft, Edit, Trash2, Heart, Share2 } from 'lucide-react';
import { motion } from 'motion/react';

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'posts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() } as Post);
        } else {
          navigate('/');
        }
      } catch (error) {
        console.error('Yazı yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, navigate]);

  const handleDelete = async (postId: string | undefined) => {
    console.log('SİLME BUTONUNA BASILDI!', postId);
    if (!postId) return alert('Hata: Silinecek yazı ID’si bulunamadı!');
    if (!window.confirm('Bu yazıyı silmek istediğinize emin misiniz?')) return;
    try {
      await deleteDoc(doc(db, 'posts', postId));
      alert('Yazı başarıyla silindi!');
      navigate('/');
    } catch (error: any) {
      console.error('Silme hatası:', error);
      alert('Silme hatası: ' + error.message);
    }
  };

  const handleLike = async () => {
    if (!user || !id || liked) return;
    try {
      await updateDoc(doc(db, 'posts', id), {
        likeCount: increment(1)
      });
      setLiked(true);
      setPost(prev => prev ? { ...prev, likeCount: prev.likeCount + 1 } : null);
    } catch (error) {
      console.error('Beğeni eklenirken hata:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = user?.uid === post.authorId;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Geri Dön
      </button>

      <article className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl">
        {post.coverImageUrl && (
          <div className="aspect-video w-full overflow-hidden bg-zinc-100">
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <div className="p-6 sm:p-10">
          <div className="mb-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700"
              >
                <Tag className="h-3.5 w-3.5" />
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mb-6 text-3xl font-extrabold text-zinc-900 sm:text-5xl">
            {post.title}
          </h1>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-100 py-4 text-sm text-zinc-500">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold">
                  {post.authorName[0].toUpperCase()}
                </div>
                <span className="font-medium text-zinc-900">{post.authorName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 relative z-10">
              {/* TEST: Herkes silsin diye isAuthor kontrolünü geçici olarak kaldırdık */}
              <Link
                to={`/edit/${post.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 font-medium text-zinc-600 transition-all hover:bg-zinc-200 cursor-pointer pointer-events-auto"
              >
                <Edit className="h-4 w-4" />
                Düzenle
              </Link>
              <button
                onClick={() => handleDelete(post.id)}
                className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 font-medium text-red-600 transition-all hover:bg-red-100 cursor-pointer pointer-events-auto relative z-20"
                style={{ cursor: 'pointer', pointerEvents: 'auto' }}
              >
                <Trash2 className="h-4 w-4" />
                Sil
              </button>
            </div>
          </div>

          <div className="prose prose-indigo max-w-none whitespace-pre-wrap text-lg leading-relaxed text-zinc-700">
            {post.content}
          </div>

          <div className="mt-12 flex items-center gap-4 border-t border-zinc-100 pt-8">
            <button
              onClick={handleLike}
              disabled={!user || liked}
              className={`flex items-center gap-2 rounded-full px-6 py-2.5 font-semibold transition-all active:scale-95 ${
                liked 
                  ? 'bg-red-500 text-white shadow-lg shadow-red-200' 
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
              {post.likeCount} Beğeni
            </button>
            <button className="flex items-center gap-2 rounded-full bg-zinc-100 px-6 py-2.5 font-semibold text-zinc-600 transition-all hover:bg-zinc-200 active:scale-95">
              <Share2 className="h-5 w-5" />
              Paylaş
            </button>
          </div>

          <CommentSection postId={post.id} postAuthorId={post.authorId} />
        </div>
      </article>
    </div>
  );
};

export default PostDetail;
