import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Comment } from '../types';
import { formatDate } from '../lib/utils';
import { Send, Trash2, MessageSquare } from 'lucide-react';

interface CommentSectionProps {
  postId: string;
  postAuthorId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ postId, postAuthorId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!postId) return;
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Comment[];
      setComments(commentsData);
    }, (error) => {
      console.error("Yorumlar yüklenirken hata:", error);
    });

    return unsubscribe;
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'posts', postId, 'comments'), {
        authorId: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Anonim',
        text: newComment.trim(),
        createdAt: Timestamp.now()
      });
      setNewComment('');
    } catch (error: any) {
      console.error("Yorum eklenirken hata oluştu:", error);
      alert("Yorum eklenemedi: " + (error.message || "Bilinmeyen hata"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    console.log('YORUM SİLME BUTONUNA BASILDI!', commentId);
    if (!commentId) return alert('Hata: Silinecek yorum ID’si bulunamadı!');
    if (!window.confirm('Yorumu silmek istediğinize emin misiniz?')) return;
    try {
      await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
      alert('Yorum başarıyla silindi!');
    } catch (error: any) {
      console.error('Silme hatası:', error);
      alert('Silme hatası: ' + error.message);
    }
  };

  return (
    <div className="mt-12 border-t border-zinc-200 pt-8">
      <div className="mb-6 flex items-center gap-2 text-xl font-bold text-zinc-900">
        <MessageSquare className="h-6 w-6 text-indigo-600" />
        <h2>Yorumlar ({comments.length})</h2>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Düşüncelerinizi paylaşın..."
              className="w-full rounded-2xl border border-zinc-200 p-4 pr-12 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              rows={3}
            />
            <button
              type="submit"
              disabled={!newComment.trim() || isSubmitting}
              className="absolute bottom-4 right-4 rounded-full bg-indigo-600 p-2 text-white transition-all hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-2xl bg-zinc-50 p-4 text-center text-sm text-zinc-600">
          Yorum yapabilmek için lütfen <Link to="/login" className="font-semibold text-indigo-600 hover:underline">giriş yapın</Link>.
        </div>
      )}

      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold">
              {comment.authorName[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-zinc-900">{comment.authorName}</h4>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-500">{formatDate(comment.createdAt)}</span>
                  {/* TEST: Herkes silsin diye yetki kontrolünü geçici olarak kaldırdık */}
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer pointer-events-auto relative z-10"
                    style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                    title="Yorumu Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-1 text-sm text-zinc-700">{comment.text}</p>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-center text-sm text-zinc-500">Henüz yorum yapılmamış. İlk yorumu siz yapın!</p>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
