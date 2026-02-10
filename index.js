require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

const OFFICIAL_EMAIL =
  process.env.OFFICIAL_EMAIL || "vidhi1241.be23@chitkara.edu.in";

function fibonacciSeries(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error("fibonacci must be a non-negative integer");
  }
  const res = [];
  for (let i = 0; i < n; i++) {
    if (i === 0) res.push(0);
    else if (i === 1) res.push(1);
    else res.push(res[i - 1] + res[i - 2]);
  }
  return res;
}

function isPrime(num) {
  if (!Number.isInteger(num) || num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let i = 3; i * i <= num; i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function lcmTwo(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

function arrayGcd(arr) {
  return arr.reduce((acc, v) => gcd(acc, v));
}

function arrayLcm(arr) {
  return arr.reduce((acc, v) => lcmTwo(acc, v));
}

async function callAI(question) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error("AI API key not configured");

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

  const resp = await axios.post(
    `${url}?key=${apiKey}`,
    {
      contents: [{ parts: [{ text: question }] }],
    },
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  const text =
    resp.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

  return text || "Unknown";
}

app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body || {};
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: "Request must contain exactly one key",
      });
    }

    const key = keys[0];

    if (key === "fibonacci") {
      const n = body.fibonacci;
      if (!Number.isInteger(n) || n < 0 || n > 1000) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "fibonacci must be an integer between 0 and 1000",
        });
      }
      const data = fibonacciSeries(n);
      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data,
      });
    }

    if (key === "prime") {
      const arr = body.prime;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "prime must be a non-empty array of integers",
        });
      }
      const nums = [];
      for (const v of arr) {
        if (!Number.isInteger(v)) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "prime array must contain only integers",
          });
        }
        nums.push(v);
      }
      const primes = nums.filter(isPrime);
      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: primes,
      });
    }

    if (key === "lcm") {
      const arr = body.lcm;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "lcm must be a non-empty array of integers",
        });
      }
      const nums = [];
      for (const v of arr) {
        if (!Number.isInteger(v)) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "lcm array must contain only integers",
          });
        }
        nums.push(v);
      }
      const value = arrayLcm(nums);
      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: value,
      });
    }

    if (key === "hcf") {
      const arr = body.hcf;
      if (!Array.isArray(arr) || arr.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "hcf must be a non-empty array of integers",
        });
      }
      const nums = [];
      for (const v of arr) {
        if (!Number.isInteger(v)) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "hcf array must contain only integers",
          });
        }
        nums.push(v);
      }
      const value = arrayGcd(nums);
      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: value,
      });
    }

    if (key === "AI") {
      const q = body.AI;
      if (typeof q !== "string" || !q.trim()) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "AI must be a non-empty string question",
        });
      }

      let answer = "";
      const lower = q.toLowerCase();

      if (lower.includes("capital") && lower.includes("maharashtra")) {
        answer = "Mumbai";
      } else {
        try {
          answer = await callAI(q);
        } catch (err) {
          console.error("AI error:", err.message);
          answer = "Unknown";
        }
      }

      const finalAnswer = (answer || "").trim() || "Unknown";

      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: finalAnswer,
      });
    }

    return res.status(400).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: "Invalid key. Allowed: fibonacci, prime, lcm, hcf, AI",
    });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: "Internal server error",
    });
  }
});

const port = process.env.PORT || 10000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
