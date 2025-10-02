import type { FC, ReactNode } from 'react';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import avatarImage from '../assets/images/avatar.jpg';
import {
  HomeIcon,
  ChartBarIcon,
  BellIcon,
  ClockIcon,
  ArrowRightOnRectangleIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';

interface DropdownItemProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
}

const DropdownItem: FC<DropdownItemProps> = ({ 
  icon, 
  label, 
  onClick, 
  isToggle = false, 
  toggleValue = false, 
  onToggle 
}) => {
  if (isToggle) {
    return (
      <div className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 text-[#0050DF]">
            {icon}
          </div>
          <span className="text-sm font-oswald text-[#0050DF]">{label}</span>
        </div>
        <button
          onClick={() => onToggle?.(!toggleValue)}
          className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
            toggleValue ? 'bg-[#0050DF]' : 'bg-gray-300'
          }`}
        >
          <div
            className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
              toggleValue ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors duration-200 text-left"
    >
      <div className="w-5 h-5 text-[#0050DF]">
        {icon}
      </div>
      <span className="text-sm font-oswald text-[#0050DF]">{label}</span>
    </button>
  );
};

const AvatarDropdown: FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    // Navigate to homepage and reload
    navigate('/', { replace: true });
    window.location.reload();
  };

  const handleDarkModeToggle = (value: boolean) => {
    setIsDarkMode(value);
    // TODO: Implement dark mode logic
    console.log('Dark mode:', value);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 rounded-lg overflow-hidden hover:opacity-80 transition-opacity duration-200"
      >
        <img
          src={avatarImage}
          alt="User Avatar"
          className="w-full h-full object-cover"
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
          {/* User Info */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden">
                <img
                  src={avatarImage}
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="font-oswald font-bold text-[#0050DF] text-sm">
                  {user?.fullName || 'Bé Lá'}
                </div>
                <div className="font-oswald text-[#0050DF] text-xs opacity-75">
                  {user?.email || 'bela23@gmail.com'}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="py-2">
            <DropdownItem
              icon={<HomeIcon />}
              label="Trang chủ"
              onClick={() => {
                setIsOpen(false);
                // TODO: Navigate to home
              }}
            />
            <DropdownItem
              icon={<ChartBarIcon />}
              label="Xếp hạng"
              onClick={() => {
                setIsOpen(false);
                // TODO: Navigate to ranking
              }}
            />
            <DropdownItem
              icon={<BellIcon />}
              label="Thông báo"
              onClick={() => {
                setIsOpen(false);
                // TODO: Navigate to notifications
              }}
            />
            <DropdownItem
              icon={<ClockIcon />}
              label="Phân tích"
              onClick={() => {
                setIsOpen(false);
                // TODO: Navigate to analytics
              }}
            />
          </div>

          {/* Bottom Section */}
          <div className="border-t border-gray-100 py-2">
            <DropdownItem
              icon={<ArrowRightOnRectangleIcon />}
              label="Đăng xuất"
              onClick={handleLogout}
            />
            <DropdownItem
              icon={isDarkMode ? <MoonIcon /> : <SunIcon />}
              label="Chế độ sáng"
              isToggle={true}
              toggleValue={isDarkMode}
              onToggle={handleDarkModeToggle}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AvatarDropdown;
