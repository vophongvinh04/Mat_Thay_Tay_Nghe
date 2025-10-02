import type { FC } from 'react';
import illustration1 from '../assets/images/homepage/illustrations/C1.png';
import illustration2 from '../assets/images/homepage/illustrations/C2.png';
import illustration3 from '../assets/images/homepage/illustrations/C3.png';
import illustration4 from '../assets/images/homepage/illustrations/C4.jpg';
import illustration5 from '../assets/images/homepage/illustrations/C5.png';

const VisionMissionSection: FC = () => {
  return (
    <section className="w-full py-8 md:py-16 px-4 md:px-6 bg-white">
      <div className="mx-auto max-w-7xl">
        {/* Title */}
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-oswald font-bold text-[#0050DF] text-center mb-8 md:mb-16 uppercase tracking-wide animate-fade-in-up">
          TẦM NHÌN & SỨ MỆNH
        </h2>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          {/* Card 1 */}
          <div className="bg-[#FFFAF0] rounded-2xl p-4 md:p-8 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex flex-col animate-fade-in-up animation-delay-200">
            <div className="text-center flex-1 flex flex-col">
              {/* Number */}
              <div className="text-3xl md:text-4xl lg:text-5xl font-oswald font-bold text-[#0050DF] mb-2 md:mb-4">
                430.000.000+
              </div>
              
              {/* Description */}
              <p className="text-sm md:text-base lg:text-lg font-oswald text-gray-800 mb-4 md:mb-6 leading-relaxed flex-1">
                người khiếm thính trên thế giới (WHO).
              </p>
              
              {/* Image */}
              <div className="rounded-xl overflow-hidden mt-auto">
                <img
                  src={illustration1}
                  alt="Nhóm người khiếm thính trong cuộc họp"
                  className="w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#FFFAF0] rounded-2xl p-4 md:p-8 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex flex-col animate-fade-in-up animation-delay-400">
            <div className="text-center flex-1 flex flex-col">
              {/* Number */}
              <div className="text-5xl font-oswald font-bold text-[#0050DF] mb-4">
                2.500.000 +
              </div>
              
              {/* Description */}
              <p className="text-lg font-oswald text-gray-800 mb-6 leading-relaxed flex-1">
                người <span className="font-bold">Việt Nam</span> là người Điếc/ Khiếm thính, đa số gặp{' '}
                <span className="font-bold">khó khăn</span> trong tiếp cận giáo dục và thông tin.
              </p>
              
              {/* Image */}
              <div className="rounded-xl overflow-hidden mt-auto">
                <img
                  src={illustration2}
                  alt="Người sử dụng ngôn ngữ ký hiệu"
                  className="w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#FFFAF0] rounded-2xl p-4 md:p-8 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex flex-col animate-fade-in-up animation-delay-600">
            <div className="text-center flex-1 flex flex-col">
              {/* Text */}
              <div className="mb-4 flex-1 flex flex-col">
                <p className="text-4xl font-oswald font-bold text-[#0050DF] uppercase mb-4">
                  CÒN HẠN CHẾ
                </p>
                <p className="text-lg font-oswald text-gray-800 mb-6 leading-relaxed flex-1">
                  trong quá trình tiếp cận tại Việt Nam
                </p>
              </div>
              
              {/* Image */}
              <div className="rounded-xl overflow-hidden mt-auto">
                <img
                  src={illustration3}
                  alt="Người thực hiện ngôn ngữ ký hiệu"
                  className="w-full h-48 object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 - What is needed */}
        <div className="mt-12 md:mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start">
            {/* Left Side - Text Content */}
            <div className="space-y-6 md:space-y-8 animate-fade-in-up animation-delay-200">
              {/* Title */}
              <h3 className="text-2xl md:text-3xl lg:text-4xl font-oswald font-bold text-[#0050DF] leading-tight">
                "Cần gì cho một hệ thống hỗ trợ hoà nhập cộng đồng?"
              </h3>
              
              {/* Description Points */}
              <div className="space-y-4 md:space-y-6">
                <p className="text-lg md:text-xl font-oswald text-gray-800 leading-relaxed">
                  Tùy biến theo văn hóa và ngôn ngữ địa phương.
                </p>
                <p className="text-lg md:text-xl font-oswald text-gray-800 leading-relaxed">
                  Đồng thiết kế với người dùng mục tiêu để đạt sự đồng thuận.
                </p>
                <p className="text-lg md:text-xl font-oswald text-gray-800 leading-relaxed">
                  Tạo cảm giác được lắng nghe và được hỗ trợ thực sự.
                </p>
              </div>
              
              {/* Bottom Image */}
              <div className="mt-8">
                <div className="rounded-xl overflow-hidden">
                  <img
                    src={illustration5}
                    alt="Người thực hiện ngôn ngữ ký hiệu với tay"
                    className="w-full h-64 object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right Side - Main Image */}
            <div className="lg:order-first animate-fade-in-up animation-delay-400">
              <div className="rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300">
                <img
                  src={illustration4}
                  alt="Bàn tay thực hiện ngôn ngữ ký hiệu"
                  className="w-full h-64 md:h-80 lg:h-96 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisionMissionSection;
