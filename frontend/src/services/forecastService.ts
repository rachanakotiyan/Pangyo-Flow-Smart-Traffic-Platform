import axios from "axios";

export const runForecast = async (
  linkId: number,
  hours: number
) => {

  const response = await axios.post(
    "http://127.0.0.1:8000/forecast",
    {
      LINK_ID: linkId,
      hours: hours
    }
  );

  return response.data;
};