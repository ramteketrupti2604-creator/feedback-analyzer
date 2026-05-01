async function analyze() {
  const text = document.getElementById("inputText").value;
  const outputBox = document.getElementById("output");

  if (!text) {
    outputBox.innerText = "❌ Please enter transcript";
    return;
  }

  outputBox.innerText = "Analyzing...";

  try {
    const response = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    // 🔥 STEP 1: raw response check
    const rawText = await response.text();

    // 👉 Debug ke liye console me dekho
    console.log("Raw Response:", rawText);

    // 🔥 STEP 2: check if HTML aa raha hai
    if (rawText.startsWith("<")) {
      throw new Error("Server returned HTML instead of JSON. Check backend.");
    }

    // 🔥 STEP 3: safely parse JSON
    const data = JSON.parse(rawText);

    // 🔥 STEP 4: pretty print
    outputBox.innerText = JSON.stringify(data, null, 2);

  } catch (error) {
    outputBox.innerText = "❌ Error: " + error.message;
    console.error(error);
  }
}