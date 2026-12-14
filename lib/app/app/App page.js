'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Menu() {
  const [items, setItems] = useState([])
  const [cart, setCart] = useState({})
  const [table, setTable] = useState('')
  const [token, setToken] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    setTable(p.get('table') || '')
    setToken(p.get('t') || '')
    supabase.from('menu_items').select('*').order('category').then(({ data }) => setItems(data || []))
  }, [])

  const add = (id) => setCart({ ...cart, [id]: (cart[id] || 0) + 1 })
  const remove = (id) => setCart({ ...cart, [id]: Math.max((cart[id] || 0) - 1, 0) })

  const chosen = items.filter((i) => cart[i.id] > 0)
  const subtotal = chosen.reduce((s, i) => s + i.price * cart[i.id], 0)

  const place = async () => {
    const { data: t } = await supabase.from('tables').select('*').eq('table_number', Number(table)).eq('qr_token', token).single()
    if (!t) { setMsg('Invalid table QR'); return }
    const tax = Math.round(subtotal * 0.05)
    const code = 'ORD-' + Math.floor(1000 + Math.random() * 9000)
    const { error } = await supabase.from('orders').insert({
      order_code: code,
      table_number: Number(table),
      items: chosen.map((i) => ({ name: i.name, qty: cart[i.id], price: i.price })),
      subtotal, tax, total: subtotal + tax,
      payment_mode: 'counter'
    })
    if (error) { setMsg('Error: ' + error.message); return }
    window.location.href = '/order?code=' + code
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <h2>Scan and Order - Table {table}</h2>
      {items.map((i) => (
        <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #ddd', opacity: i.is_available ? 1 : 0.4 }}>
          <div>
            <b>{i.name}</b> {i.is_veg ? '🟢' : '🔴'}<br />
            Rs. {i.price}
          </div>
          {i.is_available ? (
            <div>
              <button onClick={() => remove(i.id)}>-</button> {cart[i.id] || 0} <button onClick={() => add(i.id)}>+</button>
            </div>
          ) : <span>Out of stock</span>}
        </div>
      ))}
      <h3>Subtotal: Rs. {subtotal}</h3>
      <button disabled={subtotal === 0} onClick={place} style={{ width: '100%', padding: 14, fontSize: 18 }}>Place Order</button>
      <p>{msg}</p>
    </div>
  )
}
