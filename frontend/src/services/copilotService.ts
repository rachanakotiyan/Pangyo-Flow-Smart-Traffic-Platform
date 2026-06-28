import axios from "axios";

export const askCopilot = async (
  question: string
) => {

  const response = await axios.post(
    "http://127.0.0.1:8000/copilot",
    {
      question: question
    }
  );

  return response.data;
};