import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from '../lib/axios'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../contexts/ToastContext'

// Configure Echo
window.Pusher = Pusher
const echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: window.location.hostname,
  wsPort: parseInt(import.meta.env.VITE_REVERB_PORT || '8080'),
  wssPort: parseInt(import.meta.env.VITE_REVERB_PORT || '8080'),
  forceTLS: false,
  encrypted: false,
  disableStats: true,
  enabledTransports: ['ws'],
})

interface SubDomain {
  id: number
  sub_domain: string
  status: boolean
  created_at: string
}

export default function DomainDetail() {
  const { id } = useParams()
  const [subDomains, setSubDomains] = useState<SubDomain[]>([])
  const [loading, setLoading] = useState(true)
  const [newSub, setNewSub] = useState('')
  
  // Delete confirmation
  const [deleteId, setDeleteId] = useState<number | null>(null)
  
  const { addToast } = useToast()

  const fetchSubs = async () => {
    try {
      const res = await axios.get(`/api/domains/${id}/subdomains`)
      setSubDomains(res.data)
    } catch (e) {
      console.error(e)
      addToast('获取子域名列表失败', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubs()
    
    // Listen for WS
    const channel = echo.channel(`domains.${id}`)
    channel.listen('SubDomainAdded', (e: any) => {
        console.log('WS Event:', e)
        addToast(`收到 WebSocket 消息: ${e.sub_domain} 已添加`, 'info')
        fetchSubs() // Refresh on event
    })

    return () => {
      echo.leave(`domains.${id}`)
    }
  }, [id])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post(`/api/domains/${id}/subdomains`, {
        sub_domain: newSub,
        status: true
      })
      setNewSub('')
      addToast('添加子域名成功', 'success')
      fetchSubs()
    } catch (e) {
      addToast('添加失败', 'error')
    }
  }

  const handleDeleteClick = (subId: number) => {
    setDeleteId(subId)
  }

  const handleConfirmDelete = async () => {
    if (!deleteId) return
    try {
      await axios.delete(`/api/subdomains/${deleteId}`)
      addToast('删除成功', 'success')
      fetchSubs()
    } catch (e) {
      addToast('删除失败', 'error')
    } finally {
      setDeleteId(null)
    }
  }
  
  const requestRandomSubdomain = async () => {
     try {
       await axios.post('/api/ws/request-subdomain', { main_domain_id: id })
       addToast('已发送 WebSocket 请求', 'success')
     } catch(e) {
         console.error(e)
         addToast('请求发送失败', 'error')
     }
  }

  return (
    <div>
      <div className="flex items-center mb-8 space-x-4">
        <Link to="/dashboard" className="text-gray-400 hover:text-indigo-600 transition-colors bg-white rounded-full p-2 shadow-sm border border-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </Link>
        <h2 className="text-2xl font-bold text-gray-800">子域名详情管理</h2>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">快速添加子域名</h3>
        <form onSubmit={handleAdd} className="flex gap-4">
            <input 
              type="text" 
              required
              className="flex-1 border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent p-3 bg-gray-50 transition-all"
              placeholder="输入子域名前缀（例如：blog）"
              value={newSub}
              onChange={e => setNewSub(e.target.value)}
            />
            <button type="submit" className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 font-medium">添加子域名</button>
        </form>
      </div>

       <div className="mb-4 flex justify-end">
            <button onClick={requestRandomSubdomain} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
                 <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                 测试 WebSocket 请求
            </button>
       </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">子域名</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">添加时间</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-50">
            {subDomains.map(sub => (
              <tr key={sub.id} className="hover:bg-gray-50/80 transition-colors">
                <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900">{sub.sub_domain}</td>
                <td className="px-6 py-5 whitespace-nowrap text-sm">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${sub.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {sub.status ? '使用中' : '已停用'}
                  </span>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500">{new Date(sub.created_at).toLocaleString('zh-CN')}</td>
                <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleDeleteClick(sub.id)} className="text-red-400 hover:text-red-600 transition-colors bg-red-50 hover:bg-red-100 px-4 py-1.5 rounded-lg text-xs font-semibold">删除</button>
                </td>
              </tr>
            ))}
            {subDomains.length === 0 && (
                <tr>
                    <td colSpan={4} className="px-6 py-16 text-center text-gray-400">
                        <div className="flex flex-col items-center">
                            <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                            暂无子域名记录
                        </div>
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

       {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteId !== null}
        title="删除确认"
        message="确定要删除该子域名吗？"
        confirmText="删除"
        cancelText="取消"
        isDestructive={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
