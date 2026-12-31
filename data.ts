import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { CommentWithProfile, PostWithProfile, Profile } from '@/lib/types';

/**
 * Fetch feed posts with author profiles and the viewer's like state.
 * feedMode 'following' filters to posts from people the viewer follows
 * (plus their own); 'all' returns everything, newest first.
 */
export async function fetchFeed(viewerId: string, feedMode: 'following' | 'all') {
  let followingIds: string[] = [];
  if (feedMode === 'following') {
    const { data: follows, error: followError } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', viewerId);
    if (followError) throw followError;
    followingIds = (follows ?? []).map((f) => f.following_id as string);
    followingIds.push(viewerId);
  }

  let query = supabase
    .from('posts')
    .select(
      `id, user_id, caption, image_url, created_at,
       profiles ( id, username, display_name, avatar_url )`
    )
    .order('created_at', { ascending: false })
    .limit(50);

  if (feedMode === 'following') {
    query = query.in('user_id', followingIds);
  }

  const { data: posts, error } = await query;
  if (error) throw error;
  const rows = (posts ?? []) as unknown as PostWithProfile[];

  const postIds = rows.map((p) => p.id);
  const { data: likes, error: likesError } = await supabase
    .from('likes')
    .select('post_id, user_id')
    .in('post_id', postIds.length ? postIds : ['00000000-0000-0000-0000-000000000000']);
  if (likesError) throw likesError;

  const { data: commentCounts, error: commentsError } = await supabase
    .from('comments')
    .select('post_id')
    .in('post_id', postIds.length ? postIds : ['00000000-0000-0000-0000-000000000000']);
  if (commentsError) throw commentsError;

  const likeCounts = new Map<string, number>();
  const likedByMe = new Set<string>();
  for (const like of likes ?? []) {
    likeCounts.set(like.post_id, (likeCounts.get(like.post_id) ?? 0) + 1);
    if (like.user_id === viewerId) likedByMe.add(like.post_id);
  }
  const commentCountsMap = new Map<string, number>();
  for (const c of commentCounts ?? []) {
    commentCountsMap.set(c.post_id, (commentCountsMap.get(c.post_id) ?? 0) + 1);
  }

  return rows.map((post) => ({
    post,
    likeCount: likeCounts.get(post.id) ?? 0,
    likedByMe: likedByMe.has(post.id),
    commentCount: commentCountsMap.get(post.id) ?? 0,
  }));
}

export async function fetchComments(postId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select(
      `id, post_id, user_id, content, created_at,
       profiles ( id, username, avatar_url )`
    )
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as CommentWithProfile[];
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function uploadPostImage(file: File, userId: string): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('media')
    .upload(path, file, { cacheControl: '3600', upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadAvatar(file: File, userId: string): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `avatars/${userId}.${ext}`;
  const { error } = await supabase.storage
    .from('media')
    .upload(path, file, { cacheControl: '3600', upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`;
}
