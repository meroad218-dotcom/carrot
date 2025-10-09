import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, Notification, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Tag } from 'lucide-react';

interface NotificationWithPost extends Notification {
  post?: Post;
}

export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationWithPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*, post:posts(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotifications(data || []);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);

      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">알림</h1>
        </div>
        <p className="text-gray-600">관심 키워드와 관련된 새 공지사항 알림입니다</p>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">아직 알림이 없습니다</p>
          <Link
            to="/keywords"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            키워드 설정하기
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Link
              key={notification.id}
              to={`/posts/${notification.post_id}`}
              onClick={() => !notification.is_read && markAsRead(notification.id)}
              className={`block p-4 rounded-xl border transition ${
                notification.is_read
                  ? 'bg-white border-gray-200 hover:shadow-md'
                  : 'bg-blue-50 border-blue-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    notification.is_read ? 'bg-gray-100' : 'bg-blue-100'
                  }`}
                >
                  <Tag className={`w-5 h-5 ${notification.is_read ? 'text-gray-600' : 'text-blue-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-sm text-gray-600">
                      키워드 "<span className="font-semibold text-blue-600">{notification.keyword}</span>"
                      와(과) 일치하는 새 게시글
                    </span>
                    {!notification.is_read && (
                      <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full"></span>
                    )}
                  </div>
                  {notification.post && (
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                      {notification.post.title}
                    </h3>
                  )}
                  <p className="text-sm text-gray-500">
                    {new Date(notification.created_at).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
