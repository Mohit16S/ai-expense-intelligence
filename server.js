// require("dotenv").config();
// console.log(process.env.OPENAI_API_KEY);

let budget = 0;

require("dotenv").config();
const express = require("express");
const OpenAI = require("openai");

const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json());

// OpenAI setup
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory storage (simple for now)
let expenses = [];

// ===============================
// 🤖 AI Categorization Function
// ===============================
function categorizeExpense(text) {
    console.log("Running categorization");
    console.log("Input text:", text);

  text = text.toLowerCase();

  if (text.includes("swiggy") || text.includes("zomato") || text.includes("food"))
    return "Food";

  if (text.includes("uber") || text.includes("ola") || text.includes("bus"))
    return "Travel";

  if (text.includes("amazon") || text.includes("flipkart") || text.includes("shopping"))
    return "Shopping";

  if (text.includes("electricity") || text.includes("bill"))
    return "Bills";

  return "Other";
}
// ===============================
// ➕ Add Expense API
// ===============================
app.post("/add-expense", async (req, res) => {
  try {
    const { text, amount } = req.body;

    if (!text || !amount) {
      return res.status(400).json({ error: "Text and amount required" });
    }

    const category = categorizeExpense(text);

    const expense = {
      id: expenses.length + 1,
      text,
      amount,
      category,
      date: new Date(),
    };

    expenses.push(expense);

    res.json({
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// ===============================
// 💰 Set Budget API
// ===============================
app.post("/set-budget", (req, res) => {
  const { amount } = req.body;

  if (!amount) {
    return res.status(400).json({ error: "Budget amount required" });
  }

  budget = amount;

  res.json({
    message: "Budget set successfully",
    budget
  });
});

// ===============================
// 📊 Get All Expenses
// ===============================
app.get("/expenses", (req, res) => {
  res.json(expenses);
});

// ===============================
// 📈 Insights + Recommendations
// ===============================
app.get("/insights", (req, res) => {
  try {
    if (expenses.length === 0) {
      return res.json({
        message: "No expenses added yet",
      });
    }

    let total = 0;
    let categoryMap = {};

    // Calculate totals
    expenses.forEach((e) => {
      total += e.amount;
      categoryMap[e.category] =
        (categoryMap[e.category] || 0) + e.amount;
    });

    // Generate insights
    let insights = [];

    for (let cat in categoryMap) {
      let percent = ((categoryMap[cat] / total) * 100).toFixed(1);
      insights.push(`${cat}: ${percent}% of total spending`);
    }

    if (categoryMap["Food"] > total * 0.3) {
      insights.push("⚠️ High spending on food");
    }

    if (categoryMap["Shopping"] > total * 0.25) {
      insights.push("⚠️ High shopping expenses");
    }

    // Recommendations
    let recommendations = [];

    if (categoryMap["Food"] > total * 0.3) {
      recommendations.push(
        "Try reducing food delivery and cook more"
      );
    }

    if (categoryMap["Shopping"] > total * 0.25) {
      recommendations.push(
        "Avoid impulsive shopping and set a budget"
      );
    }

    if (total > 5000) {
      recommendations.push(
        "Consider setting a monthly spending limit"
      );
    }

    let budgetStatus = null;

if (budget > 0) {
  if (total > budget) {
    insights.push("⚠️ You have exceeded your budget!");
    recommendations.push("Reduce discretionary spending immediately.");
  } else {
    let remaining = budget - total;
    insights.push(`You have ₹${remaining} remaining in your budget.`);
  }

  budgetStatus = {
    budget,
    spent: total,
    remaining: budget - total
  };
}

res.json({
  total,
  breakdown: categoryMap,
  budget: budgetStatus,
  insights,
  recommendations,
});


    
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error generating insights" });
  }
});

// ===============================
// 🏠 Root Route
// ===============================
app.get("/", (req, res) => {
  res.send("🚀 AI Expense Intelligence Backend Running");
});

// ===============================
// ▶️ Start Server
// ===============================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});