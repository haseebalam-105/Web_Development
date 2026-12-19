import themeReducer from "./theme.reducer.js";
import productsReducer from "./products.reducer.js";

// the state is { theme: {...}, products: {...} }; each reducer looks after its own part
export default function rootReducer(state = {}, action) {
  return {
    theme: themeReducer(state.theme, action),
    products: productsReducer(state.products, action),
  };
}
