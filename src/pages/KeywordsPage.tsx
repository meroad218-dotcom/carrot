import React, { useState, useEffect } from 'react';
import { supabase, Keyword } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Tag, Plus, Trash2, Edit2, X, Check } from 'lucide-react';

export function KeywordsPage() {
  const { user } = useAuth();
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      loadKeywords();
    }
  }, [user]);

  const loadKeywords = async () => {
    if (!user) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('keywords')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setKeywords(data || []);
    } catch (err) {
      console.error('Error loading keywords:', err);
    } finally {
      setLoading(false);
    }
  };

  const addKeyword = async () => {
    if (!user) return;
    setError('');

    if (!newKeyword.trim()) {
      setError('키워드를 입력해주세요');
      return;
    }

    if (keywords.length >= 10) {
      setError('최대 10개까지 등록할 수 있습니다');
      return;
    }

    if (keywords.some((k) => k.keyword === newKeyword.trim())) {
      setError('이미 등록된 키워드입니다');
      return;
    }

    try {
      const { data, error: insertError } = await supabase
        .from('keywords')
        .insert({ user_id: user.id, keyword: newKeyword.trim() })
        .select()
        .single();

      if (insertError) throw insertError;
      setKeywords([data, ...keywords]);
      setNewKeyword('');
    } catch (err) {
      setError('키워드 추가에 실패했습니다');
      console.error('Error adding keyword:', err);
    }
  };

  const updateKeyword = async (id: string) => {
    if (!editingValue.trim()) {
      setError('키워드를 입력해주세요');
      return;
    }

    if (keywords.some((k) => k.id !== id && k.keyword === editingValue.trim())) {
      setError('이미 등록된 키워드입니다');
      return;
    }

    try {
      const { error: updateError } = await supabase
        .from('keywords')
        .update({ keyword: editingValue.trim() })
        .eq('id', id);

      if (updateError) throw updateError;

      setKeywords(
        keywords.map((k) => (k.id === id ? { ...k, keyword: editingValue.trim() } : k))
      );
      setEditingId(null);
      setEditingValue('');
      setError('');
    } catch (err) {
      setError('키워드 수정에 실패했습니다');
      console.error('Error updating keyword:', err);
    }
  };

  const deleteKeyword = async (id: string) => {
    try {
      const { error: deleteError } = await supabase.from('keywords').delete().eq('id', id);

      if (deleteError) throw deleteError;
      setKeywords(keywords.filter((k) => k.id !== id));
    } catch (err) {
      console.error('Error deleting keyword:', err);
    }
  };

  const startEditing = (keyword: Keyword) => {
    setEditingId(keyword.id);
    setEditingValue(keyword.keyword);
    setError('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue('');
    setError('');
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
          <Tag className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">알림 키워드 설정</h1>
        </div>
        <p className="text-gray-600">
          관심 키워드를 등록하면 관련 공지사항이 올라올 때 이메일 알림을 받을 수 있습니다
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-lg mb-4">새 키워드 추가</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
            placeholder="키워드 입력"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={addKeyword}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            추가
          </button>
        </div>
        <div className="mt-3 text-sm text-gray-600">
          {keywords.length} / 10개 등록됨
        </div>
        {error && <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-lg mb-4">등록된 키워드</h2>
        {keywords.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Tag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>등록된 키워드가 없습니다</p>
          </div>
        ) : (
          <div className="space-y-2">
            {keywords.map((keyword) => (
              <div
                key={keyword.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                {editingId === keyword.id ? (
                  <>
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && updateKeyword(keyword.id)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      autoFocus
                    />
                    <button
                      onClick={() => updateKeyword(keyword.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                      title="저장"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition"
                      title="취소"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 flex-1">
                      <Tag className="w-4 h-4 text-gray-600" />
                      <span className="font-medium text-gray-900">{keyword.keyword}</span>
                    </div>
                    <button
                      onClick={() => startEditing(keyword)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="수정"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteKeyword(keyword.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="삭제"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
