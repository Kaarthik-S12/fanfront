import { useState, useEffect } from 'react';
import NavBarHome from '../Components/NavBarHome';
import { Typewriter } from 'react-simple-typewriter';
import fog1 from "../assets/fog1.jpg";
import fog2 from "../assets/fog2.jpg";
import fog3 from "../assets/fog3.webp";
import AOS from 'aos';
import 'aos/dist/aos.css';

function Home() {
  const [showText, setShowText] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const sliderImages = [fog1, fog2, fog3];

  useEffect(() => {
    AOS.init({ duration: 800, once: true, offset: 100 });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex(prev => (prev + 1) % sliderImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowText(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen font-sans bg-white">
      <NavBarHome />
      
      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              
              {/* TEXT COLUMN */}
              <div className="space-y-8" data-aos="fade-right">
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight tracking-tight">
                    Healthcare <span className="text-blue-600">Visibility</span> Solutions
                  </h1>
                  <div className="w-20 h-1 bg-blue-600"></div>
                </div>
                <div className="text-gray-600 text-lg leading-relaxed max-w-xl min-h-[140px]">
                  {showText && (
                    <Typewriter
                      words={[
                        "Modern healthcare facilities require optimal visibility for safe patient care. Our advanced fog management systems ensure clear environments, reducing operational risks and enhancing medical staff efficiency in critical care situations."
                      ]}
                      cursor
                      typeSpeed={25}
                      deleteSpeed={0}
                      delaySpeed={999999}
                    />
                  )}
                </div>
              </div>

              {/* IMAGE SLIDER */}
              <div className="relative" data-aos="fade-left">
                <div className="relative w-full h-[28rem] rounded-xl overflow-hidden shadow-2xl bg-gray-100">
                  {sliderImages.map((image, i) => (
                    <img
                      key={i}
                      src={image}
                      alt={`Healthcare Environment ${i + 1}`}
                      className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out
                        ${i === currentImageIndex ? 'opacity-100' : 'opacity-0'}
                      `}
                    />
                  ))}
                  {/* SLIDE INDICATORS */}
                  <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {sliderImages.map((_, i) => (
                      <button
                        key={i}
                        className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                          i === currentImageIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                        onClick={() => setCurrentImageIndex(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WORKFLOW SECTION */}
{/* WORKFLOW SECTION */}
<section className="bg-gray-50 py-50 ">
  <div className="max-w-6xl mx-auto px-6">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold text-gray-900 mb-4">
        Implementation Process
      </h2>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto">
        Simple, streamlined steps to deploy our fog management solution in your healthcare facility
      </p>
    </div>

    {/* Timeline Container */}
    <div className="relative max-w-5xl mx-auto h-48 px-8">
      {/* Timeline Base Line */}
      <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 transform -translate-y-1/2"></div>

      {[
        {
          step: "01",
          title: "Registration & Setup",
          description: "Create your healthcare facility account and configure initial system parameters for optimal performance.",
          icon: "🏥",
          leftPercent: '16.6667%' // 1/6
        },
        {
          step: "02",
          title: "Device Integration",
          description: "Connect and configure smart ventilation devices through secure wireless protocols with real-time monitoring.",
          icon: "🔗",
          leftPercent: '50%' // 1/2
        },
        {
          step: "03",
          title: "System Activation",
          description: "Deploy automated fog management with intelligent controls and continuous environmental optimization.",
          icon: "⚡",
          leftPercent: '83.3333%' // 5/6
        }
      ].map((item, i) => (
        <div
          key={i}
          className="group absolute cursor-pointer top-1/2 -translate-y-1/2"
          style={{ left: item.leftPercent, zIndex: 50 - i, transformOrigin: 'center' }}
        >
          {/* Timeline Dot */}
          <div className="w-7 h-7 bg-blue-600 rounded-full border-4 border-white z-20 relative
            transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:bg-blue-700 shadow-sm group-hover:shadow-lg"
          ></div>

          {/* Content Box (Always Visible) */}
          <div
            className={`
              absolute left-1/2 w-72 bg-white rounded-xl shadow-lg border border-gray-100 p-6 text-center
              -translate-x-1/2
              transition-transform duration-300 ease-in-out
              ${i % 2 === 0 ? '-bottom-56' : 'top-14'}
              group-hover:z-30
              group-hover:scale-105
              group-hover:shadow-2xl
            `}
          >
            <span className="text-3xl mb-2 block">{item.icon}</span>
            <div className="w-12 h-12 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-lg mx-auto mb-3">
              {item.step}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
            <p className="text-gray-600 leading-relaxed text-sm">{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>



        {/* BENEFITS SECTION */}
        <section className="bg-white py-20" data-aos="fade-up">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Clinical Benefits & Outcomes
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Evidence-based advantages of implementing comprehensive fog management in healthcare environments
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Enhanced Visibility",
                  description: "Maintain optimal visual conditions for precise medical procedures and patient monitoring.",
                  icon: "👁️",
                  metric: "95% clarity improvement"
                },
                {
                  title: "Safety Compliance",
                  description: "Meet healthcare safety standards with reduced accident risk in critical care areas.",
                  icon: "🛡️",
                  metric: "40% fewer incidents"
                },
                {
                  title: "Operational Efficiency",
                  description: "Streamline workflow processes with unobstructed visibility and reduced delays.",
                  icon: "⚡",
                  metric: "30% faster response"
                },
                {
                  title: "Patient Experience",
                  description: "Provide comfortable, safe environments that enhance overall patient care quality.",
                  icon: "❤️",
                  metric: "98% satisfaction rate"
                },
                {
                  title: "Air Quality Management",
                  description: "Maintain optimal humidity levels while preventing respiratory complications.",
                  icon: "🌬️",
                  metric: "Clean air certified"
                },
                {
                  title: "Energy Optimization",
                  description: "Smart controls ensure efficient operation while maintaining environmental standards.",
                  icon: "💡",
                  metric: "25% energy savings"
                }
              ].map((benefit, idx) => (
                <div
                  key={idx}
                  className="bg-white p-8 rounded-xl border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  data-aos="fade-up"
                  data-aos-delay={idx * 100}
                >
                  <div className="text-3xl mb-4">{benefit.icon}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">{benefit.description}</p>
                  <div className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block">
                    {benefit.metric}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        {/* CTA SECTION */}
      </main>

      {/* FOOTER */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Healthcare Fog Management</h3>
              <p className="text-gray-600 max-w-md leading-relaxed">
                Professional fog management solutions designed specifically for healthcare environments, 
                ensuring optimal visibility and safety in critical care settings.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Solutions</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Hospital Wards</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Operating Rooms</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">ICU Units</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Emergency Rooms</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Technical Support</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Training</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-200 text-center text-gray-600">
            <p>© {new Date().getFullYear()} Healthcare Fog Management Solutions. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
