const Footer = () => {
  return (
    <div className="w-full bg-black/40 text-white py-10 px-6 mt-10">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-base md:text-xl font-bold mb-8 uppercase tracking-wide">
          PROJECT: WEATHERAPP
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 1 */}
          <div className="flex flex-col gap-1">
            <h3 className="text-sm md:text-base font-bold mb-1">Student ID</h3>
            <p className="text-xs md:text-sm font-medium">2301060060</p>
            <p className="text-xs md:text-sm font-medium">2301060034</p>
          </div>

          {/* 2 */}
          <div className="flex flex-col gap-1">
            <h3 className="text-sm md:text-base font-bold mb-1">Technology</h3>
            <p className="text-xs md:text-sm font-medium leading-relaxed">
              React, Typescript,<br />
              TailwindCSS
            </p>
          </div>

          {/* 3 */}
          <div className="flex flex-col gap-1">
            <h3 className="text-sm md:text-base font-bold mb-1">API REFERENCE</h3>
            <p className="text-xs md:text-sm font-medium">Openweatherapp</p>
            <p className="text-xs md:text-sm font-medium">WeatherAPI</p>
            <p className="text-xs md:text-sm font-medium">Unsplash</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
