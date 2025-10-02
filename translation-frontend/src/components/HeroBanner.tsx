import type { FC } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import mascotImage from '../assets/images/mascot.png';

const HeroBanner: FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showModeSelection, setShowModeSelection] = useState(false);

  const handleStartClick = () => {
    if (isAuthenticated) {
      // User is logged in, show mode selection instead of navigating
      setShowModeSelection(true);
    } else {
      // User is not logged in, go to login page
      navigate('/login');
    }
  };

  const handleBackClick = () => {
    setShowModeSelection(false);
  };

  const handleTranslateClick = () => {
    navigate('/live-assist');
  };

  const handleLearnClick = () => {
    // TODO: Navigate to learn page when implemented
    console.log('Navigate to learn page');
  };

  return (
    <section 
      className="w-full h-[400px] md:h-[500px] lg:h-[553px] relative overflow-hidden"
      style={{
        background: 'linear-gradient(56.09deg, #FEFE08 -25.48%, #FF68F1 -2.33%, #0050DF 54.35%, #0E308E 108.73%, #091F5B 127.99%)'
      }}
    >
      {!showModeSelection ? (
        // Original Homepage View
        <>
          {/* Main Content Container - Moved higher up */}
          <div className="absolute inset-0 flex flex-col items-center pt-4 md:pt-8 px-4">
            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-oswald font-bold text-white mb-2 md:mb-4 text-center animate-fade-in-up">
              SignMTTN
            </h1>
            
            {/* Subtitle */}
            <h2 className="text-lg md:text-2xl lg:text-3xl font-oswald font-semibold text-white mb-4 md:mb-8 text-center animate-fade-in-up animation-delay-200">
              Hệ thống phiên dịch Ngôn Ngữ Ký Hiệu 2 chiều
            </h2>
            
            {/* Description - More compact */}
            <div className="max-w-4xl lg:max-w-5xl text-center mb-4 md:mb-8 animate-fade-in-up animation-delay-400">
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white mb-2 md:mb-4 leading-relaxed">
                Hệ thống dịch ngôn ngữ nói và Ngôn ngữ Ký hiệu Việt Nam (VSL) theo thời gian thực trong các cuộc họp tại nơi làm việc.
              </p>
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white mb-2 md:mb-4 leading-relaxed">
                Cá nhân Điếc có thể ký hiệu trước camera và AI sẽ lập tức dịch sang văn bản/giọng nói.
              </p>
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white leading-relaxed">
                Đồng thời, ngôn ngữ nói cũng được ghi lại và dịch thành ngôn ngữ ký hiệu cho cá nhân Điếc.
              </p>
            </div>
          </div>

          {/* Mascot - Left side, overlapping button more */}
          <div className="absolute z-30 top-[180px] md:top-[220px] lg:top-[246px] left-[calc(50%-200px)] md:left-[calc(50%-180px)] lg:left-[calc(38%-140px)] animate-bounce-slow">
            <img
              src={mascotImage}
              alt="SignMTTN Mascot"
              className="w-48 h-48 md:w-64 md:h-64 lg:w-80 lg:h-80 object-contain"
            />
          </div>

          {/* Speech Bubble with Start Button - Centered */}
          <div className="absolute z-20 animate-fade-in-up animation-delay-600" style={{ top: '370px', left: 'calc(50% - 140px)' }}>
            {/* Speech Bubble */}
            <button
              onClick={handleStartClick}
              className="relative bg-white rounded-[24px] flex items-center justify-center font-oswald font-bold text-lg md:text-xl hover:bg-gray-50 hover:scale-105 transition-all duration-300 cursor-pointer"
              style={{
                width: '280px',
                height: '85px',
                boxShadow: '1px 4px 20px 0px #091F5B3D'
              }}
            >
              {/* Speech bubble tail pointing to mascot */}
              <div 
                className="absolute bg-white transform rotate-45"
                style={{
                  width: '16px',
                  height: '16px',
                  left: '-8px',
                  top: '50%',
                  transform: 'translateY(-50%) rotate(45deg)',
                  boxShadow: '1px 4px 20px 0px #091F5B3D'
                }}
              />
              
              {/* Button Text with Gradient */}
              <span 
                className="font-oswald font-bold"
                style={{
                  background: 'linear-gradient(89.04deg, #0050DF -22.13%, #05389D 37.9%, #FF68F1 119.76%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                BẮT ĐẦU
              </span>
            </button>
          </div>
        </>
      ) : (
        // Mode Selection View
        <>
           {/* Back Button */}
           <button
             onClick={handleBackClick}
             className="absolute top-6 left-6 z-30 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 hover:scale-110 transition-all duration-300 shadow-lg border border-white/30"
           >
             <svg 
               className="w-6 h-6 text-white" 
               fill="none" 
               stroke="currentColor" 
               viewBox="0 0 24 24"
             >
               <path 
                 strokeLinecap="round" 
                 strokeLinejoin="round" 
                 strokeWidth={2} 
                 d="M15 19l-7-7 7-7" 
               />
             </svg>
           </button>

          {/* Text Content Container */}
          <div 
            className="absolute inset-0 flex flex-col items-center pt-4 md:pt-8 px-4"
          >
            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-oswald font-bold text-white mb-4 md:mb-6 text-center">
              SignMTTN
            </h1>
            
            {/* Subtitle */}
            <h2 className="text-lg md:text-2xl lg:text-3xl font-oswald font-bold text-white mb-6 md:mb-8 text-center">
              Hệ thống phiên dịch Ngôn Ngữ Ký Hiệu 2 chiều
            </h2>
            
            {/* Description */}
            <div className="max-w-4xl lg:max-w-5xl text-center mb-8 md:mb-12">
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white mb-3 md:mb-4 leading-relaxed">
                Hệ thống dịch ngôn ngữ nói và Ngôn ngữ Ký hiệu Việt Nam (VSL) theo thời gian thực trong các cuộc họp tại nơi làm việc.
              </p>
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white mb-3 md:mb-4 leading-relaxed">
                Cá nhân Điếc có thể ký hiệu trước camera và AI sẽ lập tức dịch sang văn bản/giọng nói.
              </p>
              <p className="text-sm md:text-lg lg:text-xl font-oswald text-white leading-relaxed">
                Đồng thời, ngôn ngữ nói cũng được ghi lại và dịch thành ngôn ngữ ký hiệu cho cá nhân Điếc.
              </p>
            </div>
          </div>

          {/* Mascot and Action Buttons Container */}
          <div 
            className="flex items-center justify-center gap-8 md:gap-12 lg:gap-16 w-full max-w-6xl absolute left-1/2 transform -translate-x-1/2"
            style={{ top: '170px' }}
          >
              {/* Translate Button */}
              <button
                onClick={handleTranslateClick}
                className="bg-white rounded-2xl hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex-shrink-0 flex items-center justify-center"
                style={{
                  boxShadow: '0px 4px 20px rgba(9, 31, 91, 0.24)',
                  width: '240px',
                  height: '100px'
                }}
              >
                <span 
                  className="font-oswald font-bold text-2xl md:text-3xl lg:text-4xl uppercase"
                  style={{
                    background: 'linear-gradient(90deg, #FF68F1 0%, #8955D9 33.65%, #1342C1 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  DỊCH
                </span>
              </button>

              {/* Mascot */}
              <div className="flex-shrink-0">
                <img
                  src={mascotImage}
                  alt="SignMTTN Mascot"
                  className="w-80 h-80 md:w-96 md:h-96 lg:w-[448px] lg:h-[448px] object-contain"
                />
              </div>

              {/* Learn Button */}
              <button
                onClick={handleLearnClick}
                className="bg-white rounded-2xl hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex-shrink-0 flex items-center justify-center"
                style={{
                  boxShadow: '0px 4px 20px rgba(9, 31, 91, 0.24)',
                  width: '240px',
                  height: '100px'
                }}
              >
                <span 
                  className="font-oswald font-bold text-2xl md:text-3xl lg:text-4xl uppercase"
                  style={{
                    background: 'linear-gradient(90deg, #FF68F1 0%, #8955D9 33.65%, #1342C1 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  HỌC
                </span>
              </button>
            </div>
        </>
      )}
    </section>
  );
};

export default HeroBanner;
