export default function Footer() {
  return (
    <footer className="bg-white border-t mt-20">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-bold text-brand-dark mb-1">📞 Telephone</p>
            <a href="tel:+201271317480" className="text-gray-500 text-sm hover:text-brand-teal">
              +20 127 131 748
            </a>
          </div>
          <div>
            <p className="font-bold text-brand-dark mb-1">✉ E-mail</p>
            <a href="mailto:gemaaymohamed@gmail.com" className="text-gray-500 text-sm hover:text-brand-teal">
              gemaaymohamed@gmail.com
            </a>
          </div>
          <div>
            <p className="font-bold text-brand-dark mb-2">Follow me</p>
            <div className="flex gap-3">
              <a href="https://www.linkedin.com/in/mohamed-gemaay-00a8b3400/" target="_blank" rel="noreferrer"
                className="w-8 h-8 rounded-md bg-[#0077B5] text-white text-xs font-bold flex items-center justify-center hover:opacity-80">
                in
              </a>
              <a href="https://www.facebook.com/mohamed.gemaay.12?locale=fr_FR" target="_blank" rel="noreferrer"
                className="w-8 h-8 rounded-md bg-[#1877F2] text-white text-xs font-bold flex items-center justify-center hover:opacity-80">
                f
              </a>
              <a href="https://wa.me/201271317480" target="_blank" rel="noreferrer"
                className="w-8 h-8 rounded-md bg-[#25D366] text-white text-xs font-bold flex items-center justify-center hover:opacity-80">
                W
              </a>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-4 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Mohamed Gemaay — Agricultural Landscape Engineer · Cairo, Egypt
        </div>
      </div>
    </footer>
  )
}
