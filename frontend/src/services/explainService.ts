import axios from "axios";

export const runExplanation = async (
  payload: object
) => {

  const response = await axios.post(
    "http://127.0.0.1:8000/explain",
    payload
  );

  return response.data;
};