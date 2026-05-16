import React from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import axios from '../lib/axios'
import { ToastProvider } from '../contexts/ToastContext'

export default function Layout() {
  const navigate = useNavigate()

  const logout = async () => {
    try {
      await axios.post('/api/logout')
      navigate('/login')
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-600">
        <header className="bg-white shadow-sm sticky top-0 z-30 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <Link to="/dashboard" className="text-xl font-bold text-gray-800 tracking-tight flex items-center group">
              <span className="text-indigo-600 mr-2 group-hover:scale-110 transition-transform">✦</span>
              <span>域名管理中心</span>
            </Link>
            <nav className="flex space-x-6 items-center">
               <Link to="/dashboard" className="text-gray-500 hover:text-indigo-600 transition-colors font-medium">控制台</Link>
               <button onClick={logout} className="text-sm bg-gray-50 hover:bg-red-50 text-gray-600 hover:text-red-600 px-4 py-2 rounded-xl transition-all border border-gray-100 hover:border-red-100 font-medium">退出登录</button>
            </nav>
          </div>
        </header>
        <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10">
          <Outlet />
        </main>
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-6 text-center text-gray-400 text-sm">
            &copy; 2025 域名管理系统 (Domain Management System). All rights reserved.
          </div>
        </footer>
      </div>
    </ToastProvider>
  )
}
