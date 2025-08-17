// client/src/components/AIHand.js
import React, { useEffect, useState } from "react";

const AIHand = ({ onNewMove, difficulty = "easy", userHistory = [], isGameActive }) => {
  const [aiNumber, setAiNumber] = useState(null);

  useEffect(() => {
    if (!isGameActive) {
      setAiNumber(null);
      return;
    }

    const generateMove = () => {
      if (difficulty === "hard" && userHistory.length > 0) {
        const recent = userHistory[userHistory.length - 1];
        const options = [1, 2, 3, 4, 5, 6].filter((n) => n !== recent);
        return options[Math.floor(Math.random() * options.length)];
      }

      // Easy mode: purely random
      return Math.floor(Math.random() * 6) + 1;
    };

    const interval = setInterval(() => {
      const aiMove = generateMove();
      setAiNumber(aiMove);
      if (onNewMove) onNewMove(aiMove);
    }, 1800); // slower AI moves for better balance

    return () => clearInterval(interval);
  }, [difficulty, userHistory, onNewMove, isGameActive]);

  return (
    <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>
      🤖 AI: {aiNumber !== null ? aiNumber : "-"}
    </div>
  );
};

export default AIHand;
