import React from 'react';
import { Link } from 'react-router-dom';
import { Post } from '../types';
import { formatDate } from '../lib/utils';
import { Tag, User as UserIcon, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all hover:border-indigo-200 hover:shadow-xl"
    >
      <Link to={`/post/${post.id}`}>
        <div className="aspect-video w-full overflow-hidden bg-zinc-100">
          {post.coverImageUrl ? (
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-400">
              Görsel Yok
            </div>
          )}
        </div>
      </Link>

      <div className="p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              <Tag className="h-3 w-3" />
              {tag}
            </span>
          ))}
        </div>

        <Link to={`/post/${post.id}`}>
          <h3 className="mb-2 line-clamp-2 text-xl font-bold text-zinc-900 transition-colors group-hover:text-indigo-600">
            {post.title}
          </h3>
        </Link>

        <p className="mb-4 line-clamp-3 text-sm text-zinc-600">
          {post.content.replace(/<[^>]*>/g, '')}
        </p>

        <div className="flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <UserIcon className="h-3.5 w-3.5" />
            <span>{post.authorName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(post.createdAt)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCard;
