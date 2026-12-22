import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Gallery } from "./Gallery.js";
import "./styles.css";

createRoot(document.getElementById("root")!).render(<StrictMode><Gallery /></StrictMode>);
