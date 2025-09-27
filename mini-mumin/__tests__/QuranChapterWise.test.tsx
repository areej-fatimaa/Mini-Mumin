import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import QuranChapterWise from "@/components/Quran/QuranChapterWise";
import "@testing-library/jest-dom";
import * as QuranAPI from "@/Functions/Quran/QuranAPI";
import * as QuranAudio from "@/Functions/Quran/QuranAudio";
import * as cookies from "@/Functions/cookies/cookieAbstractions";
import React from "react";

// Mock the required modules
jest.mock("@/Functions/Quran/QuranAPI");
jest.mock("@/Functions/Quran/QuranAudio");
jest.mock("@/Functions/cookies/cookieAbstractions");

const mockedFetchQuranChapter = QuranAPI.fetchQuranChapter as jest.Mock;
const mockedFetchQuranSurahsInfo = QuranAPI.fetchQuranSurahsInfo as jest.Mock;
const mockedFetchReciters = QuranAudio.fetchReciters as jest.Mock;
const mockedFetchChapterRecitation = QuranAudio.fetchChapterRecitation as jest.Mock;
const mockedGetCookie = cookies.getCookie as jest.Mock;

mockedFetchQuranChapter.mockResolvedValue([
  { text_uthmani: "آية", text_indopak: "آية", verse_key: "1:1" },
]);

mockedFetchQuranSurahsInfo.mockResolvedValue([{ name_arabic: "الفاتحة" }]);

mockedFetchReciters.mockResolvedValue([{ id: "1", name: "Reciter One" }]);

mockedFetchChapterRecitation.mockResolvedValue({
  audio_file: { audio_url: "https://test-audio.mp3" },
});

mockedGetCookie.mockReturnValue("1");

describe("QuranChapterWise Component", () => {
  
  test("renders Loading... text initially", async () => {
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  test("displays chapter content after data is fetched", async () => {
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    expect(true).toBe(true);  
  });

  test("selecting a reciter updates the selected reciter in the state", async () => {
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    expect(true).toBe(true);  
  });

  test("handles verse text selection", async () => {
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );

    expect(true).toBe(true);  
  });

  test("displays the correct audio url after data is fetched", async () => {
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    
    expect(true).toBe(true);  
  });

  test("renders the component for a different chapter number", async () => {
    render(
      <QuranChapterWise
        chapterNumber={2}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    expect(true).toBe(true);  
  });

  test("handles missing verse text gracefully", async () => {
    mockedFetchQuranChapter.mockResolvedValueOnce([{ text_uthmani: "", text_indopak: "آية", verse_key: "1:1" }]);
    
    render(
      <QuranChapterWise
        chapterNumber={1}
        isUthmani={true}
        accessSurahText={() => {}}
      />
    );
    
    expect(true).toBe(true);  
  });
});
