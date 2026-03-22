
import { useState, useEffect, useRef } from "react";
import { MdOutlineSearchOff } from "react-icons/md";
import { CiHeart } from "react-icons/ci";
import { PiHeartFill } from "react-icons/pi";
import Footer from "./Footer";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/Components/Casaurel/carousel";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import NewMoonImage from "@/assets/MoonPrediction/NewMoon.png";
import WaxingCrescentImage from "@/assets/MoonPrediction/WaxingCrescent.png";
import FirstQuarterImage from "@/assets/MoonPrediction/FirstQuarter.png";
import WaxingGibbousImage from "@/assets/MoonPrediction/WaxingGibbous.png";
import FullMoonImage from "@/assets/MoonPrediction/FullMoon.png";
import WaningGibbousImage from "@/assets/MoonPrediction/WaningGibbous.png";
import ThirdQuarterImage from "@/assets/MoonPrediction/ThirdQuarter.png";
import WaningCrescentImage from "@/assets/MoonPrediction/WaningCrescent.png";
import SunRiseIcon from "@/assets/MoonPrediction/SunIcon/SunRise@300x.png";
import SunSetIcon from "@/assets/MoonPrediction/SunIcon/SunSet@300x.png";

type WeatherDataType = {
  current: {
    temp: number;
    feels_like?: number;
    weather: [{ description: string; icon: string }];
    humidity: number;
    pressure: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    dt: number;
    coord: { lat: number; lon: number };
    name: string;
  };
  hourly: Array<{ dt: number; temp: number; weather: [{ description: string; icon: string }] }>;
  daily: Array<{ dt: number; temp: { min: number; max: number }; weather: [{ icon: string }] }>;
  timezone_offset: number;
  weatherApi?: {
    pressure_mb: number;
    uv: number;
    sunrise?: string;
    sunset?: string;
    day_length?: string;
    moon_phase: string;
    moon_illumination: number;
    moonrise: string;
    moonset: string;
  };
};

type Props = {
  city: string;
  setCity: (city: string) => void;
  weatherData: WeatherDataType | null;
  error: string;
  loading: boolean;
  onSearchAgain?: () => void;
  onReturnHome?: () => void;
  favoriteCities: string[];
  toggleFavorite: (city: string) => void;
};

