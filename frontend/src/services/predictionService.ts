import axios from "axios";

export const runPrediction = async (payload: object) => {

  const response = await axios.post(
    "http://127.0.0.1:8000/predict",
    payload
  );

  return response.data;
};