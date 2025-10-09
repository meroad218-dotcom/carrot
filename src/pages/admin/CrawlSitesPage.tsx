import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Edit2, Trash2, Power, PowerOff, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface SubUrl {
  name: string;
  url: string;
}

interface CrawlSite {
  id: string;
  site_name: string;
  site_url: string;
  site_description: string | null;
  sub_urls: SubUrl[] | null;
  crawl_policy: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function CrawlSitesPage() {
  const [sites, setSites] = useState<CrawlSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSite, setEditingSite] = useState<CrawlSite | null>(null);
  const [formData, setFormData] = useState({
    site_name: '',
    site_url: '',
    site_description: '',
  });
  const [subUrls, setSubUrls] = useState<SubUrl[]>([]);

  useEffect(() => {
    loadSites();
  }, []);

  const loadSites = async () => {
    try {
      const { data, error } = await supabase
        .from('crawl_sites')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSites(data || []);
    } catch (error) {
      console.error('크롤링 사이트 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const siteData = {
        site_name: formData.site_name,
        site_url: formData.site_url,
        site_description: formData.site_description || null,
        sub_urls: subUrls.length > 0 ? subUrls : null,
      };

      if (editingSite) {
        const { error } = await supabase
          .from('crawl_sites')
          .update(siteData)
          .eq('id', editingSite.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('crawl_sites')
          .insert([siteData]);

        if (error) throw error;
      }

      setFormData({ site_name: '', site_url: '', site_description: '' });
      setSubUrls([]);
      setShowAddModal(false);
      setEditingSite(null);
      loadSites();
    } catch (error) {
      console.error('사이트 저장 실패:', error);
      alert('사이트 저장에 실패했습니다.');
    }
  };

  const handleEdit = (site: CrawlSite) => {
    setEditingSite(site);
    setFormData({
      site_name: site.site_name,
      site_url: site.site_url,
      site_description: site.site_description || '',
    });
    setSubUrls(site.sub_urls || []);
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      const { error } = await supabase
        .from('crawl_sites')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadSites();
    } catch (error) {
      console.error('사이트 삭제 실패:', error);
      alert('사이트 삭제에 실패했습니다.');
    }
  };

  const handleToggleActive = async (site: CrawlSite) => {
    try {
      const { error } = await supabase
        .from('crawl_sites')
        .update({ is_active: !site.is_active })
        .eq('id', site.id);

      if (error) throw error;
      loadSites();
    } catch (error) {
      console.error('상태 변경 실패:', error);
      alert('상태 변경에 실패했습니다.');
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingSite(null);
    setFormData({ site_name: '', site_url: '', site_description: '' });
    setSubUrls([]);
  };

  const handleAddSubUrl = () => {
    setSubUrls([...subUrls, { name: '', url: '' }]);
  };

  const handleRemoveSubUrl = (index: number) => {
    setSubUrls(subUrls.filter((_, i) => i !== index));
  };

  const handleSubUrlChange = (index: number, field: 'name' | 'url', value: string) => {
    const updated = [...subUrls];
    updated[index][field] = value;
    setSubUrls(updated);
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
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white p-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Link to="/admin" className="hover:text-gray-300">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">크롤링 사이트 관리</h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">총 {sites.length}개의 크롤링 사이트</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-5 h-5" />
            사이트 추가
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {sites.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              등록된 크롤링 사이트가 없습니다.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      사이트 이름
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      사이트 주소
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      사이트 설명
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      하위 URL
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      상태
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      등록일
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      작업
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sites.map(site => (
                    <tr key={site.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-bold text-gray-900">
                        {site.site_name}
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={site.site_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {site.site_url}
                        </a>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {site.site_description || '-'}
                      </td>
                      <td className="px-6 py-4">
                        {site.sub_urls && site.sub_urls.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {site.sub_urls.slice(0, 3).map((subUrl, idx) => (
                              <a
                                key={idx}
                                href={subUrl.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-blue-100 hover:text-blue-600 transition"
                                title={subUrl.url}
                              >
                                {subUrl.name}
                              </a>
                            ))}
                            {site.sub_urls.length > 3 && (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                +{site.sub_urls.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            site.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {site.is_active ? '활성' : '비활성'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(site.created_at).toLocaleDateString('ko-KR')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleToggleActive(site)}
                            className={`p-2 rounded-lg transition ${
                              site.is_active
                                ? 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                : 'bg-green-100 hover:bg-green-200 text-green-600'
                            }`}
                            title={site.is_active ? '비활성화' : '활성화'}
                          >
                            {site.is_active ? (
                              <PowerOff className="w-4 h-4" />
                            ) : (
                              <Power className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleEdit(site)}
                            className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition"
                            title="수정"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(site.id)}
                            className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingSite ? '사이트 수정' : '사이트 추가'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    사이트 이름 *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.site_name}
                    onChange={e => setFormData({ ...formData, site_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="예: 서울시 공지사항"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    사이트 URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.site_url}
                    onChange={e => setFormData({ ...formData, site_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    사이트 설명
                  </label>
                  <textarea
                    value={formData.site_description}
                    onChange={e =>
                      setFormData({ ...formData, site_description: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="사이트에 대한 설명을 입력하세요"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      하위 URL
                    </label>
                    <button
                      type="button"
                      onClick={handleAddSubUrl}
                      className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      <Plus className="w-4 h-4" />
                      추가
                    </button>
                  </div>

                  {subUrls.length === 0 ? (
                    <p className="text-sm text-gray-500 py-4 text-center bg-gray-50 rounded-lg border border-gray-200">
                      하위 URL을 추가하려면 위의 추가 버튼을 클릭하세요
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {subUrls.map((subUrl, index) => (
                        <div key={index} className="flex gap-2 items-start">
                          <div className="flex-1 space-y-2">
                            <input
                              type="text"
                              value={subUrl.name}
                              onChange={e => handleSubUrlChange(index, 'name', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              placeholder="페이지 이름 또는 설명"
                            />
                            <input
                              type="url"
                              value={subUrl.url}
                              onChange={e => handleSubUrlChange(index, 'url', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              placeholder="https://example.com/page"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubUrl(index)}
                            className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition mt-0.5"
                            title="삭제"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingSite ? '수정하기' : '추가하기'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  취소
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
