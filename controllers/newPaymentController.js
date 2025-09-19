// controllers/paymentController.js
const axios = require("axios");

const merchantId = "TESTSEYLAN131";
const username = `merchant.${merchantId}`;
const password = "ddeb1dce0adcd8acb0266d160176c315";
const sessionUrl = `https://test-seylan.mtf.gateway.mastercard.com/api/rest/version/73/merchant/${merchantId}/session`;

exports.createSession = async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || !description) {
      return res.status(400).json({ error: "Amount and description are required" });
    }

    const requestData = {
      apiOperation: "INITIATE_CHECKOUT",
      order: {
        id: String(Math.floor(Math.random() * 10000)),
        amount: amount,
        currency: "LKR",
        description: description,
      },
      interaction: {
        operation: "PURCHASE",
        merchant: {
          address: { line1: "Test Address1" },
          email: "test@test.com",
          name: merchantId,
        },
      },
    };

    const response = await axios.post(sessionUrl, requestData, {
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
      },
      auth: {
        username,
        password,
      },
    });

    const data = response.data;

    if (!data.session || !data.session.id) {
      return res.status(400).json({ error: "Session creation failed", data });
    }

    const sessionId = data.session.id;

    res.json({ sessionId });
  } catch (error) {
    console.error("Error creating session:", error.response?.data || error.message);
    res.status(500).json({
      error: "Failed to create session",
      details: error.response?.data || error.message,
    });
  }
};
