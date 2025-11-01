"use client";

import React, { createContext, useContext, useState } from "react";

const initialState = { from: undefined, to: undefined };

const ReservationContext = createContext();

function ReservationProvider({ children }: { children: React.ReactNode }) {
  const [userSession, setUserSession] = useState({});
  const [range, setRange] = useState(initialState);

  const resetRange = () => setRange(initialState);

  function handleUserSession(data) {
    setUserSession(data);
  }

  return (
    <ReservationContext.Provider
      value={{ range, setRange, resetRange, userSession, handleUserSession }}
    >
      {children}
    </ReservationContext.Provider>
  );
}

function useReservationContext() {
  const context = useContext(ReservationContext);
  if (context === undefined)
    throw new Error("Context was used outside provider");
  return context;
}
export { ReservationProvider, useReservationContext };
