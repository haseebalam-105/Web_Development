const initialState = { menuColor: "#111111" };

export default function themeReducer(state = initialState, action) {
  switch (action.type) {
    case "SET_MENU_COLOR":
      return { ...state, menuColor: action.payload };
    default:
      return state;
  }
}
