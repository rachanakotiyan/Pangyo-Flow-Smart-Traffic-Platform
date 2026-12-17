import axios from "axios";

const API = "http://127.0.0.1:8000";

export const runRiskAnalysis = async (payload: object) => {
  const response = await axios.post(
    `${API}/risk-analysis`,
    payload
  );

  return response.data;
};