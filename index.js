// index.js
import express from "express";
import cors from "cors";

// If using .env, uncomment the next two lines and `npm i dotenv`
// import dotenv from "dotenv";
// dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- Owner identity (configure as needed) ---
const FULL_NAME = (process.env.FULL_NAME || "John Doe").toLowerCase();
const DOB = process.env.DOB_DDMMYYYY || "17091999";
const EMAIL = process.env.EMAIL || "john@xyz.com";
const ROLL = process.env.ROLL_NUMBER || "ABCD123";
const USER_ID = `${FULL_NAME.replace(/\s+/g, "_")}_${DOB}`;

// --- Helpers ---
const isNumber = (s) => /^-?\d+$/.test(s);            // numeric strings (optional minus)
const isAlphabet = (s) => /^[A-Za-z]+$/.test(s);      // purely letters

function buildResponse(data) {
  const odd_numbers = [];
  const even_numbers = [];
  const alphabets = [];
  const special_characters = [];
  let sum = 0;

  // Collect every alphabetical character across ALL inputs (for concat_string)
  const allLetters = [];

  for (const raw of data) {
    // Treat everything as string for classification
    const token = String(raw);

    // Extract letters from this token (for concat_string)
    const lettersInToken = token.match(/[A-Za-z]/g) || [];
    allLetters.push(...lettersInToken);

    if (isNumber(token)) {
      const n = parseInt(token, 10);
      sum += n;
      (Math.abs(n) % 2 === 0 ? even_numbers : odd_numbers).push(token); // return as strings
    } else if (isAlphabet(token)) {
      alphabets.push(token.toUpperCase()); // keep whole token, uppercase
    } else {
      special_characters.push(token);
    }
  }

  // Build concat_string: reverse(all letters) with alternating caps (Upper, lower, Upper, ...)
  const rev = allLetters.reverse();
  const concat_string = rev
    .map((ch, idx) => (idx % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join("");

  return {
    is_success: true,
    user_id: USER_ID,
    email: EMAIL,
    roll_number: ROLL,
    odd_numbers,
    even_numbers,
    alphabets,
    special_characters,
    sum: String(sum),
    concat_string,
  };
}

// --- Route ---
app.post("/bfhl", (req, res) => {
  try {
    const payload = req.body || {};
    const arr = Array.isArray(payload.data) ? payload.data : null;

    if (!arr) {
      // Graceful error: return 200 with is_success=false (per problem statement style)
      return res.status(200).json({
        is_success: false,
        user_id: USER_ID,
        email: EMAIL,
        roll_number: ROLL,
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: "0",
        concat_string: "",
        message: "Invalid request: 'data' must be an array of strings.",
      });
    }

    const result = buildResponse(arr);
    return res.status(200).json(result);
  } catch (err) {
    // Graceful exception handling with 200 + is_success=false
    return res.status(200).json({
      is_success: false,
      user_id: USER_ID,
      email: EMAIL,
      roll_number: ROLL,
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: "0",
      concat_string: "",
      message: "Unexpected error occurred.",
    });
  }
});

// Health (optional)
app.get("/", (_req, res) => res.send("BFHL API is running"));

// Start (for local/dev; on hosts like Render/Railway, PORT is injected)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`BFHL API listening on port ${PORT}`);
});
