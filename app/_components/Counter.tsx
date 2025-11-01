"use client";

type User = {
  id: number;
  name: string;
};
type counterProps = {
  users: User[];
};
import React, { useState } from "react";

export default function Counter({ users }: counterProps) {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>there are {users.length}</p>
      <button onClick={() => setCount((c) => c + 1)}>{count}</button>;
    </div>
  );
}
