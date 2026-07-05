"use client";

import { useEffect, useState } from "react";
import MainContent from "@/components/MainContent";
import PasswordGate from "@/components/PasswordGate";

export default function Home() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);

  useEffect(() => {
    setUnlocked(sessionStorage.getItem("rsvp_unlocked") === "true");
  }, []);

  const handleUnlock = () => {
    sessionStorage.setItem("rsvp_unlocked", "true");
    setUnlocked(true);
  };

  if (unlocked === null) return null;

  return unlocked ? (
    <MainContent />
  ) : (
    <PasswordGate onUnlock={handleUnlock} />
  );
}
