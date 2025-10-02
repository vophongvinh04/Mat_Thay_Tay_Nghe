import type { FC } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AvatarDropdown from './AvatarDropdown';
import logoImage from '../assets/images/logo.png';

const Header: FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="bg-white w-full">
      <div className="mx-auto w-[1512px] h-[98px] px-6 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center">
          <img 
            src={logoImage} 
            alt="VoiceSign" 
            className="w-[132.75px] h-[89.06px] object-contain"
          />
        </NavLink>

        {/* Navigation */}
        <nav className="flex items-center gap-8">
          <NavLink 
            to="/" 
            end
            className={({ isActive }) => 
              `text-[19px] font-oswald font-medium transition-colors ${
                isActive ? 'text-[#0066FF]' : 'text-[#0066FF] hover:opacity-80'
              }`
            }
          >
            Trang chủ
          </NavLink>
          <NavLink 
            to="/huong-dan"
            className={({ isActive }) => 
              `text-[19px] font-oswald font-medium transition-colors ${
                isActive ? 'text-[#0066FF]' : 'text-[#0066FF] hover:opacity-80'
              }`
            }
          >
            Hướng dẫn
          </NavLink>
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <AvatarDropdown />
          ) : (
            <>
              <NavLink
                to="/register"
                className="w-[138px] h-[39px] flex items-center justify-center text-[15px] font-oswald font-medium text-[#0066FF] border border-[#0066FF] transition-colors hover:bg-blue-50"
              >
                Đăng kí
              </NavLink>
              <NavLink
                to="/login"
                className="w-[143px] h-[39px] flex items-center justify-center text-[15px] font-oswald font-medium text-white bg-[#0066FF] transition-colors hover:bg-blue-700"
              >
                Đăng nhập
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;