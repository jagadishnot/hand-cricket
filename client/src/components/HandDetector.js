// src/components/HandDetector.js

import React, { useRef, useState, useEffect } from "react";
import * as handpose from "@tensorflow-models/handpose";
import * as tf from "@tensorflow/tfjs";
import Webcam from "react-webcam";

const HandDetector = ({ onDetect, isGameActive = true }) => {
  const webcamRef = useRef(null);
  const [fingerCount, setFingerCount] = useState(null);

  // Finger counting logic
  const countFingers = (landmarks) => {
    const tips = [8, 12, 16, 20]; // index to pinky finger tips
    const base = [6, 10, 14, 18]; // base of those fingers
    let count = 0;

    for (let i = 0; i < tips.length; i++) {
      // Check vertical positions to detect raised fingers
      if (landmarks[tips[i]][1] < landmarks[base[i]][1]) {
        count++;
      }
    }

    // Thumb detection (horizontal)
    if (landmarks[4][0] > landmarks[3][0]) {
      count++;
    }

    return count;
  };

  useEffect(() => {
    let intervalId;

    const loadModelAndDetect = async () => {
      try {
        // Set TensorFlow.js backend to webgl (or cpu fallback)
        await tf.setBackend("webgl");
        await tf.ready();

        const net = await handpose.load();
        console.log("✅ Handpose model loaded");

        const detect = async () => {
          if (
            webcamRef.current &&
            webcamRef.current.video.readyState === 4
          ) {
            const video = webcamRef.current.video;
            const hands = await net.estimateHands(video);

            if (hands.length > 0) {
              const landmarks = hands[0].landmarks;
              const count = countFingers(landmarks);

              setFingerCount(count);

              if (onDetect) {
                console.log("HandDetector detected fingers:", count);
                onDetect(count);
              }
            } else {
              setFingerCount(0);
              if (onDetect) {
                console.log("HandDetector no fingers detected, sending 0");
                onDetect(0);
              }
            }
          }
        };

        // Detect every 350ms for a smoother experience but still responsive
        intervalId = setInterval(detect, 350);
      } catch (error) {
        console.error("Error loading model or detecting hand:", error);
      }
    };

    if (isGameActive) {
      loadModelAndDetect();
    } else {
      setFingerCount(null);
      if (onDetect) onDetect(null);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      setFingerCount(null);
      if (onDetect) onDetect(null);
    };
  }, [isGameActive, onDetect]);

  return (
    <div style={{ textAlign: "center", marginTop: 20 }}>
      <h2>🧍‍♂️ Your Hand</h2>
      <Webcam
        ref={webcamRef}
        mirrored
        screenshotFormat="image/jpeg"
        style={{
          width: 400,
          height: 300,
          borderRadius: 10,
          border: "2px solid #ccc",
        }}
      />
      <h1 style={{ fontSize: "4rem", marginTop: "1rem", color: "#00BFFF" }}>
        Fingers: {fingerCount !== null ? fingerCount : "-"}
      </h1>
    </div>
  );
};

export default HandDetector;
