
const axios = require('axios');
const redisClient = require('../config/redis');
const config = require('../config/config');

const fetchWeatherData = async (city) => {
  const normalizedCity = city.toLowerCase().trim();
  const cacheKey = `weather:${normalizedCity}`;

  // 1. Cek data di Redis
  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    console.log(`[CACHE HIT] Mengambil data '${city}' dari Redis Cache`);

    return {
      isCache: true,
      data: JSON.parse(cachedData)
    };
  }

  // 2. Cache Miss: Panggil Visual Crossing API
  console.log(`[CACHE MISS] Mengambil data '${city}' dari Visual Crossing API`);

  const apiKey = process.env.VISUAL_CROSSING_API_KEY;

  if (!apiKey) {
    throw new Error('VISUAL_CROSSING_API_KEY belum diatur');
  }

  const url =
    `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}`;

  const response = await axios.get(url, {
    params: {
      unitGroup: 'metric',
      key: apiKey,
      contentType: 'json'
    }
  });

  const rawData = response.data;

  if (!rawData.currentConditions) {
    throw new Error('Data currentConditions tidak ditemukan');
  }

  const current = rawData.currentConditions;

  const transformedData = {
    city: rawData.resolvedAddress,
    temperature: current.temp,
    condition: current.conditions,
    humidity: current.humidity,
    windspeed: current.windspeed,
    description: rawData.description
  };

  // 3. Simpan data dengan TTL
  await redisClient.set(
    cacheKey,
    JSON.stringify(transformedData),
    { EX: config.CACHE_TTL }
  );

  console.log(`[REDIS] Data '${city}' berhasil disimpan dengan TTL ${config.CACHE_TTL} detik`);

  return {
    isCache: false,
    data: transformedData
  };
};

module.exports = {
  fetchWeatherData
};
