import { api } from "../../services/apiClient.js";

// A thunk: an action creator that returns a FUNCTION. The store calls it with dispatch,
// so it can dispatch "start", wait for the API, then dispatch "success" or "error".
export const fetchProducts = () => async (dispatch) => {
  dispatch({ type: "FETCH_PRODUCTS_START" });
  try {
    const products = await api.get("/api/public/products", { auth: false });
    dispatch({ type: "FETCH_PRODUCTS_SUCCESS", payload: products });
  } catch (error) {
    dispatch({ type: "FETCH_PRODUCTS_ERROR", payload: error.message });
  }
};
