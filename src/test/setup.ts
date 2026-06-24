import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Unmount any rendered React trees after every test so component tests stay
// isolated from one another.
afterEach(() => {
  cleanup();
});
