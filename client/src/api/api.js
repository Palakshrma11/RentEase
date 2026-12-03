import axios from "axios";

const API = axios.create({
  baseURL: "https://rentease-2-drju.onrender.com/api"
});

export default API;