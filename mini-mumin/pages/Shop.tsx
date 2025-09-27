"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ErrorBox from "@/components/UI/ErrorBox";
import SucessBox from "@/components/UI/SuccessBox";
import ReactModal from "react-modal";
import { SparklesIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { onPageLoadApplyTheme } from "@/Functions/ThemeApply";
import { getCookie } from "@/Functions/cookies/cookieAbstractions";
import { BuyTheme } from "@/Functions/quranRewards";
import LoadingSpinner from "@/components/UI/LoadingSpinner";

export default function Home() {
  const router = useRouter();
  const [themes, setThemes] = useState<string>("default,dark,sepia");
  const [showModal, setShowModal] = useState(false);
  const [modalSuccess, setModalSuccess] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  const handleBuy = async (name: string, cost: number) => {
    setBuying(true);
    const result = await BuyTheme(name, cost);
    setModalSuccess(result);
    setShowModal(true);
    setBuying(false);
  };

  useEffect(() => {
    onPageLoadApplyTheme();
    const themes = getCookie("themes");
    if (themes) setThemes(themes);
    setLoading(false);
  }, []);

  const ownedThemes = themes.split(",");

  const cards = [
    {
      cost: 500,
      title: "Solarized Light",
      description: "A light theme with soft colors for better readability",
      icon: SparklesIcon,
      name: "solarized-light",
      accentColor: "bg-teal-600",
    },
    {
      cost: 500,
      title: "Solarized Dark",
      description: "A dark theme with muted tones for low-light environments",
      icon: SparklesIcon,
      name: "solarized-dark",
      accentColor: "bg-teal-400",
    },
    {
      cost: 1000,
      title: "High Contrast",
      description: "A theme with high contrast for better visibility",
      icon: SparklesIcon,
      name: "high-contrast",
      accentColor: "bg-yellow-500",
    },
    {
      cost: 5000,
      title: "Pastel",
      description: "A soft pastel theme for a calming experience",
      icon: SparklesIcon,
      name: "pastel",
      accentColor: "bg-pink-400",
    },
    {
      cost: 5000,
      title: "Blue",
      description: "A blue theme for a refreshing look",
      icon: SparklesIcon,
      name: "blue",
      accentColor: "bg-blue-500",
    },
  ];

  const colorPalettes = [
    {
      theme: "Solarized Light",
      colors: {
        primary: "#0d9488",
        background: "#fdf6e3",
        text: "#657b83",
        contrast: "#eee8d5",
        highlight: "#14b8a6",
      },
    },
    {
      theme: "Solarized Dark",
      colors: {
        primary: "#2dd4bf",
        background: "#002b36",
        text: "#839496",
        contrast: "#073642",
        highlight: "#14b8a6",
      },
    },
    {
      theme: "High Contrast",
      colors: {
        primary: "#eab308",
        background: "#000000",
        text: "#ffffff",
        contrast: "#ffffff",
        highlight: "#facc15",
      },
    },
    {
      theme: "Pastel",
      colors: {
        primary: "#f472b6",
        background: "#f8f0f8",
        text: "#374151",
        contrast: "#ffffff",
        highlight: "#f9a8d4",
      },
    },
    {
      theme: "Blue",
      colors: {
        primary: "#3b82f6",
        background: "#e3f2fd",
        text: "#1e3a8a",
        contrast: "#ffffff",
        highlight: "#60a5fa",
      },
    },
  ];
  const filteredCards = cards.filter(
    (card) => !ownedThemes.includes(card.name)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-4 bg-white shadow mb-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-700 hover:text-black"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back
        </button>
        <h1 className="text-lg font-semibold">Buy Themes</h1>
        <div />
      </nav>
  
      {isLoading ? (
        <div className="flex justify-center items-center h-96">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
          {filteredCards.map((card, index) => {
            const palette = colorPalettes.find(
              (p) => p.theme === card.title
            )?.colors;
            return (
              <div
                key={index}
                className={`p-6 rounded-2xl shadow-md ${card.accentColor} text-white flex flex-col`}
              >
                <div className="flex items-center mb-4">
                  <card.icon className="h-8 w-8 mr-3" />
                  <h2 className="text-xl font-bold">{card.title}</h2>
                </div>
                <p className="mb-4 text-sm">{card.description}</p>
                <p className="mb-4 text-sm font-semibold">
                  Cost: {card.cost} points
                </p>
                <div className="flex flex-wrap gap-2 my-4">
                  {palette &&
                    Object.values(palette).map((color, idx) => (
                      <div
                        key={idx}
                        className="w-6 h-6 rounded-full border border-white shadow-sm transition-transform hover:scale-110"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                </div>
                <button
                  onClick={() => handleBuy(card.name, card.cost)}
                  disabled={buying}
                  className="mt-auto bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 disabled:opacity-50"
                >
                  {buying ? <LoadingSpinner /> : "Buy"}
                </button>
              </div>
            );
          })}
        </div>
      )}
  
      <ReactModal
        isOpen={showModal}
        onRequestClose={() => setShowModal(false)}
        className="p-4 bg-white rounded-xl shadow-xl max-w-md mx-auto mt-20"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
      >
        {modalSuccess ? (
          <SucessBox message="Theme purchased successfully!" />
        ) : (
          <ErrorBox message="Not enough points. Try again." />
        )}
        <button
          onClick={() => setShowModal(false)}
          className="mt-4 px-4 py-2 bg-gray-200 rounded"
        >
          Close
        </button>
      </ReactModal>
    </div>
  );
}
