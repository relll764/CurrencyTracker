import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:7001/fond";
const LOGO_API_KEY = "pk_UHkWqrPBTlKbx04jU-bdQA";

const HomePage = () => {
  const [allCompanies, setAllCompanies] = useState([]); // Все компании из API
  const [displayedCompanies, setDisplayedCompanies] = useState([]); // Компании для отображения (топ 100)
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Загружаем избранное из localStorage при первом запуске
  useEffect(() => {
    document.body.classList.remove("dark-mode");
    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(storedFavorites);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  };

  const toggleFavorite = (coinId) => {
    let updated;
    if (favorites.includes(coinId)) {
      updated = favorites.filter((id) => id !== coinId);
    } else {
      updated = [...favorites, coinId];
    }
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  useEffect(() => {
    const fetchData = () => {
      axios
        .get(API_URL)
        .then((response) => {
          // Сохраняем все компании
          setAllCompanies(response.data);

          // Фильтруем только топ 100 для отображения
          const nasdaqCompanies = response.data
            .filter(
              (newCoin) =>
                newCoin.exchange &&
                newCoin.exchange.includes("NASDAQ Global Select")
            )
            .slice(0, 100);

          setDisplayedCompanies((prevCompanies) =>
            nasdaqCompanies.map((newCoin) => {
              const oldCoin = prevCompanies.find(
                (c) => c.symbol === newCoin.symbol
              );
              let priceChange = null;

              if (oldCoin) {
                if (newCoin.price > oldCoin.price) {
                  priceChange = "up";
                } else if (newCoin.price < oldCoin.price) {
                  priceChange = "down";
                }
              }

              const baseColor = darkMode ? "#ffffff" : "#111827";

              return {
                ...newCoin,
                priceChange,
                priceColor: baseColor,
              };
            })
          );
        })
        .catch((error) => console.error("Ошибка при загрузке данных:", error));
    };

    fetchData();
    const intervalId = setInterval(fetchData, 50000);
    return () => clearInterval(intervalId);
  }, [darkMode]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }

    // Ищем по всем компаниям, а не только по отображаемым
    const results = allCompanies.filter(
      (coin) =>
        coin.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(results);
  }, [searchQuery, allCompanies]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setShowSearchResults(true);
  };

  const handleSearchResultClick = (coin) => {
    setSelectedCoin(coin);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  useEffect(() => {
    if (!selectedCoin) return;

    setIsChartLoading(true);

    const container = document.getElementById("tradingview-advanced-chart");
    if (container) container.innerHTML = "";

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    const symbol = `NASDAQ:${selectedCoin.symbol.toUpperCase()}`;

    script.innerHTML = JSON.stringify({
      width: "100%",
      height: "500",
      autosize: false,
      symbol: symbol,
      interval: "D",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "ru",
      enable_publishing: false,
      allow_symbol_change: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      container_id: "tradingview-advanced-chart",
    });

    script.onload = () => {
      setTimeout(() => {
        setIsChartLoading(false);
      }, 2000);
    };

    if (container) {
      container.appendChild(script);
    }
  }, [selectedCoin]);

  const formatNumber = (num) => {
    if (!num) return "—";
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatPrice = (price) => {
    if (!price) return "—";

    // Для цены >= 0.1 — обычное форматирование с 2 знаками
    if (price >= 0.1) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(price);
    }

    // Для цены < 0.1 — кастомное форматирование (4 значащих цифры после ведущих нулей)
    const str = price.toString();
    const [, decimal = ""] = str.split(".");

    // 1. Подсчитываем количество ведущих нулей после запятой
    let leadingZeros = 0;
    for (let i = 0; i < decimal.length; i++) {
      if (decimal[i] === "0") {
        leadingZeros++;
      } else {
        break;
      }
    }

    // 2. Удаляем ведущие нули: превращаем в "0.xxxxx"
    const trimmed = "0." + decimal.slice(leadingZeros);

    // 3. Берём только 4 значащих цифры после запятой
    const digitsOnly = trimmed.slice(2); // убираем "0."
    let meaningfulDigits = "";
    let sigCount = 0;

    for (let i = 0; i < digitsOnly.length; i++) {
      const digit = digitsOnly[i];
      meaningfulDigits += digit;
      if (digit !== "0") {
        sigCount++;
      }
      if (sigCount === 4) break;
    }

    // 4. Восстанавливаем исходную структуру: добавляем ведущие нули обратно
    const finalDecimal = "0." + "0".repeat(leadingZeros) + meaningfulDigits;

    return "$" + finalDecimal;
  };

  const formatPercentage = (percent) => {
    if (!percent) return "—";
    return `${percent > 0 ? "+" : ""}${percent.toFixed(2)}%`;
  };

  const getPercentageClass = (percent) => {
    if (!percent) return "";
    return percent > 0 ? "positive" : "negative";
  };

  const filteredCompanies =
    activeTab === "favorites"
      ? displayedCompanies.filter((coin) => favorites.includes(coin.symbol))
      : displayedCompanies;

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>
      <header className="header">
        <div className="header-left">
          <div className="logo">C</div>
          <h1 className="title">СurrencyTracker</h1>
          <nav className="nav">
            <button onClick={() => (window.location.href = "/")}>
              Криптовалюты
            </button>
            <button onClick={() => (window.location.href = "/about")}>
              Фиатные валюты
            </button>
          </nav>
        </div>
        <div className="header-right">
          <div className="search-container">
            <div className="search-wrapper">
              <input
                type="text"
                placeholder="Поиск компаний..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
                onFocus={() => setShowSearchResults(true)}
                onBlur={() =>
                  setTimeout(() => setShowSearchResults(false), 200)
                }
              />
              {showSearchResults && searchResults.length > 0 && (
                <div className="search-results">
                  {searchResults.map((coin) => (
                    <div
                      key={coin.symbol}
                      className="search-result-item"
                      onClick={() => handleSearchResultClick(coin)}
                    >
                      <img
                        src={`https://img.logo.dev/ticker/${coin.symbol}?token=${LOGO_API_KEY}&format=png&retina=true`}
                        alt={coin.companyName}
                        className="search-result-icon"
                      />
                      <span className="search-result-name">
                        {coin.companyName}
                      </span>
                      <span className="search-result-symbol">
                        {coin.symbol}
                      </span>
                      <span className="search-result-price">
                        {formatPrice(coin.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="theme-switcher">
            <span className="theme-label">Тема</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={toggleDarkMode}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <button className="btn-primary">Регистрация</button>
          <button className="btn-outline">Войти</button>
        </div>
      </header>

      <div className="content">
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="tabs">
              <button
                className={activeTab === "all" ? "active-tab" : ""}
                onClick={() => setActiveTab("all")}
              >
                Список компаний
              </button>
              <button
                className={activeTab === "favorites" ? "active-tab" : ""}
                onClick={() => setActiveTab("favorites")}
              >
                Избранное
              </button>
            </div>
          </div>
          <ul className="coin-list">
            {filteredCompanies.map((coin, index) => (
              <li
                key={coin.symbol}
                className={`coin-item ${
                  selectedCoin?.symbol === coin.symbol ? "active" : ""
                }`}
                onClick={() => setSelectedCoin(coin)}
              >
                <div className="coin-info">
                  <span className="cmc_rank">{index + 1}</span>
                  <img
                    src={`https://img.logo.dev/ticker/${coin.symbol}?token=${LOGO_API_KEY}&format=png&retina=true`}
                    alt={coin.companyName}
                    className="coin-icon"
                  />
                  <span className="symbol">{coin.companyName}</span>
                  <span className="symbol-1">{coin.symbol}</span>
                </div>
                <span
                  className={`price ${
                    coin.priceChange === "up"
                      ? "price-up"
                      : coin.priceChange === "down"
                      ? "price-down"
                      : ""
                  }`}
                  style={{ color: coin.priceColor }}
                >
                  {formatPrice(coin.price)}
                </span>
                <span
                  className="favorite"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(coin.symbol);
                  }}
                  style={{ marginLeft: "auto", cursor: "pointer" }}
                >
                  {favorites.includes(coin.symbol) ? "★" : "☆"}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        <main className="main">
          {selectedCoin ? (
            <div className="coin-details">
              <div className="coin-header">
                <div className="coin-title">
                  <img
                    src={`https://img.logo.dev/ticker/${selectedCoin.symbol}?token=${LOGO_API_KEY}&format=png&retina=true`}
                    alt={selectedCoin.companyName}
                    className="coin-icon-large"
                  />
                  <h2>
                    {selectedCoin.companyName}{" "}
                    <span>({selectedCoin.symbol})</span>
                  </h2>
                </div>
                <div className="coin-price">
                  <div className="price-value">
                    {formatPrice(selectedCoin.price)}
                  </div>
                </div>
              </div>

              <div className="coin-stats">
                <div className="stat-item">
                  <div className="stat-label">Market Cap</div>
                  <div className="stat-value">
                    ${formatNumber(selectedCoin.marketCap.toFixed(2))}
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Volume (24h)</div>
                  <div className="stat-value">
                    ${formatNumber(selectedCoin.volume)}
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Sector</div>
                  <div className="stat-value">{selectedCoin.sector}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Industry</div>
                  <div className="stat-value">{selectedCoin.industry}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Exchange</div>
                  <div className="stat-value">
                    {selectedCoin.exchangeShortName}
                  </div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Country</div>
                  <div className="stat-value">{selectedCoin.country}</div>
                </div>
              </div>

              <div className="chart-container">
                {isChartLoading && (
                  <div className="loader-container">
                    <div className="loader" />
                  </div>
                )}
                <div id="tradingview-advanced-chart" />
              </div>
            </div>
          ) : (
            <div className="select-coin-message">
              <p>Выберите компанию из списка слева</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomePage;
