const initialState = { fetching: false, fetched: false, error: null, products: [] };

export default function productsReducer(state = initialState, action) {
  switch (action.type) {
    case "FETCH_PRODUCTS_START":
      return { ...state, fetching: true, fetched: false, error: null };
    case "FETCH_PRODUCTS_SUCCESS":
      return { ...state, fetching: false, fetched: true, products: action.payload };
    case "FETCH_PRODUCTS_ERROR":
      return { ...state, fetching: false, fetched: false, error: action.payload };
    default:
      return state;
  }
}
