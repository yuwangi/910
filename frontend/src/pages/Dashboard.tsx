import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from '../lib/axios'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../contexts/ToastContext'

interface MainDomain {
  id: number
  domain: string
  description: string
  sub_domains_count: number
  created_at: string
}

export default function Dashboard() {
  const [domains, setDomains] = useState<MainDomain[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newDomain, setNewDomain] = useState({ domain: '', description: '' })
  const [error, setError] = useState('')
  
  // Delete confirmation state
  const [deleteId, setDeleteId] = useState<number | null>(null)
  
  const { addToast } = useToast()

  const fetchDomains = async () => {
    try {
      const res = await axios.get('/api/domains')
      setDomains(res.data)
    } catch (e) {
      console.error(e)
      addToast('获取域名列表失败', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDomains()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    // Domain validation
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+$/
    if (!domainRegex.test(newDomain.domain)) {
      setError('请输入有效的域名格式（例如：example.com）')
      addToast('域名格式不正确', 'error')
      return
    }

    try {
      await axios.post('/api/domains', newDomain)
      setShowModal(false)
      setNewDomain({ domain: '', description: '' })
      addToast('添加主域名成功', 'success')
      fetchDomains()
    } catch (e: any) {
      const msg = e.response?.data?.message || '添加域名失败'
      setError(msg)
      addToast(msg, 'error')
    }
  }

  const handleDeleteClick = (id: number) => {
    setDeleteId(id)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    
    try {
      await axios.delete(`/api/domains/${deleteId}`)
      addToast('删除成功', 'success')
      fetchDomains()
    } catch (e) {
      addToast('删除失败', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">主域名管理</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center font-medium"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          添加主域名
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {domains.map(d => (
            <div key={d.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-6 border border-gray-100 flex flex-col group">
              <div className="flex justify-between items-start mb-3">
                <Link to={`/domains/${d.id}`} className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 truncate block flex-1 transition-colors" title={d.domain}>
                  {d.domain}
                </Link>
                <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full ml-2 whitespace-nowrap">
                  {d.sub_domains_count} 个子域名
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-6 flex-grow line-clamp-3">{d.description || '暂无描述'}</p>
              
              {/* Action Buttons */}
              <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between gap-3">
                 <Link 
                    to={`/domains/${d.id}`}
                    className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-sm font-medium py-2 px-3 rounded-lg text-center transition-colors flex items-center justify-center"
                 >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    管理子域名
                 </Link>
                 <button 
                    onClick={() => handleDeleteClick(d.id)} 
                    className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    title="删除域名"
                 >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                 </button>
              </div>
            </div>
          ))}
          {domains.length === 0 && (
             <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                暂无域名，请点击右上角添加
             </div>
          )}
        </div>
      )}

      {/* Add Domain Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 transform scale-100 transition-transform">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">添加主域名</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-700 mb-2">域名地址</label>
                <input 
                  type="text" 
                  required 
                  className="w-full border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent p-3 bg-gray-50 transition-all"
                  placeholder="例如：example.com"
                  value={newDomain.domain}
                  onChange={e => setNewDomain({...newDomain, domain: e.target.value})}
                />
              </div>
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-2">域名描述</label>
                <textarea 
                  className="w-full border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent p-3 bg-gray-50 transition-all h-24 resize-none"
                  placeholder="请输入该域名的用途说明..."
                  value={newDomain.description}
                  onChange={e => setNewDomain({...newDomain, description: e.target.value})}
                ></textarea>
              </div>
              {error && <p className="text-red-500 text-sm mb-4 bg-red-50 p-2 rounded">{error}</p>}
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium">取消</button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all font-medium">确认添加</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteId !== null}
        title="删除确认"
        message="确定要删除这个主域名吗？删除后其下所有子域名也将无法访问。"
        confirmText="删除"
        cancelText="取消"
        isDestructive={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
