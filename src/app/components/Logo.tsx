import React from "react";
import { C } from "./constants";
import logoImg from "figma:asset/763e50e470efb5a4fc1bb775167ab726a1d9d4ea.png";

interface LogoProps {
  dark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ dark = false }) => {
  const col = dark ? C.white : C.navy;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <img
        src={logoImg}
        alt="Twinpikes Logo"
        style={{
          width: 30,
          height: 30,
          objectFit: "contain",
          filter: dark ? "invert(1) brightness(1.5)" : "none",
        }}
      />
      <div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: col,
            letterSpacing: 2.5,
            fontFamily: "'Outfit', sans-serif",
            lineHeight: 1,
          }}
        >
          TWINPIKES
        </div>
        <div
          style={{
            fontSize: 8.5,
            color: dark ? "#94A3B8" : C.gray400,
            letterSpacing: 1.8,
            fontFamily: "'Outfit', sans-serif",
            lineHeight: 1.4,
          }}
        >
          CHALLENGE THE DO'S
        </div>
      </div>
    </div>
  );
};
