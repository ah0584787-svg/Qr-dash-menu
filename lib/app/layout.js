export const metadata = { title: 'Order Here' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'sans-serif', background: '#faf7f2' }}>
        {children}
      </body>
    </html>
  )
}
