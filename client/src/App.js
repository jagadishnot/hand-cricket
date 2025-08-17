// client/src/App.js
import React, { useState, useEffect, useCallback } from "react";
import HandDetector from "./components/HandDetector";
import AIHand from "./components/AIHand";

function App() {
  const [userNumber, setUserNumber] = useState(null);
  const [aiNumber, setAiNumber] = useState(null);
  const [result, setResult] = useState("Click Start to begin!");
  const [score, setScore] = useState(0);
  const [outs, setOuts] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameActive, setIsGameActive] = useState(false);

  // Wrap checkResult in useCallback to avoid eslint warnings and maintain stable reference
  const checkResult = useCallback(
    (user, ai) => {
      console.log(`🤚 You: ${user}, 🤖 AI: ${ai}`);

      if (user < 1 || user > 6) {
        setResult("👋 Show 1 to 6 fingers");
        return;
      }

      if (user === ai) {
        const newOuts = outs + 1;
        setOuts(newOuts);
        setResult("😵 OUT!");

        if (newOuts >= 3) {
          setGameOver(true);
          setIsGameActive(false);
          setResult("🛑 Game Over!");
        }
      } else {
        setScore((prev) => prev + user);
        setResult(`🏏 You scored: ${user}`);
      }

      setUserNumber(null);
      setAiNumber(null);
    },
    [outs]
  );

  useEffect(() => {
    if (
      userNumber !== null &&
      aiNumber !== null &&
      isGameActive &&
      !gameOver
    ) {
      checkResult(userNumber, aiNumber);
    }
  }, [userNumber, aiNumber, isGameActive, gameOver, checkResult]);

  const handleUserInput = (fingers) => {
    if (!gameOver && isGameActive && fingers !== null) {
      setUserNumber(fingers);
      console.log("User fingers:", fingers);
    }
  };

  const handleAIMove = (aiMove) => {
    if (!gameOver && isGameActive) {
      setAiNumber(aiMove);
      console.log("AI move:", aiMove);
    }
  };

  const startGame = () => {
    setScore(0);
    setOuts(0);
    setGameOver(false);
    setIsGameActive(true);
    setResult("Game Started! Show your hand");
  };

  const pauseGame = () => {
    setIsGameActive(false);
    setResult("⏸️ Game Paused");
  };

  const restartGame = () => {
    setScore(0);
    setOuts(0);
    setGameOver(false);
    setIsGameActive(false);
    setUserNumber(null);
    setAiNumber(null);
    setResult("Game restarted. Click Start to play!");
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1>✋ Hand Cricket Game</h1>

      <div style={{ margin: "1rem" }}>
        <button onClick={startGame} disabled={isGameActive || gameOver}>
          ▶️ Start Game
        </button>
        <button onClick={pauseGame} disabled={!isGameActive || gameOver}>
          ⏸️ Pause Game
        </button>
        <button onClick={restartGame}>🔁 Restart</button>
      </div>

      <AIHand onNewMove={handleAIMove} isGameActive={isGameActive} />
      <HandDetector onDetect={handleUserInput} isGameActive={isGameActive} />

      <h2>🏆 Score: {score} | ❌ Outs: {outs}/3</h2>
      <h2 style={{ fontSize: "2rem", margin: "1rem" }}>{result}</h2>
    </div>
  );
}

export default App;
