'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

const steps = ['pending', 'preparing', 'ready', 'served']
const labels = ['Order Placed', 'Preparing', 'Ready', 'Served']

export default function Track() {
  const [order, setOrder] = useState(null)
  const [code, setCode] = useState('')

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('code') || ''
    setCode(c)
    const load = () =>
      supabase.from('orders').select('*').eq('order_code', c).maybeSingle().then(({ data }) => setOrder(data))
    load()
    const timer = setInterval(load, 5000)
    return () => clearInterval(timer)
  }, [])

  if (!order) return <p style={{ padding: 16 }}>Loading order {code}...</p>
  const now = steps.indexOf(order.status)

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <h2>Order {order.order_code}</h2>
      <p>Table {order.table_number}</p>
      {labels.map((l, i) => (
        <div key={l} style={{ padding: 10, margin: '6px 0', borderRadius: 8, background: i <= now ? '#c8f7c5' : '#eee' }}>
          {i <= now ? '✔ ' : ''}{l}
        </div>
      ))}
      <h3>Total: Rs. {order.total}</h3>
      <p>Pay at the counter when you leave.</p>
    </div>
  )
                                                                                 }
