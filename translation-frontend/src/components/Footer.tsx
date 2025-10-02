import type { FC } from 'react';
import logoImage from '../assets/images/logo.png';

const Footer: FC = () => {
  return (
    <footer className="w-full text-white" style={{background: 'linear-gradient(85.52deg, #091F5B 35.7%, #1342C1 102.69%)'}}>
      <div className="mx-auto w-[1512px] max-w-full px-6 py-12">
        {/* Top Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-12">
          {/* Left Content */}
          <div className="flex-1 max-w-4xl">
            {/* Title */}
            <h1 className="text-4xl lg:text-5xl font-oswald font-bold text-white mb-4">
              SignMTTN
            </h1>
            
            {/* Description */}
            <p className="text-lg font-oswald text-white leading-relaxed max-w-3xl">
              SignMTTN thuộc khuôn khổ của dự án cộng đồng của sinh viên Trường Đại học FPT với mục tiêu phá bỏ rào cản, kết nối cộng đồng với văn hoá của người Điếc.
            </p>
          </div>

          {/* Right Logo */}
          <div className="flex-shrink-0">
            <img
              src={logoImage}
              alt="SignMTTN Logo"
              className="w-24 h-24 lg:w-28 lg:h-28 object-contain"
            />
          </div>
        </div>

        {/* Middle Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-oswald font-semibold text-white mb-6">
            Liên hệ
          </h3>
          <div className="flex gap-4">
            {/* Facebook Icon */}
            <a
              href="https://www.facebook.com/MatThayTayNghe"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Facebook"
            >
              <svg
                className="w-5 h-5 text-[#091F5B]"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </a>
            
            {/* YouTube Icon */}
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-white rounded flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="YouTube"
            >
              <svg
                className="w-5 h-5 text-[#091F5B]"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Bottom Section */}
        <div>
          {/* Separator Line */}
          <div className="w-full h-px bg-white mb-6"></div>
          
          {/* Copyright and Legal Links */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Copyright */}
            <p className="text-base font-oswald text-white">
              Bản quyền © 2025 Mắt Thấy Tay Nghe. Bảo lưu mọi quyền.
            </p>
            
            {/* Legal Links */}
            <div className="flex flex-wrap gap-4">
              <a 
                href="/privacy" 
                className="text-base font-oswald text-white hover:text-gray-300 transition-colors"
              >
                Chính Sách Quyền Riêng Tư
              </a>
              <span className="text-base font-oswald text-white">|</span>
              <a 
                href="/terms" 
                className="text-base font-oswald text-white hover:text-gray-300 transition-colors"
              >
                Điều Khoản Sử Dụng
              </a>
              <span className="text-base font-oswald text-white">|</span>
              <a 
                href="/legal" 
                className="text-base font-oswald text-white hover:text-gray-300 transition-colors"
              >
                Pháp Lý
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;