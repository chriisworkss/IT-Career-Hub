// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Markdown from "../src/components/Markdown";
import { Modal } from "../src/components/ui";
afterEach(cleanup);
it("drops raw HTML and keeps private note links passive", () => {
  render(
    <Markdown
      privateText
      value={
        "**Useful**\n\n[External](https://example.com)\n\n<script>bad()</script>"
      }
    />,
  );
  expect(screen.getByText("Useful").tagName).toBe("STRONG");
  expect(screen.getByText("External").tagName).toBe("SPAN");
  expect(screen.queryByText("bad()")).toBeNull();
});
it("opens a labeled dialog and closes through its control", () => {
  const close = vi.fn();
  render(
    <Modal
      title="Study notifications"
      description="Local goals"
      open
      onOpenChange={close}
    >
      <p>Your goals</p>
    </Modal>,
  );
  expect(
    screen.getByRole("dialog", { name: "Study notifications" }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(close).toHaveBeenCalledWith(false);
});
