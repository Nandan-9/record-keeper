import { useState } from "react";

export default function App() {
  const [duration, setDuration] = useState(20);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("");

  const API_BASE = "http://127.0.0.1:8000";

  const startRecording = async () => {
    try {
      setLoading(true);
      setTranscript("");

      const response = await fetch(
        `${API_BASE}/record?duration=${duration}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      setTranscript(data.transcript);
      setLanguage(data.language);
    } catch (error) {
      console.error(error);
      alert("Failed to record audio");
    } finally {
      setLoading(false);
    }
  };

  const uploadAudio = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setTranscript("");

      const response = await fetch(`${API_BASE}/transcribe`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setTranscript(data.transcript);
      setLanguage(data.language);
    } catch (error) {
      console.error(error);
      alert("Failed to upload audio");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6">
          EOD Voice Logger
        </h1>

        <div className="mb-6">
          <label className="block mb-2 font-medium">
            Recording Duration (seconds)
          </label>

          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full border rounded-lg px-4 py-2"
            min={5}
            max={300}
          />
        </div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={startRecording}
            disabled={loading}
            className="bg-black text-white px-6 py-3 rounded-xl hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Start Recording"}
          </button>

          <label className="bg-gray-200 px-6 py-3 rounded-xl cursor-pointer hover:bg-gray-300">
            Upload Audio
            <input
              type="file"
              accept=".wav,.mp3,.m4a"
              className="hidden"
              onChange={uploadAudio}
            />
          </label>
        </div>

        {language && (
          <div className="mb-4 text-sm text-gray-500">
            Detected Language: {language}
          </div>
        )}

        {transcript && (
          <div>
            <h2 className="text-xl font-semibold mb-3">
              Transcript
            </h2>

            <div className="bg-gray-50 border rounded-xl p-4 whitespace-pre-wrap">
              {transcript}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}