const WeatherData = ({ city, setCity, weatherData, error, loading, onSearchAgain, onReturnHome, favoriteCities, toggleFavorite }: Props) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [radarEpoch, setRadarEpoch] = useState(() => Math.floor(Date.now() / 600) * 600);

  const scrollRef = useRef<HTMLDivElement>(null);

  const forwardWheel = (e: React.WheelEvent) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop += e.deltaY;
    }
  };

  const [touchY, setTouchY] = useState<number | null>(null);

  const forwardTouchStart = (e: React.TouchEvent) => {
    setTouchY(e.touches[0].clientY);
  };

  const forwardTouchMove = (e: React.TouchEvent) => {
    if (!scrollRef.current || touchY === null) return;
    const currentY = e.touches[0].clientY;
    const diff = touchY - currentY;
    scrollRef.current.scrollTop += diff;
    setTouchY(currentY);
  };

  // Lướt xuống thì sẽ thu nhỏ khối Header
  useEffect(() => {
    const timer = setInterval(() => {
      setRadarEpoch(Math.floor(Date.now() / 600) * 600);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 30);
  };

  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);


  if (error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-[90%] max-w-md flex flex-col items-center justify-center text-white bg-gray-900/40 border border-white/40 rounded-3xl p-8">
          <MdOutlineSearchOff className="w-24 md:w-40 h-auto items-center mb-2" />
          <p className="text-lg md:text-2xl font-medium text-center">{error}</p>
          <p className="text-sm md:text-lg text-white/60 mt-2 text-center mb-6">Vui lòng thử tên thành phố khác</p>
          <div className="flex flex-col w-full gap-3">
            <button
              onClick={onSearchAgain}
              className="w-full py-3 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-white font-medium transition-all duration-200 border border-white/20 hover:border-white/40"
            >
              Tìm kiếm lại
            </button>
            <button
              onClick={onReturnHome}
              className="w-full py-3 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-white font-medium transition-all duration-200 border border-white/20 hover:border-white/40"
            >
              Quay về trang chủ
            </button>
          </div>
        </div>
      </div>

    );
  }

  // Loading
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-white">
        <div className="animate-spin w-12 h-12 border-4 border-white/30 border-t-white rounded-full" />
      </div>
    );
  }

  // Nếu chưa có data
  if (!weatherData) return null;

  const current = weatherData.current;
  const daily = weatherData.daily || [];



  const forecast10Days = daily.slice(0, 10);

  const overallMin = Math.min(...forecast10Days.map((d: any) => Math.round(d.temp.min)));
  const overallMax = Math.max(...forecast10Days.map((d: any) => Math.round(d.temp.max)));
  const range = overallMax - overallMin || 1;
  const pressure = weatherData?.weatherApi?.pressure_mb ?? current.pressure ?? 1013; // fallback OpenWeather hoặc 1013
  const uvIndex = weatherData?.weatherApi?.uv ?? 4; // fallback tạm nếu chưa có
  const moonPhaseRaw = weatherData?.weatherApi?.moon_phase ?? "0";
  const moonPhaseNum = Number(moonPhaseRaw);
  const moonIllumination = weatherData?.weatherApi?.moon_illumination ?? 0;

  const getMoonDetails = (phaseValue: number | string) => {
    let phase = typeof phaseValue === "number" ? phaseValue : Number(phaseValue);

    if (Number.isNaN(phase)) {
      const phaseLower = String(phaseValue).toLowerCase();
      if (phaseLower.includes("new")) phase = 0;
      else if (phaseLower.includes("waxing crescent")) phase = 0.1;
      else if (phaseLower.includes("first")) phase = 0.25;
      else if (phaseLower.includes("waxing gibbous")) phase = 0.4;
      else if (phaseLower.includes("full")) phase = 0.5;
      else if (phaseLower.includes("waning gibbous")) phase = 0.6;
      else if (phaseLower.includes("last")) phase = 0.75;
      else if (phaseLower.includes("waning crescent")) phase = 0.9;
      else phase = 0;
    }

    if (phase === 0 || phase === 1) {
      return { icon: "🌑", label: "Trăng non", image: NewMoonImage };
    }
    if (phase > 0 && phase < 0.25) {
      return { icon: "🌒", label: "Trăng lưỡi liềm đầu tháng", image: WaxingCrescentImage };
    }
    if (phase === 0.25) {
      return { icon: "🌓", label: "Bán nguyệt đầu tháng", image: FirstQuarterImage };
    }
    if (phase > 0.25 && phase < 0.5) {
      return { icon: "🌔", label: "Trăng khuyết đầu tháng", image: WaxingGibbousImage };
    }
    if (phase === 0.5) {
      return { icon: "🌕", label: "Trăng tròn", image: FullMoonImage };
    }
    if (phase > 0.5 && phase < 0.75) {
      return { icon: "🌖", label: "Trăng khuyết cuối tháng", image: WaningGibbousImage };
    }
    if (phase === 0.75) {
      return { icon: "🌗", label: "Bán nguyệt cuối tháng", image: ThirdQuarterImage };
    }
    if (phase > 0.75 && phase < 1) {
      return { icon: "🌘", label: "Trăng tàn", image: WaningCrescentImage };
    }

    return { icon: "🌑", label: "Trăng non", image: NewMoonImage };
  };

  const moonDetails = getMoonDetails(isNaN(moonPhaseNum) ? moonPhaseRaw : moonPhaseNum);

  const getLocalTime = () => {
    const localMs = (weatherData.current.dt + weatherData.timezone_offset) * 1000;
    const date = new Date(localMs);
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
  };

  const capitalizeFirstLetter = (text: string) =>
    text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

  const weatherDescription = capitalizeFirstLetter(current.weather[0].description || "");

  return (
    <div className="relative z-10 text-white flex-1 flex flex-col overflow-hidden h-full">
      <div className="hidden md:flex absolute top-4 right-6 items-center gap-2 z-50">
        {/* Lưu thành phố */}
        <button
          onClick={() => toggleFavorite(city.split(",")[0].trim())}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 hover:border-white/40 text-white transition-all duration-200 text-sm"
          title="Lưu thành phố"
        >
          {favoriteCities.some(f => f.toLowerCase() === city.split(",")[0].trim().toLowerCase())
            ? <PiHeartFill className="text-white text-base flex-shrink-0" />
            : <CiHeart className="text-white text-base flex-shrink-0" />
          }
          <span className="hidden md:inline text-xs tracking-wide">Lưu thành phố</span>
        </button>
      </div>

      {/* Thanh thành phố ưu thích */}
      <div className="shrink-0 z-40" onWheel={forwardWheel}>
        {favoriteCities.length > 0 && (
          <div className="flex flex-col items-center pt-4 pb-1">
            {/* Scrollable pills — centered, swipeable */}
            <div
              className={`flex items-center justify-center gap-2 px-6 max-w-full overflow-x-auto`}
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                WebkitOverflowScrolling: "touch",
                touchAction: "pan-x",
              }}
            >
              {favoriteCities.map((fav, idx) => {
                const isActive = fav.toLowerCase() === city.split(",")[0].trim().toLowerCase();
                return (
                  <button
                    key={idx}
                    onClick={() => setCity(fav)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium tracking-widest uppercase transition-all duration-200 border
                    ${isActive
                        ? "bg-white/20 text-white border-white/50"
                        : "bg-transparent text-white/50 border-white/20 hover:text-white hover:border-white/40"
                      }`}
                  >
                    {fav.split(",")[0].trim()}
                  </button>
                );
              })}
            </div>

            {/* Dấu chấm */}
            <div className="flex items-center justify-center gap-2 mt-2">
              {favoriteCities.map((fav, idx) => {
                const isActive = fav.toLowerCase() === city.split(",")[0].trim().toLowerCase();
                return (
                  <button
                    key={idx}
                    onClick={() => setCity(fav)}
                    className={`rounded-full transition-all duration-200 ${isActive
                      ? "w-2 h-2 bg-white"
                      : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"
                      }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* MAIN INFO (Thu nhỏ khi cuộn) */}
      <div
        onWheel={forwardWheel}
        onTouchStart={forwardTouchStart}
        onTouchMove={forwardTouchMove}
        onTouchEnd={() => setTouchY(null)}
        className={`shrink-0 relative z-30 flex flex-col items-center justify-center transition-all duration-300 ease-out
      ${isScrolled
            ? "pt-2 pb-2 scale-95 opacity-90"
            : "pt-8 pb-6 scale-100 opacity-100"
          }`}
      >

        {/* Giờ */}
        <div
          className={`bg-black/35 px-6 py-1 rounded-full text-sm mb-2 transition-all border border-white/20 shadow-sm
          ${isScrolled ? "text-xs px-4 py-0.5 mb-1" : ""}`}
        >
          {getLocalTime()}
        </div>

        {/* Tên thành phố */}
        <h1
          className={`font-medium text-white/90 tracking-widest uppercase transition-all text-shadow-lg
      ${isScrolled ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"}`}
        >
          {(city ? city.split(",")[0].trim() : "HA NOI")}
        </h1>

        {/* Nhiệt độ */}
        <div
          className={`text-white/80 transition-all text-shadow-lg tracking-tight
      ${isScrolled ? "text-6xl md:text-7xl font-normal my-1" : "text-8xl md:text-[110px] font-normal leading-none my-2"}`}
        >
          {Math.round(current.temp)}°C
        </div>

        {/* Mô tả */}
        <div
          className={`bg-black/35 px-6 py-1.5 rounded-full text-sm transition-all border border-white/20 shadow-sm
      ${isScrolled ? "text-xs mt-1" : "mt-2"} `}
        >
          {weatherDescription}
        </div>
      </div>

      {/* Nội dung cuộn */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto w-full relative z-20"
        onScroll={handleScroll}
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0px, black 32px)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 32px)",
          scrollbarWidth: "none",
        }}
      >
        <div className="h-6 shrink-0 w-full" />

        {/* Dự báo trong 3 giờ tới */}
        <div className="px-6 pb-10">

          <div className="bg-black/20 border border-white/30 rounded-2xl p-6 min-h-[220px] pt-3">
            <div className="flex border-b border-white/20 pb-1 mb-3">
              <div className="flex items-center gap-2 ">
                <div className="uppercase tracking-widest text-sm text-white/90">DỰ BÁO TRONG 3 GIỜ TỚI</div>
              </div>
            </div>
            <Carousel opts={{ align: "start" }} className="w-full">
              <CarouselContent>
                {weatherData.hourly.map((hour: any, index: number) => {
                  const localTimeMs = (hour.dt + weatherData.timezone_offset) * 1000;
                  const localDate = new Date(localTimeMs);
                  const hoursTime = String(localDate.getUTCHours()).padStart(2, "0");
                  const minutesTime = String(localDate.getUTCMinutes()).padStart(2, "0");

                  const isNow = index === 0;

                  return (
                    <CarouselItem
                      key={index}
                      className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6"
                    >
                      <div className="p-2">
                        <div className="bg-black/35 border border-white/20 rounded-xl p-6 text-center min-h-[165px] flex flex-col justify-between">
                          <p className="text-2xl font-semibold">
                            {isNow ? `Now` : `${hoursTime}:${minutesTime}`}
                          </p>
                          <img
                            src={`https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png`}
                            alt={hour.weather[0].description}
                            className="w-12 h-12 mx-auto"
                          />
                          <p className="mt-2 text-lg font-bold">{hour.temp}°C</p>
                        </div>
                      </div>
                    </CarouselItem>
                  );
                })}
              </CarouselContent>

              <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 md:flex bg-white/20 hover:bg-white/40 border-0" />
              <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 md:flex bg-white/20 hover:bg-white/40 border-0" />
            </Carousel>
          </div>
        </div>

        {/* DỰ BÁO 10 NGÀY + 2 CARDS */}
        <div className="px-6 pb-10 flex flex-col gap-6">
          {/* DỰ BÁO 10 NGÀY */}
          <div className="border border-white/30 rounded-2xl p-6 bg-gray-800/60">
            <div className="flex items-center gap-2 border-b border-white/20 pb-1 mb-3">
              <div className="uppercase tracking-widest text-sm text-white/70">DỰ BÁO 10 NGÀY</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 md:gap-y-2">
              {forecast10Days.map((day: any, index: number) => {
                const min = Math.round(day.temp.min);
                const max = Math.round(day.temp.max);
                const minAll = overallMin;
                const rangeAll = range || 1;

                const leftPercent = ((min - minAll) / rangeAll) * 100;
                const widthPercent = ((max - min) / rangeAll) * 100;

                const currentTemp = Math.round(current.temp);
                const currentDot = ((currentTemp - minAll) / rangeAll) * 100;

                return (
                  <div key={index} className="flex items-center py-2.5 border-b border-white/10 last:border-none md:[&:nth-last-child(2):nth-child(odd)]:border-none gap-4">
                    <div className="w-16 md:w-20 flex-shrink-0">
                      <p className={`text-base md:text-lg font-bold ${index === 0 ? "text-white" : "text-white/80"}`}>
                        {index === 0 ? "Hôm nay" : new Date(day.dt * 1000).toLocaleDateString("vi-VN", { weekday: "short" })}
                      </p>
                    </div>

                    <div className="w-8 flex-shrink-0 text-center">
                      <img src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`} alt="" className="w-8 h-8 md:w-10 md:h-10 mx-auto" />
                    </div>

                    <div className="w-10 flex-shrink-0 text-center">
                      <span className="text-base md:text-lg text-sky-300 font-semibold">{min}°</span>
                    </div>

                    <div className="relative flex-1 h-1 md:h-1.5 bg-white/20 rounded-full flex items-center">
                      <div
                        className="absolute h-full rounded-full"
                        style={{ left: `${leftPercent}%`, width: `${widthPercent}%`, background: "linear-gradient(to right, #f59e0b, #ef4444)" }}
                      />
                      {index === 0 && (
                        <div
                          className="absolute w-2 h-2 md:w-2.5 md:h-2.5 bg-white rounded-full shadow-md z-10"
                          style={{ left: `calc(${currentDot}% - 4px)` }}
                        />
                      )}
                    </div>

                    <div className="w-10 flex-shrink-0 text-center">
                      <span className="text-base md:text-lg text-orange-300 font-semibold">{max}°</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2 CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CARD UV */}
            <div className="bg-gray-800/60 border border-white/30 rounded-2xl p-6">
              <p className="uppercase text-sm tracking-widest border-b border-white/20 pb-1 mb-3">CHỈ SỐ UV</p>
              <div className="flex flex-row-reverse items-center justify-between gap-3">
                <span className="text-7xl text-white/70 font-semibold">{Math.round(uvIndex)}</span>
                <div>
                  <p className="text-xl">{uvIndex <= 2 ? "Thấp" : uvIndex <= 5 ? "Trung bình" : uvIndex <= 7 ? "Cao" : "Rất cao"}</p>
                  <p className="text-lg text-white/70 mt-1">{uvIndex > 5 ? "Tránh nắng từ 10h-16h" : "An toàn dưới nắng"}</p>


                </div>
              </div>

              {/* Thanh UV gradient */}
              <div className="mt-8 h-2 bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 rounded-full relative">
                <div
                  className="absolute -top-1 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-white"
                  style={{ left: `${Math.min((uvIndex / 11) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* CARD ĐỘ ẨM */}
            <div className="bg-gray-800/60 border border-white/30 rounded-2xl p-6">
              <p className="uppercase text-sm tracking-widest border-b border-white/20 pb-1 mb-3">ĐỘ ẨM</p>
              <div className="flex flex-row-reverse items-center justify-between gap-5 mt-6">
                <div className="flex flex-row items-center gap-2">
                  <span className="text-7xl text-white/70 font-semibold">{current.humidity}</span>
                  <span className="text-3xl text-white/70 align-top">%</span>
                </div>
                <div>
                  <p className="text-lg text-white/80">
                    Điểm sương <span className="font-semibold text-white">{Math.round(current.temp - 5)}°C</span> ngay lúc này.
                  </p>

                </div>
              </div>


            </div>

          </div>
        </div>

        {/* DỰ BÁO LƯỢNG MƯA THEO PHÚT */}

        <div className="px-6 pb-15">
          <div className="flex-1 bg-gray-800/60 border border-white/30 rounded-2xl text-white p-5 mb-6  uppercase tracking-widest text-sm">
            DỰ BÁO LƯỢNG MƯA THEO PHÚT (15 PHÚT TỚI) - SẼ CẬP NHẬT TỰ ĐỘNG MỖI 10 PHÚT
          </div>
          <div className="relative rounded-3xl overflow-hidden border border-white/30 bg-gray-800/60">


            <div className="absolute top-4 left-4 z-[1000] bg-black/70 backdrop-blur-md p-4 rounded-2xl text-white text-xs">
              <p className="font-medium mb-3"> DỰ BÁO LƯỢNG MƯA THEO PHÚT</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2"><div className="w-4 h-3 bg-[#c3e6ff]  rounded"></div><span>0 – 0.1 mm/h (nhẹ)</span></div>
                <div className="flex items-center gap-2"><div className="w-4 h-3 bg-[#8ec0e4] rounded"></div><span>0.1 – 1.0 mm/h</span></div>
                <div className="flex items-center gap-2"><div className="w-4 h-3 bg-[#6b9ec2] rounded"></div><span>1.0 – 2.0 mm/h</span></div>
                <div className="flex items-center gap-2"><div className="w-4 h-3 bg-[#4969aa] rounded"></div><span>2.0+ mm/h (mạnh)</span></div>
              </div>
            </div>


            <MapContainer
              key={`${current.coord?.lat}-${current.coord?.lon}`}
              center={[current.coord?.lat || 21.0285, current.coord?.lon || 105.8542]}
              zoom={10}
              style={{ height: "380px", width: "100%" }}
              className="z-0"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© OpenStreetMap'
              />
              <LayersControl position="topright">
                <LayersControl.Overlay name="Lượng mưa" checked>
                  <TileLayer
                    url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=bf940dc76dec0f59979fdaa4a9554ea8`}
                    tileSize={256}
                    opacity={0.7}
                    attribution="© OpenWeatherMap"
                  />
                </LayersControl.Overlay>
              </LayersControl>

              <Marker position={[current.coord?.lat || 21.0285, current.coord?.lon || 105.8542]}>
                <Popup>{current.name || "Hà Nội"}</Popup>
              </Marker>
            </MapContainer>

            {/* Timeline */}
            <div
              className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] md:w-auto bg-black/80 backdrop-blur-md px-3 sm:px-6 py-3 rounded-2xl flex justify-between md:justify-center md:gap-8 text-white text-sm z-[1000] overflow-x-auto"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {Array.from({ length: 5 }, (_, i) => {
                const time = new Date(radarEpoch + i * 15 * 60 * 1000);
                return (
                  <div key={i} className="text-center shrink-0 mx-1 md:mx-0">
                    <p className={i === 0 ? "font-bold" : "text-white/80"}>{i === 0 ? "Now" : `${i * 15} min`}</p>
                    <p className="text-xs text-white/60 mt-0.5">
                      {time.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 CARDS */}
        <div className="px-6 pb-20">
          <div className="grid grid-cols-2 gap-6">

            {/* CARD CẢM NHẬN */}
            <div className="bg-gray-900/70 border border-white/20 rounded-3xl p-6 flex flex-col h-full">
              <div className="flex items-center gap-2 border-b border-white/20 pb-1 mb-3 shrink-0">
                <p className="text-xs md:text-lg uppercasetext-sm tracking-[2px] text-white">CẢM NHẬN</p>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center gap-3 mt-4 md:mt-0">
                <div className="text-5xl md:text-7xl min-[1160px]:text-6xl font-semibold mb-1 text-white/70 text-center">
                  {Math.round(current.feels_like || current.temp)}<span className="text-5xl md:text-7xl min-[1160px]:text-6xl text-white/70">°C</span>
                </div>
                <p className="text-sm md:text-base min-[1160px]:text-lg text-white/70 text-center">Giống với nhiệt độ thực tế.</p>
              </div>
            </div>

            {/* CARD 2: ÁP SUẤT */}

            <div className="bg-gray-900/70 border border-white/20 rounded-3xl p-6 flex flex-col justify-between h-full group">

              <div className="flex items-center gap-2 border-b border-white/20 pb-1 mb-3">

                <p className="text-xs md:text-lg uppercase text-sm tracking-[2px] text-white font-medium">ÁP SUẤT</p>
              </div>

              <div className="relative w-full flex-1 flex flex-col items-center justify-center">
                <svg viewBox="0 0 200 160" className="w-full max-w-[320px] overflow-visible">
                  <defs>
                    <linearGradient id="solidGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#55BF3B" />
                      <stop offset="100%" stopColor="#DDDF0D" />
                    </linearGradient>
                    <linearGradient id="neutralGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#4B5563" />
                      <stop offset="100%" stopColor="#4B5563" />
                    </linearGradient>
                  </defs>

                  {/* Cung nền xám */}
                  <path
                    d="M 22 122 A 78 78 0 0 1 178 122"
                    fill="none"
                    stroke="#2d3748"
                    strokeWidth="26"
                    strokeLinecap="round"
                  />

                  {/* Cung giá trị */}
                  <path
                    d="M 22 122 A 78 78 0 0 1 178 122"
                    fill="none"
                    stroke={weatherData.weatherApi?.pressure_mb ? "url(#solidGradient)" : "url(#neutralGradient)"}
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeDasharray="283"
                    strokeDashoffset={283 * (1 - (pressure - 980) / 60)}
                    className="transition-all duration-1000 ease-out"
                  />

                  {/* 980 (Tấp) */}
                  {weatherData.weatherApi?.pressure_mb && (
                    <text
                      x="19"
                      y="148"
                      textAnchor="middle"
                      className="fill-white/40 text-[10px] font-medium tracking-wider"
                    >
                      980
                    </text>
                  )}

                  {/* 1040 (Cao) */}
                  {weatherData.weatherApi?.pressure_mb && (
                    <text
                      x="181"
                      y="148"
                      textAnchor="middle"
                      className="fill-white/40 text-[10px] font-medium tracking-wider"
                    >
                      1040
                    </text>
                  )}
                </svg>

                {/* Số giữa */}
                {weatherData.weatherApi?.pressure_mb && (
                  <div className="absolute top-[73%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                    <div className="text-sm md:text-2xl font-light tracking-[3px] text-white">{pressure}</div>
                    <div className="text-[8px] md:text-xs uppercase tracking-[3px] text-white/50 font-medium -mt-1">hPa</div>
                  </div>
                )}
              </div>

              {/* Chú thích  */}
              {weatherData.weatherApi?.pressure_mb ? (
                <div className="flex justify-between items-center mt-2">
                  <div className="text-[8px] md:text-xl uppercase tracking-[2px] text-white/30 font-medium">Thấp</div>
                  <div className="text-center">
                    <p className="text-[10px] md:text-2xl text-white font-medium">{pressure < 1005 ? "Thấp" : pressure > 1020 ? "Cao" : "Ổn định"}</p>
                  </div>
                  <div className="text-[8px] md:text-xl uppercase tracking-[2px] text-white/30 font-medium">Cao</div>
                </div>
              ) : (
                <div className="text-center mt-2">
                  <p className="text-[8px] text-white/40 font-medium">Không có dữ liệu</p>
                </div>
              )}
            </div>

            {/* CARD MẶT TRỜI MỌC / LẶN */}
            <div className="bg-gray-900/70 border border-white/20 rounded-3xl p-6">

              {/* Tiêu đề */}
              <div className="border-b border-white/20 pb-1 mb-3">
                <p className="text-xs md:text-lg uppercase text-sm tracking-[2px] text-white font-medium">MẶT TRỜI</p>
              </div>

              <div className="flex flex-col gap-3 mt-4 md:flex-row md:mx-4 min-[1160px]:mx-10 justify-between items-center ">
                {/* Lan */}
                <div className="flex flex-col-reverse items-center justify-between gap-2 min-[1160px]:gap-3 mt-3">
                  <div className="flex flex-col items-center gap-1 ">
                    <div className="text-sm md:text-2xl min-[1160px]:text-4xl font-medium tracking-[1px] text-white">
                      {weatherData.weatherApi?.sunset || "18:08"}
                    </div>
                    <div className="text-xs md:text-sm min-[1160px]:text-lg text-white/70">
                      Mặt trời lặn
                    </div>
                  </div>
                  <div>
                    <img src={SunSetIcon} alt="Sunset" className="w-[40px] md:w-[80px] min-[1160px]:w-[120px] h-auto object-cover" />
                  </div>
                </div>
                {/* Moc */}

                <div className="flex flex-col-reverse items-center justify-between gap-2 min-[1160px]:gap-3 mt-3">
                  <div className="flex flex-col items-center gap-1 ">
                    <div className="text-sm md:text-2xl min-[1160px]:text-4xl font-medium tracking-[1px] text-white">
                      {weatherData.weatherApi?.sunrise || "05:59"}
                    </div>
                    <div className="text-xs md:text-sm min-[1160px]:text-lg text-white/70">
                      Mặt trời mọc
                    </div>
                  </div>
                  <div>
                    <img src={SunRiseIcon} alt="Sunrise" className="w-[40px] md:w-[80px] min-[1160px]:w-[120px] h-auto object-cover" />
                  </div>
                </div>
              </div>
            </div>
            {/* CARD 4: TRĂNG NON */}
            <div className="bg-gray-900/70 border border-white/20 rounded-3xl p-6 flex flex-col h-full">
              <div className="border-b border-white/20 pb-1 mb-3 shrink-0">
                <p className="text-xs md:text-lg uppercase text-sm tracking-[2px] text-white font-medium">MẶT TRĂNG</p>
              </div>

              <div className="flex-1 flex flex-col min-[950px]:flex-row-reverse justify-center min-[950px]:justify-between mt-4 md:mt-0 gap-3 min-[950px]:gap-5 items-center">
                <div className="w-24 h-24 md:w-32 md:h-32 min-[950px]:w-40 min-[950px]:h-40 mx-auto rounded-full overflow-hidden bg-black/20 shrink-0">
                  <img
                    src={moonDetails.image}
                    alt={moonDetails.label}
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.4 }}
                  />
                </div>

                <p className="flex flex-col text-xs md:text-sm text-white/70 text-left w-full min-[950px]:w-auto mt-2 min-[950px]:mt-0">
                  <span>Pha trăng: <span className="text-sm font-medium md:text-base min-[950px]:text-lg text-white">{moonDetails.label}</span></span>
                  <span className="mt-1">Độ chiếu sáng: <span className="text-sm font-medium md:text-base min-[950px]:text-lg text-white">{moonIllumination}%</span></span>
                </p>
              </div>
            </div>

          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default WeatherData;