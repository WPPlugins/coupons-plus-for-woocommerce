import { createContext, useContext } from "react";

export const ScreenIsTransitioning = createContext<boolean>(false)
export const useScreenIsTransitioning = () => useContext(ScreenIsTransitioning)
