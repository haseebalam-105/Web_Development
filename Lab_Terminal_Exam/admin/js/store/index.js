// A tiny store with the same ideas as Redux: one state object, actions, reducers,
// subscribe, and "thunk" actions (a function that gets dispatch, used for API calls).
import rootReducer from "./reducers/index.js";

function createStore(reducer) {
  let state = reducer(undefined, { type: "@@INIT" });
  const listeners = [];

  const getState = () => state;

  function dispatch(action) {
    if (typeof action === "function") {
      return action(dispatch, getState); // thunk: the action itself decides when to dispatch
    }
    state = reducer(state, action); // the reducer returns the NEW state
    listeners.forEach((listener) => listener(state));
    return action;
  }

  function subscribe(listener) {
    listeners.push(listener);
    return () => listeners.splice(listeners.indexOf(listener), 1); // call it to unsubscribe
  }

  return { getState, dispatch, subscribe };
}

const store = createStore(rootReducer);
export default store;
